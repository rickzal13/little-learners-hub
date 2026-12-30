'use client';

import { motion } from 'framer-motion';
import { HelpCircle, Sparkles } from 'lucide-react';
import { computeRowWidths, getPendingIdentifySlots } from '@/lib/barModel';
import type { BarColor, BarModelProblem, BarRow, BarSegment } from '@/lib/types';

interface BarModelCanvasProps {
  problem: BarModelProblem;
  placedSlotIds: string[];
  activeTargetSlotId?: string;
  phase: 'playing' | 'problem-done' | 'session-done';
}

const COLOR_STYLES: Record<
  BarColor,
  { fill: string; subFill: string; border: string; text: string; badge: string }
> = {
  sky: {
    fill: 'bg-gradient-to-b from-sky-200 to-sky-300',
    subFill: 'bg-sky-200/80',
    border: 'border-sky-400',
    text: 'text-sky-950',
    badge: 'bg-white/90 text-sky-900',
  },
  mint: {
    fill: 'bg-gradient-to-b from-emerald-200 to-emerald-300',
    subFill: 'bg-emerald-200/80',
    border: 'border-emerald-400',
    text: 'text-emerald-950',
    badge: 'bg-white/90 text-emerald-900',
  },
  peach: {
    fill: 'bg-gradient-to-b from-orange-200 to-amber-300',
    subFill: 'bg-orange-200/80',
    border: 'border-orange-400',
    text: 'text-orange-950',
    badge: 'bg-white/90 text-orange-900',
  },
  lemon: {
    fill: 'bg-gradient-to-b from-yellow-200 to-amber-200',
    subFill: 'bg-yellow-100/90',
    border: 'border-amber-400',
    text: 'text-amber-950',
    badge: 'bg-white/90 text-amber-900',
  },
  lavender: {
    fill: 'bg-gradient-to-b from-violet-200 to-purple-300',
    subFill: 'bg-violet-200/80',
    border: 'border-violet-400',
    text: 'text-violet-950',
    badge: 'bg-white/90 text-violet-900',
  },
  pink: {
    fill: 'bg-gradient-to-b from-pink-200 to-rose-300',
    subFill: 'bg-pink-200/80',
    border: 'border-rose-400',
    text: 'text-rose-950',
    badge: 'bg-white/90 text-rose-900',
  },
};

function getRowEffectiveWidthPct(row: BarRow, widths: Map<string, number>): number {
  const sum = row.segments.reduce(
    (acc, seg) => acc + (widths.get(seg.id) ?? 20),
    0
  );
  return Math.min(100, Math.max(24, Number(sum.toFixed(2))));
}

