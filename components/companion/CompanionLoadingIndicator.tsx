import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AssistantGlyph({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#62C7D6]/35 bg-[#62C7D6]/10 text-[#8AD6E2]',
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
      <div className="rounded-[2px] border border-[#F1E9D8]/12 border-l-2 border-l-[#62C7D6]/60 bg-[#0D1318] px-4 py-3">
        <div className="flex items-center gap-2.5 text-xs text-[#C9C6B8]">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#8AD6E2]" />
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#E3A64B]" />
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#62C7D6]" />
          </span>
          <span>Abyss AI is thinking through the astronomy...</span>
        </div>
      </div>
    </div>
  );
}
