import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AssistantGlyph({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D4AFF] via-[#8B5CF6] to-[#50C6E8] text-white shadow-[0_0_22px_-8px_rgba(109,74,255,0.95)]',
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
      <div className="rounded-[20px] rounded-bl-md border border-white/10 bg-[#101329]/80 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2.5 text-xs text-[#B9BBD4]">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#7FD8F0]" />
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
            <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
          </span>
          <span>Abyss AI is thinking through the astronomy...</span>
        </div>
      </div>
    </div>
  );
}
