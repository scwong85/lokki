import * as THREE from 'three';
import { tuning } from '../core/tuning';
import { internalSize } from './pixelMath';

/** The post look is only for the high preset, and only when the player has it switched on. */
export const postActive = (graphics: 'low' | 'high', inkLook: boolean): boolean => graphics === 'high' && inkLook && tuning.post.enabled.value > 0.5;

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 texel;
uniform float near;
uniform float far;
uniform float outline;
uniform float width;
uniform float threshold;
uniform float vignette;
uniform float tilt;
uniform float saturation;
uniform vec3 ink;
uniform float pixel;
uniform vec2 res;
uniform float levels;
uniform float dither;
uniform float pixSat;
uniform float pixContrast;
uniform float satLevels;
uniform float hueSteps;
varying vec2 vUv;

float lin(vec2 uv) {
  float z = texture2D(tDepth, uv).x;
  return (near * far) / (far - z * (far - near));
}

vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}
vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float bayer4(vec2 p) {
  vec2 q = mod(floor(p), 4.0);
  float i = q.y * 4.0 + q.x;
  // 4x4 ordered-dither matrix (same as pixelMath.ts)
  float m[16];
  m[0] = 0.0; m[1] = 8.0; m[2] = 2.0; m[3] = 10.0; m[4] = 12.0; m[5] = 4.0; m[6] = 14.0; m[7] = 6.0;
  m[8] = 3.0; m[9] = 11.0; m[10] = 1.0; m[11] = 9.0; m[12] = 15.0; m[13] = 7.0; m[14] = 13.0; m[15] = 5.0;
  float v = 0.0;
  for (int k = 0; k < 16; k++) if (float(k) == i) v = m[k];
  return (v + 0.5) / 16.0;
}

