import type { LevelDef } from './types';
import { SNACK_ATTACK } from './snackAttack';
import { MAP_AND_CONE } from './mapAndCone';
import { FIRST_LIGHT, FISH_MARKET, STRINGS_ATTACHED, MOOD_SWINGS, THE_WARDEN_STAGE } from './arc1';
import { GREAT_DOWNHILL } from './downhill';
import { SAY_PIGEON_V2 } from './sayPigeon';
import { DING_DONG_V2 } from './dingDong';
import { TURF_WAR_V2 } from './turfWar';
import { KEY_V2 } from './keyCity';
import { STEPS_STAGE, SAY_PIGEON_STAGE, DING_DONG_STAGE, TURF_WAR_STAGE, KEY_STAGE } from './arc2';
import { BUFFET } from './buffet';
import { applyVictims } from './victims';
import { GULL_PICNIC } from './picnic';
import { GULL_PICNIC_V2 } from './picnic2';
import { PICNIC_LAB } from './picnicLab';
import { RING_LAB } from './ringCourses';
import { GANG_LAB } from './gangLab';
import { THE_ROOST, SHINY_THINGS, REVENGE_AND_NESTS, SHY_AND_FAST, MIDSUMMER } from './act3';
import { FIRST_LIGHT_V2 } from './firstLight2';
import { MARKET_DAY_HEIST } from './heist';
import { ONE_BAD_AFTERNOON } from './badAfternoon';
import { THE_WARDEN_DAY } from './wardenDay';
import { GRAND_OPENING, FIRE_DRILL } from './puzzles2';
import { LEAF_BLOWER, DOMINO_RALLY, CAPTAIN_GULL, HUSH_PUPPY, BLOCK_PARTY, SHOO, BREADCRUMBS } from './mischief2';
import { WET_FLOOR, PIED_PIPER, HONK, SPLASH_LANDING, TUG_OF_WAR, RUSH_HOUR, STRIKE, JUKEBOX_HERO, RED_BUTTON, PEEKABOO, TABLECLOTH, SERVICE_BELL } from './mischief';
import { BOMBS_AWAY } from './bombsAway';
import { NOSY_PARKERS } from './nosyParkers';
import { BUTTERFINGERS } from './butterfingers';
import { CITY_STRIKES } from './cityStrikes';
import { OWL_BE_BACK } from './owlBeBack';
import { THE_WARDEN } from './theWarden';
import { HARBOUR_DAY } from './harbourDay';
import { CHEESE_RUN, SAY_PIGEON, DING_DONG } from './senate';
import { TRAM_SURFING, TURF_WAR, NEW_LOOK } from './senate2';
import { DONT_BLOCK_MY_SUN, GOOD_BOY, SPLASH_ZONE } from './espa1';
import { CONCERT_NIGHT, CHRISTMAS_MARKET, LIBRARY_RULE, KEY_TO_THE_CITY } from './senate3';
import { THE_RIVAL, NIGHT_MARKET, THE_DRONE, GRAND_FINALE } from './act3b';
import { VAPPU_EVE, HERRING_MARKET, WEDDING_BELLS, FROZEN_HARBOUR } from './act3a';
import { CAW_OF_THE_WILD, INVISIBLE_MAZE, HEAVY_LIFTING, GULLS_ELEVEN, COO_COO, THERMAL_EXPRESS } from './act2';

/** Free play: today's full Market Square (the eight-quest pack, the extras, the finale). */
export const SANDBOX: LevelDef = {
  id: 'sandbox',
  name: 'Free play',
  blurb: 'The whole Market Square: every quest, the finale and the city at full alert.',
  district: 'kauppatori',
  sandbox: true,
  timetable: ['ferry', 'rain', 'gust'],
  quests: ['icecream', 'swap', 'cap', 'bun', 'map', 'date', 'toy', 'finale', 'extras', 'bonus'],
  triggers: ['capDelivered', 'mapInSea', 'finaleStart', 'bunRing'],
  tourists: 'all',
  defense: true,
};

/** Havoc Hour (prototype): three minutes in the Market Square, everything scores, chains multiply. */
export const HAVOC_HOUR: LevelDef = {
  id: 'havoc-hour',
  name: 'Havoc Hour',
  blurb: 'Three minutes of chaos. Chain different mischief for big multipliers.',
  district: 'kauppatori',
  sandbox: true,
  havoc: { seconds: 180 },
  skills: ['flight', 'mimic', 'hawkeye', 'fatbird', 'flock', 'disguise', 'quickpoop'],
  quests: [],
  triggers: [],
  tourists: 'all',
  defense: true,
  startHeat: 15,
};

export { CHEESE_RUN, SAY_PIGEON, DING_DONG };
export { TRAM_SURFING, TURF_WAR, NEW_LOOK };
export { DONT_BLOCK_MY_SUN, GOOD_BOY, SPLASH_ZONE };
export { CONCERT_NIGHT, CHRISTMAS_MARKET, LIBRARY_RULE, KEY_TO_THE_CITY };
export { THE_RIVAL, NIGHT_MARKET, THE_DRONE, GRAND_FINALE };
export { VAPPU_EVE, HERRING_MARKET, WEDDING_BELLS, FROZEN_HARBOUR };
export { CAW_OF_THE_WILD, INVISIBLE_MAZE, HEAVY_LIFTING, GULLS_ELEVEN, COO_COO, THERMAL_EXPRESS };
export { SNACK_ATTACK, BOMBS_AWAY, NOSY_PARKERS, BUTTERFINGERS, CITY_STRIKES, OWL_BE_BACK, THE_WARDEN, HARBOUR_DAY };

