"use client";

import { Tooltip } from "radix-ui";
import {
  FINDING_SEVERITIES,
  FINDING_SEVERITY_LABELS,
  SEVERITY_DESCRIPTIONS,
  totalOf,
  type FindingSeverity,
  type SeverityCounts,
} from "@/lib/artifact";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const severityFills: Record<FindingSeverity, string> = {
  critical: "bg-severity-critical",
  high: "bg-severity-high",
  medium: "bg-severity-medium",
  low: "bg-severity-low",
  unassigned: "bg-neutral-300",
};

function findingsOf(count: number) {
  return `${formatNumber(count)} ${count === 1 ? "finding" : "findings"}`;
}

type SegmentTooltipProps = {
  severity: FindingSeverity;
  count: number;
  total: number;
  /** Extra line, e.g. what a click does. */
  hint?: string;
  children: React.ReactNode;
};

function SegmentTooltip({
  severity,
  count,
  total,
  hint,
  children,
}: SegmentTooltipProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 flex max-w-64 flex-col gap-1 rounded-lg bg-neutral-900 px-3 py-2 text-caption text-neutral-0 shadow-lg"
        >
          <span className="flex items-center gap-2 font-bold">
            <span
              aria-hidden
              className={cn("size-2.5 rounded-full", severityFills[severity])}
            />
            {FINDING_SEVERITY_LABELS[severity]}: {findingsOf(count)}
            <span className="font-normal text-neutral-300">
              ({Math.round((count / total) * 100)}%)
            </span>
          </span>
          <span className="text-neutral-200">
            {SEVERITY_DESCRIPTIONS[severity]}
          </span>
          {hint && <span className="text-neutral-300">{hint}</span>}
          <Tooltip.Arrow className="fill-neutral-900" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

type SeverityBarProps = {
  counts: SeverityCounts;
  /** Share of the track the bar fills, from 0 to 1. */
  fill?: number;
  /**
   * Makes each segment a button that picks its severity. Without it the bar
   * is hidden from assistive technology; callers put the numbers in text.
   */
  onSelect?: (severity: FindingSeverity) => void;
  /** Severities currently picked; the other segments are dimmed. */
  selected?: FindingSeverity[];
  className?: string;
};

/**
 * Vulnerabilities split by severity as one bar of rounded segments, each
 * with a tooltip giving its count.
 */
export function SeverityBar({
  counts,
  fill = 1,
  onSelect,
  selected = [],
  className,
}: SeverityBarProps) {
  const total = totalOf(counts);
  if (total === 0) return null;

  const present = FINDING_SEVERITIES.filter((severity) => counts[severity] > 0);
  const segmentStyles = (severity: FindingSeverity) => ({
    flexGrow: counts[severity],
    flexBasis: 0,
  });
  const isDimmed = (severity: FindingSeverity) =>
    selected.length > 0 && !selected.includes(severity);

  return (
    <Tooltip.Provider delayDuration={100}>
      {onSelect ? (
        <span
          role="group"
          aria-label="Filter findings by severity"
          className={cn("flex gap-0.5", className)}
          style={{ width: `${fill * 100}%` }}
        >
          {present.map((severity) => {
            const isOnly = selected.length === 1 && selected[0] === severity;
            return (
              <SegmentTooltip
                key={severity}
                severity={severity}
                count={counts[severity]}
                total={total}
                hint={
                  isOnly
                    ? "Click to show all findings"
                    : "Click to show only these"
                }
              >
                <button
                  type="button"
                  aria-pressed={selected.includes(severity)}
                  aria-label={`${FINDING_SEVERITY_LABELS[severity]}: ${findingsOf(counts[severity])}`}
                  onClick={() => onSelect(severity)}
                  // The padding enlarges the target beyond the thin bar.
                  className="group -my-2 flex min-w-3 cursor-pointer py-2 outline-none"
                  style={segmentStyles(severity)}
                >
                  <span
                    className={cn(
                      "h-full w-full rounded-full transition-[opacity,transform] group-hover:scale-y-150 group-focus-visible:ring-[3px] group-focus-visible:ring-ring/50",
                      severityFills[severity],
                      isDimmed(severity) && "opacity-25 group-hover:opacity-60",
                    )}
                  />
                </button>
              </SegmentTooltip>
            );
          })}
        </span>
      ) : (
        <span
          aria-hidden
          className={cn("flex gap-0.5", className)}
          style={{ width: `${fill * 100}%` }}
        >
          {present.map((severity) => (
            <SegmentTooltip
              key={severity}
              severity={severity}
              count={counts[severity]}
              total={total}
            >
              <span
                className={cn("h-full rounded-full", severityFills[severity])}
                style={segmentStyles(severity)}
              />
            </SegmentTooltip>
          ))}
        </span>
      )}
    </Tooltip.Provider>
  );
}
