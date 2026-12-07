import { ArrowRight } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';

export function Star({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 32 32" width="32" height="32" fill="none">
      <path d="M16 1v30M1 16h30M6 6l20 20M26 6 6 26" stroke="currentColor" />
      <path d="M16 6c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z" fill="currentColor" />
    </svg>
  );
}

export function Action({ children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`btn btn--primary ${className}`} {...props}>
      {children}<ArrowRight size={17} aria-hidden="true" />
    </button>
  );
}

export function Score({ score, target, label, seconds }: { score: number; target: number; label: string; seconds?: number }) {
  return (
    <dl className="score">
      <div><dt>{label}</dt><dd><strong>{score}</strong><span> / {target}</span></dd></div>
      {seconds !== undefined && (
        <div><dt>Время</dt><dd role="timer"><strong>{seconds}</strong><span> с</span></dd></div>
      )}
    </dl>
  );
}
