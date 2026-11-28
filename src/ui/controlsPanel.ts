import { padHelp } from '../core/gamepad';

const KEYS: [string, string][] = [
  ['WASD', 'Walk and steer'], ['Space', 'Tap: jump. Hold: take off and flap'], ['Shift (hold)', 'Dive'], ['S in the air', 'Flare and brake for landings'], ['Mouse', 'Look (click the game to capture)'],
  ['E', 'Grab or drop. On the ground, HOLD E beside someone to tug something out of their hand (mash E to pull harder)'], ['Q', 'Toss'], ['F or click', 'Poop'], ['V / G / B', 'Skills: crow call, flock call, pigeon disguise'], ['H', 'Hawk-eye'], ['S (hold)', 'Brake and land: with a ring on a rooftop, ledge or the ground ahead, the gull glides onto it and stops there (a dive still crashes)'], ['P', 'After a setback (the Guard takes it back, a spray): fly back to the row you were on'], ['T (hold)', 'Taunt: people nearby watch you (co-op decoy), and an angry person keeps following you'], ['1 2 3 4', 'Emotes: wave, laugh, point, facepalm'], ['Tab', 'Lock onto a target: dives and droppings home in on it (again: next one, then off)'],
  ['K', 'Skills and gull looks'], ['L', 'Level list'], ['N', 'Play with a friend online'], ['R', 'Restart the level'], ['U', 'HUD: full / minimal / off'], ['M', 'Mute'], ['Esc or O', 'Options'],
];
const TOUCH: [string, string][] = [
  ['Left thumb', 'Floating stick: move and steer'], ['Drag right side', 'Look around'], ['FLAP', 'Tap: jump. Hold: take off and flap'], ['LOCK', 'Lock onto a target (tap again: next, then off)'], ['DIVE', 'Hold and slide to aim the dive'], ['LAND', 'Hold with a ring ahead to glide onto it and stop there (a dive still crashes)'], ['POOP', 'Poop'], ['GRAB / DROP', 'Grab or drop (context button)'],
  ['TOSS', 'Toss what you carry'], ['Taunt / emote (co-op)', 'Hold Taunt so people watch you instead of your partner; the face button cycles emotes'], ['Ability buttons', 'Crow call, flock call, pigeon (once earned)'], ['\u2630 menu', 'Fly back to the row, options, levels, skills, restart'],
];

/** The controls screen: keyboard, controller (from the real mapping) and touch. */
export class ControlsPanel {
  private el: HTMLElement;

  constructor(root: HTMLElement) {
    const table = (rows: readonly (readonly [string, string])[]) => `<table>${rows.map(([k, a]) => `<tr><td><b>${k}</b></td><td>${a}</td></tr>`).join('')}</table>`;
    this.el = document.createElement('div');
    this.el.id = 'controls';
    this.el.className = 'menu-card';
    this.el.hidden = true;
    this.el.innerHTML = `<h3>Controls</h3>
      <h4>Keyboard and mouse</h4>${table(KEYS)}
      <h4>Controller</h4>${table(padHelp().map((r) => [r.button, r.action] as const))}
      <p class="menu-keys">In menus: D-pad or left stick to move, <b>A</b> to press, <b>B</b> to go back.</p>
      <h4>Phone and tablet (landscape)</h4>${table(TOUCH)}
      <button data-act="close">Close</button>`;
    this.el.querySelector('[data-act=close]')!.addEventListener('click', () => this.hide());
    root.appendChild(this.el);
  }

  get visible(): boolean {
    return !this.el.hidden;
  }

  show(): void {
    this.el.hidden = false;
  }

  hide(): void {
    this.el.hidden = true;
  }
}
