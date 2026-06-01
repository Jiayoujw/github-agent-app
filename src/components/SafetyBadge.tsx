'use client';

import { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Check,
  X,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';
import type { SafetyReport } from '@/types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface SafetyBadgeProps {
  report: SafetyReport;
  loading: boolean;
}

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const OVERALL_CONFIG = {
  safe: {
    label: 'Safe',
    icon: ShieldCheck,
    badgeBg: 'bg-success/15',
    badgeText: 'text-success',
    badgeBorder: 'border-success/30',
    ringColor: '#22C55E',
    scoreLabel: 'Good',
  },
  warning: {
    label: 'Caution',
    icon: ShieldAlert,
    badgeBg: 'bg-warning/15',
    badgeText: 'text-warning',
    badgeBorder: 'border-warning/30',
    ringColor: '#F59E0B',
    scoreLabel: 'Fair',
  },
  danger: {
    label: 'Risk',
    icon: ShieldAlert,
    badgeBg: 'bg-danger/15',
    badgeText: 'text-danger',
    badgeBorder: 'border-danger/30',
    ringColor: '#EF4444',
    scoreLabel: 'Poor',
  },
} as const;

const CHECK_LABELS: Record<string, string> = {
  license: 'License',
  active: 'Active Maintenance',
  archived: 'Archived Status',
  security: 'Security',
  community: 'Community Health',
};

// ---------------------------------------------------------------------------
// Circular progress indicator
// ---------------------------------------------------------------------------

function CircularScore({ score, strokeColor }: { score: number; strokeColor: string }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(100, Math.max(0, score));
  const offset = circumference - (clampedScore / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5"
          className="stroke-accent"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          stroke={strokeColor}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <span className="absolute text-lg font-bold text-text font-display">{clampedScore}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------

function LoadingSkeleton() {
  return (
    <div className="card-dark p-5 rounded-xl animate-fade-in-up">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full skeleton-shimmer" />
        <div className="flex-1 space-y-2">
          <div className="h-6 w-20 rounded-full skeleton-shimmer" />
          <div className="h-4 w-48 rounded skeleton-shimmer" />
        </div>
        <div className="h-5 w-5 rounded skeleton-shimmer" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function SafetyBadge({ report, loading }: SafetyBadgeProps) {
  const [expanded, setExpanded] = useState(false);
  const config = OVERALL_CONFIG[report.overall];

  // ---- Loading state --------------------------------------------------------
  if (loading) {
    return <LoadingSkeleton />;
  }

  // ---- Loaded state ---------------------------------------------------------
  return (
    <div className="card-dark p-5 rounded-xl animate-fade-in-up">
      {/* Header — always visible, acts as expand toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-4 text-left focus:ring-2 focus:ring-primary/50 rounded cursor-pointer transition-colors duration-200"
        aria-expanded={expanded}
      >
        {/* Circular score */}
        <CircularScore score={report.score} strokeColor={config.ringColor} />

        {/* Status badge + recommendation */}
        <div className="flex-1 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${config.badgeBg} ${config.badgeText} border ${config.badgeBorder}`}
          >
            <config.icon className="h-4 w-4" />
            {config.label}
          </span>
          <p className="mt-1.5 text-sm text-muted truncate">{report.recommendation}</p>
        </div>

        {/* Expand chevron */}
        <ChevronDown
          className={`h-5 w-5 text-muted shrink-0 transition-transform duration-200 ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          {/* Individual checks */}
          {Object.entries(report.checks).map(([key, check]) => (
            <div key={key} className="flex items-start gap-3">
              {check.pass ? (
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : (
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-danger/15 text-danger">
                  <X className="h-3.5 w-3.5" />
                </span>
              )}
              <div className="min-w-0">
                <span className="text-sm font-medium text-text">
                  {CHECK_LABELS[key] ?? key}
                </span>
                <p className="text-xs text-muted">{check.detail}</p>
              </div>
            </div>
          ))}

          {/* Warnings */}
          {report.warnings.length > 0 && (
            <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
              <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-warning">
                <AlertCircle className="h-3.5 w-3.5" />
                Warnings
              </h4>
              <ul className="space-y-0.5">
                {report.warnings.map((w, i) => (
                  <li key={i} className="text-xs text-warning/90">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
