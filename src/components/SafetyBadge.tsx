'use client';

import { useState } from 'react';
import type { SafetyReport } from '@/types';

interface SafetyBadgeProps {
  report: SafetyReport;
}

const SAFETY_CONFIG = {
  safe: {
    label: '安全',
    emoji: '',
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-700',
    badge: 'bg-green-100 text-green-700',
    ring: 'stroke-green-500',
    ringBg: 'stroke-gray-200',
  },
  warning: {
    label: '需注意',
    emoji: '',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-700',
    badge: 'bg-yellow-100 text-yellow-700',
    ring: 'stroke-yellow-500',
    ringBg: 'stroke-gray-200',
  },
  danger: {
    label: '有风险',
    emoji: '',
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    badge: 'bg-red-100 text-red-700',
    ring: 'stroke-red-500',
    ringBg: 'stroke-gray-200',
  },
} as const;

function CircularProgress({ score, color }: { score: number; color: string }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="6"
          className="stroke-gray-200"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <span className="absolute text-lg font-bold text-gray-800">{score}</span>
    </div>
  );
}

const CHECK_LABELS: Record<string, string> = {
  license: '许可证',
  active: '活跃维护',
  archived: '归档状态',
  security: '安全漏洞',
  community: '社区健康',
};

export default function SafetyBadge({ report }: SafetyBadgeProps) {
  const [expanded, setExpanded] = useState(false);
  const config = SAFETY_CONFIG[report.overall];

  return (
    <div className={`rounded-2xl border ${config.border} ${config.bg} p-5 shadow-sm`}>
      {/* 顶部概览 */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-4 text-left"
      >
        {/* 圆形进度 */}
        <CircularProgress score={report.score} color={config.ring} />

        {/* 状态文字 */}
        <div className="flex-1">
          <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${config.badge}`}>
            {config.emoji} {config.label}
          </span>
          <p className="mt-1 text-sm text-gray-600">{report.recommendation}</p>
        </div>

        {/* 展开箭头 */}
        <svg
          className={`h-5 w-5 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* 展开详情 */}
      {expanded && (
        <div className="mt-4 space-y-3 border-t border-gray-200/50 pt-4">
          {/* 各项检查 */}
          {Object.entries(report.checks).map(([key, check]) => (
            <div key={key} className="flex items-start gap-3">
              {check.pass ? (
                <svg className="mt-0.5 h-5 w-5 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="mt-0.5 h-5 w-5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              <div>
                <span className="text-sm font-medium text-gray-800">
                  {CHECK_LABELS[key] ?? key}
                </span>
                <p className="text-xs text-gray-500">{check.detail}</p>
              </div>
            </div>
          ))}

          {/* 警告信息 */}
          {report.warnings.length > 0 && (
            <div className="mt-3 rounded-xl border border-yellow-200 bg-yellow-50 p-3">
              <h4 className="mb-1 text-xs font-semibold text-yellow-700">注意事项</h4>
              <ul className="space-y-0.5">
                {report.warnings.map((w, i) => (
                  <li key={i} className="text-xs text-yellow-800">{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
