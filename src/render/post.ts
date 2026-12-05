import * as THREE from 'three';
import { tuning } from '../core/tuning';

/** The post look is only for the high preset, and only when the player has it switched on. */
export const postActive = (graphics: 'low' | 'high', inkLook: boolean, cozy = false): boolean => graphics === 'high' && (inkLook || cozy) && tuning.post.enabled.value > 0.5;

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
uniform float cozy;
uniform sampler2D tBloom;
uniform float bloomAmt;
uniform float focus;
uniform float dofRange;
uniform float dofBlur;
uniform vec3 gradeShadow;
uniform vec3 gradeHigh;
uniform float gradeSat;
uniform float gradeAmt;
uniform vec2 sunUv;
uniform float shaftAmt;
uniform float shaftLen;
uniform vec3 sunCol;
varying vec2 vUv;

float lin(vec2 uv) {
  float z = texture2D(tDepth, uv).x;
  return (near * far) / (far - z * (far - near));
}

void main() {
  vec2 uv = vUv;
  vec3 c = texture2D(tColor, uv).rgb;
  // cozy: depth of field. Sharp near the gull's distance, softer in front and far behind (a small disc of taps)
  if (cozy > 0.5 && dofBlur > 0.01) {
    float dd = lin(uv);
    float coc = clamp((abs(dd - focus) - dofRange) / (dofRange * 3.0 + focus * 0.5), 0.0, 1.0) * dofBlur;
    if (coc > 0.35) {
      vec3 acc = c;
      float wsum = 1.0;
      for (int i = 0; i < 12; i++) {
        float a = float(i) * 2.39996;
        float r = sqrt((float(i) + 0.5) / 12.0);
        vec2 o = vec2(cos(a), sin(a)) * r * coc * texel;
        acc += texture2D(tColor, uv + o).rgb;
        wsum += 1.0;
      }
      c = acc / wsum;
    }
  }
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
    c = mix(c, ink * c * 1.4, e);
  }
  if (cozy > 0.5 && shaftAmt > 0.001) {
    // light shafts: march from this pixel towards the sun, gathering bright sky (buildings in the way block it)
    vec2 delta = (sunUv - uv) * shaftLen / 14.0;
    vec2 sp = uv;
    float acc = 0.0;
    float wgt = 1.0;
    for (int i = 0; i < 14; i++) {
      sp += delta;
      vec2 cl = clamp(sp, vec2(0.001), vec2(0.999));
      float sky = step(0.9995, texture2D(tDepth, cl).x);
      acc += sky * smoothstep(0.55, 0.95, dot(texture2D(tColor, cl).rgb, vec3(0.299, 0.587, 0.114))) * wgt;
      wgt *= 0.93;
    }
    float toSun = 1.0 - smoothstep(0.2, 1.1, length((uv - sunUv) * vec2(1.6, 1.0)));
    c += sunCol * acc / 14.0 * shaftAmt * (0.35 + 0.65 * toSun);
  }
  if (cozy > 0.5) {
    c += texture2D(tBloom, vUv).rgb * bloomAmt;
    // per-sky grade: tint the shadows and the highlights, a touch more colour
    float gl = dot(c, vec3(0.299, 0.587, 0.114));
    vec3 tint = mix(gradeShadow, gradeHigh, smoothstep(0.08, 0.85, gl));
    c *= mix(vec3(1.0), tint, gradeAmt);
    c = mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, mix(1.0, gradeSat, gradeAmt));
  }
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, saturation);
  vec2 q = uv - 0.5;
  c *= 1.0 - vignette * smoothstep(0.25, 0.85, dot(q, q) * 2.2);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const BRIGHT = /* glsl */ `
uniform sampler2D tColor;
uniform float threshold;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tColor, vUv).rgb;
  float l = max(c.r, max(c.g, c.b));
  float k = smoothstep(threshold, threshold + 0.35, l);
  gl_FragColor = vec4(c * k, 1.0);
}
`;

const BLUR = /* glsl */ `
uniform sampler2D tColor;
uniform vec2 dir;
varying vec2 vUv;
void main() {
  vec3 acc = texture2D(tColor, vUv).rgb * 0.227027;
  acc += (texture2D(tColor, vUv + dir * 1.3846).rgb + texture2D(tColor, vUv - dir * 1.3846).rgb) * 0.316216;
  acc += (texture2D(tColor, vUv + dir * 3.2308).rgb + texture2D(tColor, vUv - dir * 3.2308).rgb) * 0.070270;
  gl_FragColor = vec4(acc, 1.0);
}
`;

/**
 * Scene -> a half-float target (with a depth texture) -> one full-screen pass: ink outline, soft vignette,
 * a touch of grading and an optional tilt-shift blur, then tone mapping and sRGB. High preset only.
 */
export class Post {
  private target: THREE.WebGLRenderTarget;
  private mat: THREE.ShaderMaterial;
  private quad: THREE.Mesh;
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private scene = new THREE.Scene();
  /** Bloom (cozy look): a quarter-resolution bright pass, blurred both ways. */
  private bloomA: THREE.WebGLRenderTarget;
  private bloomB: THREE.WebGLRenderTarget;
  private brightMat: THREE.ShaderMaterial;
  private blurMat: THREE.ShaderMaterial;