/** The first Gull Picnic (M107): five minutes in play. Kept in the Playground with stage 1.2's mechanics; stage 1.2 is now `GULL_PICNIC_V2`. */
export const GULL_PICNIC_V1: LevelDef = { ...GULL_PICNIC, id: 'gull-picnic-v1', name: 'The Gull Picnic (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 1, stage: 2 } };

/** The first First Light (M13 to M60): kept in the Playground with stage 1.1's mechanics; stage 1.1 is now `FIRST_LIGHT_V2`. */
export const FIRST_LIGHT_V1: LevelDef = { ...FIRST_LIGHT, id: 'first-light-v1', name: 'First Light (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 1, stage: 1 } };

/** The first Steps stage (M70): three chains, kept in the Playground with stage 2.1's mechanics; stage 2.1 is now `GREAT_DOWNHILL`. */
/** The first Say Pigeon! (M70): three chains, kept in the Playground; stage 2.2 is now `SAY_PIGEON_V2`. */
export const SAY_PIGEON_V1: LevelDef = { ...SAY_PIGEON_STAGE, id: 'say-pigeon-v1', name: 'Say Pigeon! (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 2, stage: 2 } };

/** The first Ding Dong (M70): three chains, kept in the Playground; stage 2.3 is now `DING_DONG_V2`. */
export const DING_DONG_V1: LevelDef = { ...DING_DONG_STAGE, id: 'ding-dong-v1', name: 'Ding Dong (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 2, stage: 3 } };

/** The first Turf War (M70): three chains, kept in the Playground; stage 2.4 is now `TURF_WAR_V2`. */
export const TURF_WAR_V1: LevelDef = { ...TURF_WAR_STAGE, id: 'turf-war-v1', name: 'Turf War (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 2, stage: 4 } };

/** The first Key to the City (M70): three big chains, kept in the Playground; stage 2.5 is now `KEY_V2`. */
export const KEY_V1: LevelDef = { ...KEY_STAGE, id: 'key-v1', name: 'The Key to the City (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 2, stage: 5 } };

export const STEPS_V1: LevelDef = { ...STEPS_STAGE, id: 'steps-v1', name: 'Steps (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 2, stage: 1 } };

/** The first Strings Attached (M62): kept in the Playground with stage 1.3's mechanics; stage 1.3 is now the Market Day Heist. */
export const STRINGS_ATTACHED_V1: LevelDef = { ...STRINGS_ATTACHED, id: 'strings-attached-v1', name: 'Strings Attached (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 1, stage: 3 } };

/** The first Mood Swings and The Warden (M62, M63): kept in the Playground with their stages' mechanics. */
export const MOOD_SWINGS_V1: LevelDef = { ...MOOD_SWINGS, id: 'mood-swings-v1', name: 'Mood Swings (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 1, stage: 4 } };
export const THE_WARDEN_V1: LevelDef = { ...THE_WARDEN_STAGE, id: 'the-warden-v1', name: 'The Warden, stage (the first version)', series: 'Short stages (old)', arc: undefined, stage: undefined, requires: undefined, reward: undefined, gate: { arc: 1, stage: 5 } };

export const LEVELS: LevelDef[] = [FIRST_LIGHT_V2, GULL_PICNIC_V2, MARKET_DAY_HEIST, ONE_BAD_AFTERNOON, THE_WARDEN_DAY, GREAT_DOWNHILL, SAY_PIGEON_V2, DING_DONG_V2, TURF_WAR_V2, KEY_V2, THE_ROOST, SHINY_THINGS, REVENGE_AND_NESTS, SHY_AND_FAST, MIDSUMMER, SNACK_ATTACK, BOMBS_AWAY, NOSY_PARKERS, BUTTERFINGERS, CITY_STRIKES, OWL_BE_BACK, THE_WARDEN, HARBOUR_DAY, CAW_OF_THE_WILD, INVISIBLE_MAZE, HEAVY_LIFTING, GULLS_ELEVEN, COO_COO, THERMAL_EXPRESS, VAPPU_EVE, HERRING_MARKET, WEDDING_BELLS, FROZEN_HARBOUR, THE_RIVAL, NIGHT_MARKET, THE_DRONE, GRAND_FINALE, CHEESE_RUN, SAY_PIGEON, DING_DONG, TRAM_SURFING, TURF_WAR, NEW_LOOK, CONCERT_NIGHT, CHRISTMAS_MARKET, LIBRARY_RULE, KEY_TO_THE_CITY, DONT_BLOCK_MY_SUN, GOOD_BOY, SPLASH_ZONE, MAP_AND_CONE, WET_FLOOR, PIED_PIPER, HONK, SPLASH_LANDING, TUG_OF_WAR, RUSH_HOUR, STRIKE, JUKEBOX_HERO, RED_BUTTON, PEEKABOO, TABLECLOTH, SERVICE_BELL, LEAF_BLOWER, DOMINO_RALLY, CAPTAIN_GULL, HUSH_PUPPY, BLOCK_PARTY, SHOO, BREADCRUMBS, BUFFET, GRAND_OPENING, FIRE_DRILL, FISH_MARKET, GULL_PICNIC_V1, STEPS_V1, SAY_PIGEON_V1, DING_DONG_V1, TURF_WAR_V1, KEY_V1, FIRST_LIGHT_V1, STRINGS_ATTACHED_V1, MOOD_SWINGS_V1, THE_WARDEN_V1, PICNIC_LAB, RING_LAB, GANG_LAB, SANDBOX, HAVOC_HOUR];
applyVictims(LEVELS);


export const levelById = (id: string | null | undefined): LevelDef => LEVELS.find((l) => l.id === id) ?? SANDBOX;
