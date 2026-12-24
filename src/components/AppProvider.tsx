'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  createRestTimerState,
  readMuted,
  readRestTimer,
  readStars,
  writeMuted,
  writeRestTimer,
  writeStars,
} from '@/lib/storage';
import type { RestTimerOption, RestTimerState } from '@/lib/types';
import { playSfx, setSoundMuted } from '@/utils/sound';

const emptySubscribe = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

interface AppContextValue {
  hydrated: boolean;
  stars: number;
  addStars: (amount: number) => void;
  resetStars: () => void;
  muted: boolean;
  toggleMuted: () => void;
  timerState: RestTimerState;
  remainingMs: number | null;
  isSleepy: boolean;
  setRestTimer: (duration: RestTimerOption) => void;
  isParentalOpen: boolean;
  parentalTarget: 'menu' | 'sleepy';
  openParental: (target?: 'menu' | 'sleepy') => void;
  closeParental: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrated,
    getServerHydrated
  );
  const [stars, setStars] = useState<number>(() => readStars());
  const [muted, setMuted] = useState<boolean>(() => readMuted());
  const [timerState, setTimerState] = useState<RestTimerState>(() =>
    readRestTimer()
  );
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [isParentalOpen, setIsParentalOpen] = useState(false);
  const [parentalTarget, setParentalTarget] = useState<'menu' | 'sleepy'>(
    'menu'
  );

  // Sync Web Audio mute state whenever muted changes.
  useEffect(() => {
    setSoundMuted(muted);
  }, [muted]);

  // Tick every second while a rest timer is active (deferred via timer callbacks).
  useEffect(() => {
    if (!timerState.endsAt) return;
    const immediate = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(id);
    };
  }, [timerState.endsAt]);

  const addStars = useCallback((amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    setStars((prev) => writeStars(prev + Math.floor(amount)));
  }, []);

  const resetStars = useCallback(() => {
    setStars(writeStars(0));
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      writeMuted(next);
      setSoundMuted(next);
      if (!next) {
        playSfx('pop');
      }
      return next;
    });
  }, []);

  const setRestTimer = useCallback((duration: RestTimerOption) => {
    const next = createRestTimerState(duration, Date.now());
    setTimerState(next);
    setNowMs(Date.now());
    writeRestTimer(next);
  }, []);

  const openParental = useCallback((target: 'menu' | 'sleepy' = 'menu') => {
    setParentalTarget(target);
    setIsParentalOpen(true);
  }, []);

  const closeParental = useCallback(() => {
    setIsParentalOpen(false);
  }, []);

  const remainingMs = useMemo(() => {
    if (!timerState.endsAt || nowMs === null) return null;
    return Math.max(0, timerState.endsAt - nowMs);
  }, [timerState.endsAt, nowMs]);

  const isSleepy = useMemo(() => {
    return hydrated && timerState.endsAt !== null && remainingMs === 0;
  }, [hydrated, timerState.endsAt, remainingMs]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      stars,
      addStars,
      resetStars,
      muted,
      toggleMuted,
      timerState,
      remainingMs,
      isSleepy,
      setRestTimer,
      isParentalOpen,
      parentalTarget,
      openParental,
      closeParental,
    }),
    [
      hydrated,
      stars,
      addStars,
      resetStars,
      muted,
      toggleMuted,
      timerState,
      remainingMs,
      isSleepy,
      setRestTimer,
      isParentalOpen,
      parentalTarget,
      openParental,
      closeParental,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
