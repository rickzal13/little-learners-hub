'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';
import { playSfx } from '@/utils/sound';

type Variant = 'sky' | 'mint' | 'peach' | 'lemon' | 'pink' | 'lavender' | 'white';

const VARIANT_CLASSES: Record<Variant, string> = {
  sky: 'bg-gradient-to-b from-sky-300 to-sky-400 text-sky-950 border-b-[4px] sm:border-b-[5px] border-sky-600 shadow-md shadow-sky-200/70 hover:brightness-105',
  mint: 'bg-gradient-to-b from-emerald-300 to-emerald-400 text-emerald-950 border-b-[4px] sm:border-b-[5px] border-emerald-600 shadow-md shadow-emerald-200/70 hover:brightness-105',
  peach:
    'bg-gradient-to-b from-orange-300 to-amber-400 text-orange-950 border-b-[4px] sm:border-b-[5px] border-orange-600 shadow-md shadow-orange-200/70 hover:brightness-105',
  lemon:
    'bg-gradient-to-b from-yellow-200 to-amber-300 text-amber-950 border-b-[4px] sm:border-b-[5px] border-amber-500 shadow-md shadow-amber-200/70 hover:brightness-105',
  pink: 'bg-gradient-to-b from-pink-300 to-rose-400 text-rose-950 border-b-[4px] sm:border-b-[5px] border-rose-600 shadow-md shadow-pink-200/70 hover:brightness-105',
  lavender:
    'bg-gradient-to-b from-violet-300 to-purple-400 text-purple-950 border-b-[4px] sm:border-b-[5px] border-purple-600 shadow-md shadow-purple-200/70 hover:brightness-105',
  white:
    'bg-white text-[#2d3142] border-2 border-slate-200/80 border-b-[4px] sm:border-b-[5px] border-b-slate-300 shadow-sm shadow-slate-200/60 hover:bg-slate-50',
};

interface TactileButtonProps extends HTMLMotionProps<'button'> {
  variant?: Variant;
  sound?: 'pop' | 'boing' | 'chime' | 'flip' | 'none';
}

export function TactileButton({
  variant = 'sky',
  sound = 'pop',
  className = '',
  onClick,
  children,
  ...props
}: TactileButtonProps) {
  return (
    <motion.button
      type={props.type ?? 'button'}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ y: 3, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      className={`font-display inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-3xl px-5 py-3 font-semibold select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_CLASSES[variant]} ${className}`}
      onClick={(e) => {
        if (sound !== 'none' && !props.disabled) {
          playSfx(sound);
        }
        onClick?.(e);
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
