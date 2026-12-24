export type ProfileMode = 'kakak' | 'adik';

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