  constructor(private renderer: THREE.WebGLRenderer) {
    this.target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.target.depthTexture = new THREE.DepthTexture(4, 4);
    const bt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, depthBuffer: false });
    this.bloomA = bt();
    this.bloomB = bt();
    this.brightMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: BRIGHT, depthTest: false, depthWrite: false, uniforms: { tColor: { value: null }, threshold: { value: 0.8 } } });
    this.blurMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: BLUR, depthTest: false, depthWrite: false, uniforms: { tColor: { value: null }, dir: { value: new THREE.Vector2() } } });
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
        cozy: { value: 0 },
        tBloom: { value: this.bloomB.texture },
        bloomAmt: { value: 0 },
        focus: { value: 20 },
        dofRange: { value: 26 },
        dofBlur: { value: 0 },
        gradeShadow: { value: new THREE.Color(0xffffff) },
        gradeHigh: { value: new THREE.Color(0xffffff) },
        gradeSat: { value: 1 },
        gradeAmt: { value: 1 },
        sunUv: { value: new THREE.Vector2(0.5, 0.5) },
        shaftAmt: { value: 0 },
        shaftLen: { value: 0.85 },
        sunCol: { value: new THREE.Color(0xfff2cc) },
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
    const bw = Math.max(2, Math.ceil(size.x / 4)), bh = Math.max(2, Math.ceil(size.y / 4));
    this.bloomA.setSize(bw, bh);
    this.bloomB.setSize(bw, bh);
  }

  /**
   * `ink`: the ink outline; `cozy`: bloom, depth of field, tilt-shift and the sky grade (`focus` = distance to the gull,
   * `grade` = the sky's tints). Either one turns the post pass on.
   */
  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, opts: { ink?: boolean; cozy?: boolean; focus?: number; grade?: { shadow: number; high: number; sat: number }; diving?: boolean; sun?: { dir: THREE.Vector3; color: number; size: number } } = {}): void {
    const ink = opts.ink ?? true;
    const cozy = !!opts.cozy;
    const r = this.renderer;
    const p = tuning.post;
    const c = tuning.cozy;
    const u = this.mat.uniforms;
    u.near.value = camera.near;
    u.far.value = camera.far;
    u.outline.value = ink ? p.outline.value : 0;
    u.width.value = p.width.value;
    u.threshold.value = p.threshold.value;
    u.vignette.value = p.vignette.value;
    u.tilt.value = cozy ? c.tilt.value : p.tilt.value;
    u.saturation.value = p.saturation.value;
    u.cozy.value = cozy ? 1 : 0;
    if (cozy) {
      u.bloomAmt.value = c.bloom.value;
      u.focus.value = Math.max(2, opts.focus ?? 20);
      u.dofRange.value = c.dofRange.value * (opts.diving ? c.diveFocus.value : 1);
      u.dofBlur.value = c.dofBlur.value;
      u.gradeAmt.value = c.grade.value;
      const g = opts.grade;
      (u.gradeShadow.value as THREE.Color).setHex(g?.shadow ?? 0xffffff);
      (u.gradeHigh.value as THREE.Color).setHex(g?.high ?? 0xffffff);
      u.gradeSat.value = g?.sat ?? 1;
      // where the sun is on the screen, and how much of it can be seen
      u.shaftAmt.value = 0;
      if (opts.sun && c.shafts.value > 0.001) {
        const v = new THREE.Vector3().copy(camera.position).addScaledVector(opts.sun.dir, 800);
        v.project(camera);
        const facing = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).dot(opts.sun.dir);
        if (facing > 0.05) {
          const edge = 1 - Math.min(1, Math.max(0, (Math.max(Math.abs(v.x), Math.abs(v.y)) - 1) / 0.6)); // fades out past the screen edge
          u.sunUv.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
          u.shaftAmt.value = c.shafts.value * edge * Math.min(1, opts.sun.size) * Math.min(1, facing * 2);
          u.shaftLen.value = c.shaftLength.value;
          (u.sunCol.value as THREE.Color).setHex(opts.sun.color);
        }
      }
    }
    r.info.autoReset = false;
    r.info.reset();
    r.setRenderTarget(this.target);
    r.render(scene, camera);
    if (cozy && c.bloom.value > 0.001) {
      // bright pass (quarter resolution), then a blur each way
      this.quad.material = this.brightMat;
      this.brightMat.uniforms.tColor.value = this.target.texture;
      this.brightMat.uniforms.threshold.value = c.bloomThreshold.value;
      r.setRenderTarget(this.bloomA);
      r.render(this.scene, this.cam);
      this.quad.material = this.blurMat;
      const rad = c.bloomRadius.value;
      this.blurMat.uniforms.tColor.value = this.bloomA.texture;
      this.blurMat.uniforms.dir.value.set(rad / this.bloomA.width, 0);
      r.setRenderTarget(this.bloomB);
      r.render(this.scene, this.cam);
      this.blurMat.uniforms.tColor.value = this.bloomB.texture;
      this.blurMat.uniforms.dir.value.set(0, rad / this.bloomA.height);
      r.setRenderTarget(this.bloomA);
      r.render(this.scene, this.cam);
      u.tBloom.value = this.bloomA.texture;
      this.quad.material = this.mat;
    } else {
      u.bloomAmt.value = 0;
    }
    r.setRenderTarget(null);
    r.render(this.scene, this.cam);
  }

  /** Back to the normal one-pass render (the info counters reset on every render again). */
  release(): void {
    this.renderer.info.autoReset = true;
  }

  dispose(): void {
    this.target.dispose();
    this.bloomA.dispose();
    this.bloomB.dispose();
    this.brightMat.dispose();
    this.blurMat.dispose();
    this.target.depthTexture?.dispose();
    this.mat.dispose();
    this.quad.geometry.dispose();
  }
}
