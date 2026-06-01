'use client';

import { useEffect } from 'react';
import { ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';
import Link from 'next/link';

// ---------------------------------------------------------------------------
// Error boundary for project/[owner]/[name] route
// Next.js 16: uses unstable_retry instead of reset
// ---------------------------------------------------------------------------

interface ErrorPageProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

export default function ProjectDetailError({ error, unstable_retry }: ErrorPageProps) {
  useEffect(() => {
    console.error('Project detail unhandled error:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      {/* Error icon */}
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-card border border-border">
        <AlertCircle className="h-10 w-10 text-warning" />
      </div>

      {/* Message */}
      <h1 className="text-2xl font-bold text-text mb-2">Something Went Wrong</h1>
      <p className="text-muted max-w-md mb-2">
        An unexpected error occurred while loading this project. Please try again.
      </p>
      {error.digest && (
        <p className="text-xs text-muted/60 font-mono mb-6">
          Error ID: {error.digest}
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={unstable_retry}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary/90 transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-text hover:bg-accent transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>

      {/* Debug info — development only */}
      {process.env.NODE_ENV === 'development' && (
        <details className="mt-8 max-w-lg w-full text-left">
          <summary className="text-sm text-muted cursor-pointer hover:text-text transition-colors duration-200">
            Error Details
          </summary>
          <pre className="mt-2 p-4 bg-card border border-border rounded-lg text-xs text-muted overflow-auto max-h-48 font-mono">
            {error.message}
            {'\n\n'}
            {error.stack}
          </pre>
        </details>
      )}
    </div>
  );
}