export function BarModelCanvas({
  problem,
  placedSlotIds,
  activeTargetSlotId,
  phase,
}: BarModelCanvasProps) {
  const widths = computeRowWidths(problem.bars);
  const pendingIdentifySlots = getPendingIdentifySlots(problem, placedSlotIds);
  const isSolved = phase === 'problem-done' || phase === 'session-done';
  const maxUnitsInAnyRow = Math.max(
    1,
    ...problem.bars.map((row) =>
      row.segments.reduce((acc, seg) => acc + Math.max(1, seg.units ?? 1), 0)
    )
  );
  const needsMinWidth = maxUnitsInAnyRow >= 4;
  const pendingSingleSegmentTotalValues = new Set<number>();
  for (const r of problem.bars) {
    if (
      r.segments.length === 1 &&
      pendingIdentifySlots.has(r.segments[0].id) &&
      typeof r.totalValue === 'number'
    ) {
      pendingSingleSegmentTotalValues.add(r.totalValue);
    }
  }

  const rowTotalsWidthPct = problem.bars.map((row) =>
    getRowEffectiveWidthPct(row, widths)
  );
  const maxWidthPct =
    rowTotalsWidthPct.length > 0 ? Math.max(...rowTotalsWidthPct) : 100;
  const minWidthPct =
    rowTotalsWidthPct.length > 0 ? Math.min(...rowTotalsWidthPct) : 100;

  const renderSegment = (
    segment: BarSegment,
    row: BarRow,
    rowWidthPct: number
  ) => {
    const segPctOfCanvas = widths.get(segment.id) ?? 20;
    const relativeWidthPct =
      rowWidthPct > 0
        ? Math.min(100, Math.max(12, (segPctOfCanvas / rowWidthPct) * 100))
        : 100;

    const isPending = pendingIdentifySlots.has(segment.id);
    const isPlaced = placedSlotIds.includes(segment.id);
    const isActiveTarget = activeTargetSlotId === segment.id;
    const isTrueUnknown = Boolean(segment.isUnknown) || segment.value === null;
    const palette = COLOR_STYLES[segment.color] ?? COLOR_STYLES.sky;
    const unitCount =
      segment.units && segment.units > 1 ? Math.min(10, segment.units) : 1;

    // Visibility rules (SPEC.md §4.3):
    // 1) Pending identify slots render as unplaced '?' placeholders so value/label isn't leaked.
    // 2) Placed true-unknown slots keep active '?' badge during 'playing', reveal solved value on done.
    // 3) Non-targeted known segments render from step 0.
    const showPendingPlaceholder = isPending;
    const showSolvedAnswer = !isPending && isTrueUnknown && isSolved;
    const showActiveUnknownTarget = !isPending && isTrueUnknown && !isSolved;

    const unknownCountInRow = row.segments.filter((s) => s.value === null).length;
    const knownSumInRow = row.segments.reduce(
      (sum, s) => sum + (s.value ?? 0),
      0
    );
    const solvedSegmentValue =
      typeof row.totalValue === 'number' &&
      unknownCountInRow === 1 &&
      row.totalValue >= knownSumInRow
        ? row.totalValue - knownSumInRow
        : problem.finalAnswer;

    const displayValue = showPendingPlaceholder
      ? '?'
      : showSolvedAnswer
        ? String(solvedSegmentValue)
        : showActiveUnknownTarget
          ? '?'
          : String(segment.value);

    const perUnitValue =
      !showPendingPlaceholder &&
      !isTrueUnknown &&
      segment.value !== null &&
      unitCount > 1
        ? Math.round(segment.value / unitCount)
        : null;

    return (
      <motion.div
        key={segment.id}
        layout
        initial={{ opacity: 0.8, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ width: `${relativeWidthPct}%` }}
        data-slot-id={segment.id}
        data-slot-state={
          showPendingPlaceholder
            ? 'pending'
            : showSolvedAnswer
              ? 'solved'
              : showActiveUnknownTarget
                ? 'unknown-target'
                : 'known'
        }
        className={`relative flex min-h-[72px] flex-col justify-between rounded-2xl border-2 px-2 py-2 transition-all sm:min-h-[82px] sm:px-3 ${
          showPendingPlaceholder
            ? 'border-dashed border-amber-400 bg-amber-50/90 text-amber-900'
            : showSolvedAnswer
              ? 'border-emerald-500 bg-gradient-to-b from-emerald-200 to-emerald-300 text-emerald-950 shadow-sm'
              : showActiveUnknownTarget
                ? 'border-dashed border-violet-500 bg-gradient-to-b from-violet-100 to-amber-100 text-violet-950 shadow-sm'
                : `${palette.border} ${palette.fill} ${palette.text} shadow-sm`
        } ${
          isActiveTarget
            ? 'ring-4 ring-amber-300/90 ring-offset-2 ring-offset-white'
            : ''
        } ${isPlaced && !isPending ? 'shadow-md' : ''}`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="truncate text-[11px] leading-tight font-extrabold sm:text-xs">
            {showPendingPlaceholder ? 'Bagian ?' : segment.label}
          </span>
          {showSolvedAnswer ? (
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
          ) : showPendingPlaceholder || showActiveUnknownTarget ? (
            <HelpCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          ) : null}
        </div>

        {unitCount > 1 ? (
          <div className="mt-1.5 flex flex-col gap-1">
            <div
              className="grid gap-1"
              style={{
                gridTemplateColumns: `repeat(${unitCount}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: unitCount }).map((_, idx) => (
                <div
                  key={`${segment.id}-u-${idx}`}
                  className={`flex h-7 min-w-[2rem] items-center justify-center rounded-lg border text-[11px] font-extrabold sm:h-8 sm:text-xs ${
                    showPendingPlaceholder
                      ? 'border-dashed border-amber-400 bg-white/80 text-amber-800'
                      : showActiveUnknownTarget
                        ? 'border-dashed border-violet-400 bg-white/85 text-violet-800'
                        : 'border-white/90 bg-white/80 text-[#2d3142]'
                  }`}
                >
                  {showPendingPlaceholder || showActiveUnknownTarget
                    ? '?'
                    : perUnitValue !== null
                      ? perUnitValue
                      : showSolvedAnswer
                        ? Math.round(solvedSegmentValue / unitCount)
                        : '?'}
                </div>
              ))}
            </div>
            {!showPendingPlaceholder && !showActiveUnknownTarget ? (
              <span className="text-center font-display text-[11px] font-bold opacity-85">
                Total: {displayValue} {problem.unit}
              </span>
            ) : null}
          </div>
        ) : (
          <div className="mt-1 flex items-center justify-center">
            <span
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-0.5 font-display text-base font-bold sm:text-lg ${
                showPendingPlaceholder
                  ? 'bg-white/90 text-amber-800'
                  : showSolvedAnswer
                    ? 'bg-white/95 text-emerald-900'
                    : showActiveUnknownTarget
                      ? 'bg-white/95 text-violet-900'
                      : palette.badge
              }`}
            >
              {displayValue}
              {!showPendingPlaceholder && !showActiveUnknownTarget ? (
                <span className="text-xs font-bold opacity-75">
                  {problem.unit}
                </span>
              ) : null}
            </span>
          </div>
        )}
      </motion.div>
    );
  };

  const renderRowTotalBracket = (row: BarRow, rowWidthPct: number) => {
    const hasTotalMeta =
      Boolean(row.totalLabel) ||
      row.totalValue !== undefined ||
      row.totalIsUnknown !== undefined;
    if (!hasTotalMeta) return null;

    const totalSlotId = `${row.id}:total`;
    const singleSegmentPending =
      row.segments.length === 1 && pendingIdentifySlots.has(row.segments[0].id);
    const leaksPendingTotal =
      typeof row.totalValue === 'number' &&
      pendingSingleSegmentTotalValues.has(row.totalValue);
    const isPending =
      pendingIdentifySlots.has(totalSlotId) ||
      singleSegmentPending ||
      leaksPendingTotal;
    const isActiveTarget = activeTargetSlotId === totalSlotId;
    const isTrueUnknown = Boolean(row.totalIsUnknown) || row.totalValue === null;

    const showSolved = !isPending && isTrueUnknown && isSolved;
    const showActiveUnknown = !isPending && isTrueUnknown && !isSolved;

    const solvedRowTotal = row.segments.every((seg) => seg.value !== null)
      ? row.segments.reduce((sum, seg) => sum + (seg.value ?? 0), 0)
      : problem.finalAnswer;

    const totalDisplay = isPending
      ? '?'
      : showSolved
        ? `${solvedRowTotal} ${problem.unit}`
        : showActiveUnknown
          ? '?'
          : `${row.totalValue ?? ''} ${problem.unit}`;

    return (
      <div
        style={{ width: `${rowWidthPct}%` }}
        data-slot-id={totalSlotId}
        data-slot-state={
          isPending
            ? 'pending'
            : showSolved
              ? 'solved'
              : showActiveUnknown
                ? 'unknown-target'
                : 'known'
        }
        className="mt-1.5 flex flex-col items-center"
      >
        {/* Bracket line */}
        <div className="flex h-2.5 w-full items-start">
          <div className="h-2.5 w-full rounded-b-xl border-x-2 border-b-2 border-violet-300" />
        </div>
        <div
          className={`-mt-0.5 inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-0.5 font-display text-xs font-bold shadow-xs sm:text-sm ${
            isPending
              ? 'border-dashed border-amber-400 bg-amber-50 text-amber-900'
              : showSolved
                ? 'border-emerald-400 bg-emerald-100 text-emerald-950'
                : showActiveUnknown
                  ? 'border-dashed border-violet-400 bg-violet-100 text-violet-950'
                  : 'border-slate-200 bg-white text-[#2d3142]'
          } ${
            isActiveTarget
              ? 'ring-3 ring-amber-300 ring-offset-1'
              : ''
          }`}
        >
          <span>{isPending ? 'Total ?' : row.totalLabel ?? 'Total'}:</span>
          <span className="font-extrabold">{totalDisplay}</span>
        </div>
      </div>
    );
  };

  const renderDifferenceCallout = () => {
    if (!problem.differenceLabel) return null;

    const diffSlotId = 'difference';
    const isPending = pendingIdentifySlots.has(diffSlotId);
    const isActiveTarget = activeTargetSlotId === diffSlotId;
    const isTrueUnknown = problem.differenceValue === null;

    const showSolved = !isPending && isTrueUnknown && isSolved;
    const showActiveUnknown = !isPending && isTrueUnknown && !isSolved;

    const diffDisplay = isPending
      ? '?'
      : showSolved
        ? `${problem.finalAnswer} ${problem.unit}`
        : showActiveUnknown
          ? '?'
          : `${problem.differenceValue ?? ''} ${problem.unit}`;

    const gapWidthPct = Math.max(18, maxWidthPct - minWidthPct);

    return (
      <div
        data-slot-id="difference"
        data-slot-state={
          isPending
            ? 'pending'
            : showSolved
              ? 'solved'
              : showActiveUnknown
                ? 'unknown-target'
                : 'known'
        }
        className="mt-1 flex flex-col gap-1.5 rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/75 px-3.5 py-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-violet-900">
            ↔️ {isPending ? 'Bagian Selisih (?)' : problem.differenceLabel}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-0.5 font-display text-xs font-bold sm:text-sm ${
              isPending
                ? 'border-dashed border-amber-400 bg-amber-50 text-amber-900'
                : showSolved
                  ? 'border-emerald-400 bg-emerald-100 text-emerald-950'
                  : showActiveUnknown
                    ? 'border-dashed border-violet-400 bg-white text-violet-950'
                    : 'border-violet-300 bg-white text-violet-950'
            } ${isActiveTarget ? 'ring-3 ring-amber-300' : ''}`}
          >
            {diffDisplay}
          </span>
        </div>

        {problem.bars.length === 2 ? (
          <div className="flex w-full items-center">
            <div
              style={{ width: `${Math.min(82, minWidthPct)}%` }}
              className="h-1.5 rounded-l-full bg-slate-200"
            />
            <div
              style={{ width: `${Math.min(100, gapWidthPct)}%` }}
              className="flex h-2.5 items-center justify-center rounded-r-full border-2 border-dashed border-amber-400 bg-amber-200/70"
            />
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="rounded-[1.75rem] border-2 border-violet-100 bg-white/95 p-3.5 shadow-inner sm:rounded-[2rem] sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 font-display text-xs font-bold text-violet-800">
          🧱 Diagram Bar Model
        </span>
        <div className="flex items-center gap-2">
          {needsMinWidth ? (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 sm:hidden">
              Geser diagram ↔
            </span>
          ) : null}
          <span className="text-xs font-bold text-[#5c637a]">
            Satuan: {problem.unit}
          </span>
        </div>
      </div>

      <div className="no-scrollbar overflow-x-auto pb-1">
        <div className={needsMinWidth ? 'min-w-[360px] space-y-4 sm:min-w-0' : 'space-y-4'}>
          {problem.bars.map((row, rowIndex) => {
            const rowWidthPct = rowTotalsWidthPct[rowIndex] ?? 100;
            return (
              <div key={row.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[#2d3142]">
                    {row.rowLabel}
                  </span>
                </div>

                <div className="w-full rounded-2xl bg-slate-50/90 p-2">
                  <div
                    style={{ width: `${rowWidthPct}%` }}
                    className="flex items-stretch gap-1.5 transition-all duration-300"
                  >
                    {row.segments.map((seg) =>
                      renderSegment(seg, row, rowWidthPct)
                    )}
                  </div>
                  {renderRowTotalBracket(row, rowWidthPct)}
                </div>
              </div>
            );
          })}

          {renderDifferenceCallout()}
        </div>
      </div>
    </div>
  );
}
