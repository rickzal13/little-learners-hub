'use client';

import { motion } from 'framer-motion';
import { ArrowRight, HelpCircle } from 'lucide-react';
import type { BarColor, SakamotoDiagram, SakamotoRelation } from '@/lib/types';

interface SakamotoDiagramCanvasProps {
  diagram: SakamotoDiagram;
  unit: string;
  maskedSlotIds: Set<string>;
  activeTargetSlotId?: string;
}

const NODE_COLOR_CLASS: Record<BarColor, string> = {
  sky: 'border-sky-300 bg-gradient-to-br from-sky-100 to-blue-50 text-sky-950',
  mint: 'border-emerald-300 bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-950',
  peach:
    'border-orange-300 bg-gradient-to-br from-orange-100 to-amber-50 text-orange-950',
  lemon:
    'border-amber-300 bg-gradient-to-br from-amber-100 to-yellow-50 text-amber-950',
  lavender:
    'border-violet-300 bg-gradient-to-br from-violet-100 to-purple-50 text-violet-950',
  pink: 'border-pink-300 bg-gradient-to-br from-pink-100 to-rose-50 text-pink-950',
};

function formatRelationBadge(
  rel: SakamotoRelation,
  isMasked: boolean
): string {
  if (isMasked) return `${rel.label}: ?`;
  if (rel.value === null) return rel.label;
  if (rel.operator === 'diff') return `selisih ${rel.value}`;
  if (rel.operator === 'total') return `total ${rel.value}`;
  return `${rel.operator} ${rel.value}`;
}

export function SakamotoDiagramCanvas({
  diagram,
  unit,
  maskedSlotIds,
  activeTargetSlotId,
}: SakamotoDiagramCanvasProps) {
  const { nodes, relations } = diagram;
  const relByFrom = new Map<string, SakamotoRelation>();
  for (const rel of relations) {
    if (!relByFrom.has(rel.fromId)) {
      relByFrom.set(rel.fromId, rel);
    }
  }

  return (
    <div className="rounded-3xl border-2 border-teal-100 bg-gradient-to-br from-teal-50/70 via-white to-sky-50/70 p-4 shadow-inner sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 font-display text-xs font-bold text-teal-900">
          🧭 Diagram Relasi Sakamoto
        </span>
        <span className="text-[11px] font-bold text-slate-500">
          Satuan: {unit}
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-max items-center justify-center gap-2 py-2 sm:gap-3">
          {nodes.map((node, index) => {
            const isMasked = maskedSlotIds.has(node.id);
            const isTarget = activeTargetSlotId === node.id;
            const outgoing =
              index < nodes.length - 1 ? relByFrom.get(node.id) : undefined;
            const relMasked = outgoing ? maskedSlotIds.has(outgoing.id) : false;
            const relIsTarget = outgoing
              ? activeTargetSlotId === outgoing.id
              : false;

            return (
              <div key={node.id} className="flex items-center gap-2 sm:gap-3">
                <motion.div
                  layout
                  initial={{ opacity: 0.7, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`relative flex min-w-[104px] flex-col items-center justify-center rounded-2xl border-2 border-b-4 px-3.5 py-3 text-center shadow-xs transition sm:min-w-[122px] sm:px-4 ${
                    NODE_COLOR_CLASS[node.color]
                  } ${
                    isTarget
                      ? 'ring-4 ring-teal-400/70 ring-offset-2'
                      : ''
                  }`}
                >
                  <span className="text-[11px] font-extrabold tracking-wide uppercase opacity-75">
                    {node.label}
                  </span>
                  <div className="font-display mt-1 flex items-center gap-1 text-2xl font-bold sm:text-3xl">
                    {isMasked ? (
                      <>
                        <HelpCircle className="h-5 w-5 text-teal-700" />
                        <span>?</span>
                      </>
                    ) : node.value !== null ? (
                      <span>{node.value}</span>
                    ) : (
                      <span>?</span>
                    )}
                  </div>
                </motion.div>

                {index < nodes.length - 1 ? (
                  <div className="flex flex-col items-center gap-1">
                    {outgoing ? (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-display text-[11px] font-bold whitespace-nowrap shadow-xs ${
                          relIsTarget
                            ? 'border-teal-500 bg-teal-600 text-white ring-2 ring-teal-300'
                            : 'border-teal-200 bg-white text-teal-900'
                        }`}
                      >
                        {formatRelationBadge(outgoing, relMasked)}
                      </span>
                    ) : null}
                    <div className="flex items-center text-teal-500">
                      <span className="h-0.5 w-6 rounded-full bg-teal-400 sm:w-9" />
                      <ArrowRight className="-ml-1.5 h-5 w-5 shrink-0" />
                    </div>
                    {outgoing &&
                    outgoing.operator !== 'diff' &&
                    outgoing.operator !== 'total' ? (
                      <span className="text-[10px] font-bold text-slate-500">
                        {outgoing.label}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {nodes.length >= 3 ? (
        <p className="mt-1 text-center text-[11px] font-bold text-slate-400 sm:hidden">
          Geser diagram ↔ untuk melihat semua bagian
        </p>
      ) : null}
    </div>
  );
}
