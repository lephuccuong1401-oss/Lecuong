export type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY' | 'GAME_OVER';

export type HeroClassId = 'array_knight' | 'recursion_mage' | 'hash_assassin';

export type TargetMode = 'none' | 'single_index' | 'two_indices' | 'pivot_index';

export interface Skill {
  id: string;
  name: string;
  complexity: string;
  manaCost: number;
  manaGain?: number;
  targetMode: TargetMode;
  targetHint?: string;
  summary: string;
  stackDelta?: number;
  resetsStack?: boolean;
}

export interface HeroClassConfig {
  id: HeroClassId;
  name: string;
  englishName: string;
  roleSummary: string;
  complexityTag: string;
  maxHp: number;
  maxMana: number;
  manaLabel: string;
  baseArmor: number;
  baseDodge: number;
  usesStack: boolean;
  maxSafeStack: number;
  portraitUrl: string;
  accentHex: string;
  strengths: string[];
  warningNote?: string;
  skills: Skill[];
}

export interface MonsterConfig {
  id: string;
  stage: number;
  name: string;
  englishName: string;
  maxHp: number;
  initialArray: number[];
  healPerTurn: number;
  baseAttack: number;
  spriteUrl: string;
  traitDescription: string;
}

export interface CombatLogEntry {
  id: string;
  turn: number;
  actor: 'hero' | 'monster' | 'system';
  message: string;
}

export interface FloatingText {
  id: string;
  target: 'hero' | 'monster';
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'shield' | 'warn';
}

export interface BattleStats {
  turns: number;
  totalDamageDealt: number;
  swapsPerformed: number;
  overflowsTriggered: number;
  criticalHits: number;
}
