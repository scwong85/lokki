import { GULL_SKINS, type GullSlot } from './gullSkins';

/**
 * The Gang (Act 3, M146; docs/design/recruit-gang.md section 3.2): gulls you recruit by granting their wish. Each one sits on the roost
 * with its wish over its head until you grant it, then stays in your gang for good (the save keeps the roster), and does its signature move
 * in the havoc finale. Names are placeholders (decision 3).
 */
export type GangMove = 'snatch' | 'roll' | 'honk' | 'hats' | 'bomb' | 'lure' | 'stack' | 'dash';

export interface GangGull {
  id: string;
  name: string;
  /** The wish in a few words, over its head on the roost. */
  wish: string;
  /** A symbol for the wish bubble. */
  icon: string;
  move: GangMove;
  /** What the move looks like, for the havoc commentary. */
  moveText: string;
  /** What it says when it joins. */
  joins?: string;
  /** The Act 3 stage whose roost it sits on as a candidate. */
  stage: number;
  /** Feather colours (on top of a herring gull). */
  tint: Partial<Record<GullSlot, number>>;
}

export const GANG_GULLS: readonly GangGull[] = [
  { id: 'henri', joins: '"Finally, someone who gets it."', stage: 1, name: 'Hungry Henri', wish: 'Ice cream!', icon: '🍦', move: 'snatch', moveText: 'Henri swoops on the picnics', tint: { mantle: 0xf2b8a0, beak: 0xffb347 } },
  { id: 'sirkku', joins: '"Not bad. For a beginner."', stage: 1, name: 'Showoff Sirkku', wish: 'Watch me fly!', icon: '⭐', move: 'roll', moveText: 'Sirkku barrel-rolls over the crowd', tint: { mantle: 0xc7b5e0, head: 0xfff2fb } },
  { id: 'salla', joins: '"Mine. All mine. Ours, I mean."', stage: 2, name: 'Shiny Salla', wish: 'Shiny things!', icon: '💎', move: 'hats', moveText: 'Salla steals hats and sunglasses', tint: { mantle: 0xbfe3f0, spot: 0x5aa0d8 } },
  { id: 'sakke', joins: '"Wha-? Who? Oh, a gang. Sure."', stage: 2, name: 'Sleepy Sakke', wish: 'Zzz... wake me!', icon: '💤', move: 'honk', moveText: 'Sakke HONKS a whole row awake', tint: { mantle: 0x9aa6b4, head: 0xe6e6e6, eye: 0xd8cf9a } },
  { id: 'gunnar', joins: '"Now THAT is justice."', stage: 3, name: 'Grumpy Gunnar', wish: 'Revenge!', icon: '💢', move: 'bomb', moveText: 'Gunnar carpet-bombs the promenade', tint: { mantle: 0x7f8b99, tip: 0x1e1f26, head: 0xdcdcdc } },
  { id: 'nelli', joins: '"Chequered! My favourite."', stage: 3, name: 'Nesting Nelli', wish: 'A nest!', icon: '🪺', move: 'stack', moveText: 'Nelli knocks the café chairs flying', tint: { mantle: 0xd9c7b0, head: 0xf7efe2 } },
  { id: 'silja', joins: '"Thank you."', stage: 4, name: 'Shy Silja', wish: 'Keep him away...', icon: '🙈', move: 'lure', moveText: 'Silja leads the crowd off on a merry dance', tint: { mantle: 0xf7d6e0, beak: 0xf2a7a0 } },
  { id: 'rauno', joins: '"Rematch. Tomorrow. ...I\'m in."', stage: 4, name: 'Racer Rauno', wish: 'Race me!', icon: '🏁', move: 'dash', moveText: 'Rauno snatch-and-goes at full speed', tint: { mantle: 0xffd36e, tip: 0xb8862b } },
];

export const gangGull = (id: string): GangGull | undefined => GANG_GULLS.find((g) => g.id === id);

/** The feather colours of a gang gull. */
export const gangColours = (g: GangGull): Record<GullSlot, number> => ({ ...GULL_SKINS[0].colours, ...g.tint });

/** Add a recruit to a roster (once, in the act's order). Pure. */
export function addRecruit(roster: readonly string[], id: string): string[] {
  if (!gangGull(id) || roster.includes(id)) return [...roster];
  const next = [...roster, id];
  return GANG_GULLS.map((g) => g.id).filter((x) => next.includes(x));
}

/** Who is already in the gang when a stage starts: the saved roster, less this stage's own candidates (their wishes can be redone). With
 * `everyone` (the playtest switch that unlocks every stage), every gull from the stages before counts as recruited. Pure. */
export function membersAt(roster: readonly string[], candidates: readonly string[], stage: number, everyone = false): string[] {
  const have = new Set(everyone ? GANG_GULLS.filter((g) => g.stage < stage).map((g) => g.id).concat(roster) : roster);
  return GANG_GULLS.map((g) => g.id).filter((id) => have.has(id) && !candidates.includes(id));
}
