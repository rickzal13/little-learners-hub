export type ProfileMode = 'kakak' | 'adik';

export type BarModelCategory =
  | 'part-whole'
  | 'comparison'
  | 'equal-parts'
  | 'two-step';

export type BarModelDifficulty = 'dasar' | 'menengah' | 'tantangan';

export type BarColor = 'sky' | 'mint' | 'peach' | 'lemon' | 'lavender' | 'pink';

export interface BarSegment {
  id: string;
  label: string;
  value: number | null;
  isUnknown?: boolean;
  color: BarColor;
  units?: number;
}

export interface BarRow {
  id: string;
  rowLabel: string;
  segments: BarSegment[];
  totalLabel?: string;
  totalValue?: number | null;
  totalIsUnknown?: boolean;
}

export type BarModelStepType =
  | 'identify-model'
  | 'choose-operation'
  | 'calculate-answer';

export interface BarModelStep {
  id: number;
  prompt: string;
  stepType: BarModelStepType;
  hint: string;
  targetSlotId?: string;
  choices: string[];
  correctChoice: string;
  explanation: string;
}

export interface BarModelProblem {
  id: string;
  title: string;
  category: BarModelCategory;
  difficulty: BarModelDifficulty;
  illustration: string;
  story: string;
  unit: string;
  bars: BarRow[];
  differenceLabel?: string;
  differenceValue?: number | null;
  steps: BarModelStep[];
  finalAnswer: number;
  parentTip: string;
  isActive?: boolean;
  createdAt?: string;
}

export type SakamotoCategory =
  | 'sum-difference'
  | 'part-whole'
  | 'comparison-ratio';

export type SakamotoDifficulty = 'dasar' | 'menengah' | 'tantangan';

export type SakamotoStepType = 'grasp' | 'diagram' | 'compute';

export type SakamotoOperator = '+' | '-' | '×' | '÷' | 'diff' | 'total';

export interface SakamotoNode {
  id: string;
  label: string;
  value: number | null;
  isUnknown?: boolean;
  color: BarColor;
}

export interface SakamotoRelation {
  id: string;
  fromId: string;
  toId: string;
  operator: SakamotoOperator;
  label: string;
  value: number | null;
  isUnknown?: boolean;
}

export interface SakamotoDiagram {
  nodes: SakamotoNode[];
  relations: SakamotoRelation[];
}

export interface SakamotoStep {
  id: number;
  prompt: string;
  stepType: SakamotoStepType;
  hint: string;
  targetSlotId?: string;
  choices: string[];
  correctChoice: string;
  explanation: string;
}

export interface SakamotoProblem {
  id: string;
  title: string;
  category: SakamotoCategory;
  difficulty: SakamotoDifficulty;
  illustration: string;
  story: string;
  unit: string;
  graspFacts: string[];
  diagram: SakamotoDiagram;
  steps: SakamotoStep[];
  finalAnswer: number;
  parentTip: string;
  isActive?: boolean;
  createdAt?: string;
}

export type RestTimerOption = 0 | 10 | 15 | 20;

export interface StoryQuestion {
  id: number;
  question: string;
  answer: string;
}

export interface StoryCard {
  id: string;
  ageGroup: string;
  focus: string;
  title: string;
  illustration: string;
  story: string;
  questions: StoryQuestion[];
  isActive?: boolean;
  createdAt?: string;
}

export type ToddlerCategory =
  | 'hewan'
  | 'buah'
  | 'kendaraan'
  | 'warna'
  | 'benda';

export interface ToddlerCard {
  id: string;
  category: ToddlerCategory | string;
  label: string;
  illustration: string;
  audioText?: string;
  audioUrl?: string;
  isActive?: boolean;
  createdAt?: string;
}

export type GameMode = 'solo' | 'vs';

export interface GameResultSummary {
  gameTitle: string;
  mode: GameMode;
  starsEarned: number;
  scoreLabel: string;
  winner?: 'kakak' | 'tamu' | 'seri';
  kakakScore?: number;
  tamuScore?: number;
}

export interface StickerItem {
  id: string;
  name: string;
  emoji: string;
  requiredStars: number;
  colorClass: string;
  description: string;
}

export interface RestTimerState {
  durationMinutes: RestTimerOption;
  endsAt: number | null;
}

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

export type StarActivityKind =
  | 'story'
  | 'bar-model'
  | 'sakamoto'
  | 'math'
  | 'odd-one-out'
  | 'memory';

export interface StarActivityEntry {
  id: string;
  kind: StarActivityKind;
  title: string;
  topic: string;
  emoji: string;
  stars: number;
  completedAt: string;
  itemId?: string;
}

export type StarActivityInput = Omit<
  StarActivityEntry,
  'id' | 'stars' | 'completedAt'
>;
