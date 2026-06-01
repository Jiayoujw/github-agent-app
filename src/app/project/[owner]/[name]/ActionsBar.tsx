'use client';

import { useState } from 'react';
import { Star, Copy, Check, ExternalLink } from 'lucide-react';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ActionsBarProps {
  htmlUrl: string;
  cloneUrl: string;
  stargazersCount: number;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ActionsBar({ htmlUrl, cloneUrl, stargazersCount }: ActionsBarProps) {
  const [copied, setCopied] = useState(false);
  const [starred, setStarred] = useState(false);

  async function handleCopy() {
    const cloneCommand = `git clone ${cloneUrl}.git`;
    try {
      await navigator.clipboard.writeText(cloneCommand);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = cloneCommand;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function formatStarCount(n: number): string {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(n);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Star on GitHub */}
      <button
        onClick={() => setStarred(!starred)}
        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer ${
          starred
            ? 'bg-warning/15 text-warning border border-warning/30'
            : 'bg-primary text-white hover:bg-primary/90'
        }`}
      >
        <Star className="h-4 w-4" fill={starred ? 'currentColor' : 'none'} />
        {starred ? 'Starred' : 'Star'} ({formatStarCount(stargazersCount)})
      </button>

      {/* View on GitHub */}
      <a
        href={htmlUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text hover:bg-accent transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer"
      >
        <ExternalLink className="h-4 w-4" />
        View on GitHub
      </a>

      {/* Copy clone command */}
      <button
        onClick={handleCopy}
        className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text hover:bg-accent transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-success" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy Clone Command
          </>
        )}
      </button>
    </div>
  );
}
