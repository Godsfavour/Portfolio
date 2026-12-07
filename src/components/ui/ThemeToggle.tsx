import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={cn(
        'inline-flex items-center justify-center gap-2 border border-line-strong bg-surface/80 text-xs font-medium text-ink whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#FFA619]/70 hover:text-accent',
        compact ? 'h-10 w-10' : 'h-10 px-3.5',
        className
      )}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#FFA619]" aria-hidden="true" />
          {!compact ? <span>Light</span> : null}
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#07294D]" aria-hidden="true" />
          {!compact ? <span>Dark</span> : null}
        </>
      )}
    </button>
  );
}
