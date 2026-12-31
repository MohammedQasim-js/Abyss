import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AssistantGlyph({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-gradient-to-br from-[#e3a64b] via-[#e3a64b] to-[#62c7d6] text-white shadow-[0_0_22px_-8px_rgba(227,_166,_75,0.95)]',
        className
      )}
      aria-hidden="true"
    >
      <Sparkles className="h-3.5 w-3.5" />
    </span>
  );
}

export function CompanionLoadingIndicator() {
  return (
    <div
      role="status"
      data-testid="abyss-ai-loading"
      className="abyss-message-enter flex items-start gap-2.5"
    >
      <AssistantGlyph />
      <div className="rounded-[4px] rounded-bl-md border border-white/10 bg-[#11171e]/80 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2.5 text-xs text-[#b8b4a6]">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#8ad6e2]" />
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#e3a64b]" />
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#62c7d6]" />
          </span>
          <span>Abyss AI is thinking through the astronomy...</span>
        </div>
      </div>
    </div>
  );
}