void main() {
  vec2 uv = vUv;
  vec3 c = texture2D(tColor, uv).rgb;
  // tilt-shift: blur grows away from a horizontal band in the middle of the screen
  float band = smoothstep(0.18, 0.5, abs(uv.y - 0.5));
  float blur = tilt * band;
  if (blur > 0.01) {
    vec3 acc = c;
    for (int i = 0; i < 6; i++) {
      float a = float(i) * 1.0472;
      vec2 o = vec2(cos(a), sin(a)) * texel * 6.0 * blur;
      acc += texture2D(tColor, uv + o).rgb;
    }
    c = acc / 7.0;
  }
  // ink outline from depth discontinuities (relative, so it works near and far)
  if (outline > 0.001) {
    float d = lin(uv);
    vec2 w = texel * width;
    float dl = lin(uv + vec2(-w.x, 0.0)), dr = lin(uv + vec2(w.x, 0.0));
    float du = lin(uv + vec2(0.0, w.y)), dd = lin(uv + vec2(0.0, -w.y));
    float edge = max(max(abs(dl - d), abs(dr - d)), max(abs(du - d), abs(dd - d))) / max(d, 1.0);
    float fade = 1.0 - smoothstep(250.0, 700.0, d); // no lines on the far haze
    float e = smoothstep(threshold, threshold * 2.5, edge) * outline * fade;
    c = mix(c, pixel > 0.5 ? ink * 0.5 : ink * c * 1.4, e); // pixel art: a clearly dark line
  }
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, saturation);
  vec2 q = uv - 0.5;
  c *= 1.0 - vignette * smoothstep(0.25, 0.85, dot(q, q) * 2.2);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  if (pixel > 0.5) {
    // the pixel look: flat, clean colour. Boost and contrast first, then snap hue, saturation and value to a few steps
    // (hue steps keep greys grey, so a warm pavement does not turn pink), with an optional light dither on the value.
    vec3 h = rgb2hsv(clamp((gl_FragColor.rgb - 0.5) * pixContrast + 0.5, 0.0, 1.0));
    float t = (bayer4(vUv * res) - 0.5) * dither;
    float n = max(levels, 2.0) - 1.0;
    float ns = max(satLevels, 2.0) - 1.0;
    h.z = clamp(floor(h.z * n + 0.5 + t) / n, 0.0, 1.0);
    h.y = clamp(floor(clamp(h.y * pixSat, 0.0, 1.0) * ns + 0.5) / ns, 0.0, 1.0);
    h.x = fract(floor(h.x * hueSteps + 0.5) / hueSteps);
    gl_FragColor.rgb = hsv2rgb(h);
  }
}
`;

/**
 * Scene -> a half-float target (with a depth texture) -> one full-screen pass: ink outline, soft vignette,
 * a touch of grading and an optional tilt-shift blur, then tone mapping and sRGB. High preset only.
 */
export class Post {
  private target: THREE.WebGLRenderTarget;
  /** The low-resolution target of the pixel look: nearest filtering, no multisampling. */
  private pixTarget: THREE.WebGLRenderTarget;
  private mat: THREE.ShaderMaterial;
  private quad: THREE.Mesh;
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private scene = new THREE.Scene();

  constructor(private renderer: THREE.WebGLRenderer) {
    this.target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.target.depthTexture = new THREE.DepthTexture(4, 4);
    this.pixTarget = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false });
    this.pixTarget.depthTexture = new THREE.DepthTexture(4, 4);
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tColor: { value: this.target.texture },
        tDepth: { value: this.target.depthTexture },
        texel: { value: new THREE.Vector2() },
        near: { value: 0.1 },
        far: { value: 1000 },
        outline: { value: 0 },
        width: { value: 1 },
        threshold: { value: 0.05 },
        vignette: { value: 0 },
        tilt: { value: 0 },
        saturation: { value: 1 },
        ink: { value: new THREE.Color(0x4a3a6a) },
        pixel: { value: 0 },
        res: { value: new THREE.Vector2(1, 1) },
        levels: { value: 8 },
        dither: { value: 0 },
        pixSat: { value: 1 },
        pixContrast: { value: 1 },
        satLevels: { value: 6 },
        hueSteps: { value: 36 },
      },
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  resize(): void {
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.target.setSize(size.x, size.y);
    this.mat.uniforms.texel.value.set(1 / size.x, 1 / size.y);
  }

  /** Size the pixel target for the current screen and line count (cheap: only reallocates when it changes). */
  private sizePixel(): void {
    const buf = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const sz = internalSize(buf.x, buf.y, tuning.pixel.height.value);
    if (this.pixTarget.width !== sz.w || this.pixTarget.height !== sz.h) this.pixTarget.setSize(sz.w, sz.h);
    this.mat.uniforms.res.value.set(sz.w, sz.h);
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, pixel = false): void {
    const r = this.renderer;
    const p = tuning.post;
    const u = this.mat.uniforms;
    u.near.value = camera.near;
    u.far.value = camera.far;
    u.outline.value = p.outline.value;
    u.width.value = p.width.value;
    u.threshold.value = p.threshold.value;
    u.vignette.value = p.vignette.value;
    u.tilt.value = p.tilt.value;
    u.saturation.value = p.saturation.value;
    u.pixel.value = pixel ? 1 : 0;
    let target = this.target;
    if (pixel) {
      this.sizePixel();
      target = this.pixTarget;
      u.tColor.value = target.texture;
      u.tDepth.value = target.depthTexture;
      u.texel.value.set(1 / target.width, 1 / target.height);
      u.outline.value = tuning.pixel.outline.value;
      u.width.value = 1; // one internal pixel
      u.tilt.value = 0;
      u.levels.value = tuning.pixel.levels.value;
      u.dither.value = tuning.pixel.dither.value;
      u.pixSat.value = tuning.pixel.saturation.value;
      u.pixContrast.value = tuning.pixel.contrast.value;
      u.satLevels.value = tuning.pixel.satLevels.value;
      u.hueSteps.value = tuning.pixel.hueSteps.value;
    } else {
      u.tColor.value = this.target.texture;
      u.tDepth.value = this.target.depthTexture;
      const size = r.getDrawingBufferSize(new THREE.Vector2());
      u.texel.value.set(1 / size.x, 1 / size.y);
    }
    r.info.autoReset = false;
    r.info.reset();
    r.setRenderTarget(target);
    r.render(scene, camera);
    r.setRenderTarget(null);
    r.render(this.scene, this.cam);
  }

  /** Back to the normal one-pass render (the info counters reset on every render again). */
  release(): void {
    this.renderer.info.autoReset = true;
  }

  dispose(): void {
    this.target.dispose();
    this.pixTarget.dispose();
    this.pixTarget.depthTexture?.dispose();
    this.target.depthTexture?.dispose();
    this.mat.dispose();
    this.quad.geometry.dispose();
  }
}

/** The pixel look is on when the player chose it (or `?look=pixel`), on either graphics preset. */
export const pixelActive = (look: 'pastel' | 'pixel'): boolean => look === 'pixel';
