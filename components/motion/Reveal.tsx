'use client';

import * as React from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';
import { useAbyss } from '@/components/providers/AbyssProvider';
import { cn } from '@/lib/utils';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const noopSubscribe = () => () => {};

/** False on the server and during hydration, true after the client mounts. */
function useHydrated(): boolean {
  return React.useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/**
 * Single source of truth for motion decisions: OS-level prefers-reduced-motion
 * OR the in-app "Reduce motion" accessibility setting.
 *
 * Gated behind `useHydrated` so the first client render matches the server
 * markup (Motion's `useReducedMotion` reads the media query synchronously on
 * the client, which would otherwise cause a hydration attribute mismatch).
 */
export function useAbyssMotionPreference(): boolean {
  const osReduced = useReducedMotion();
  const { settings } = useAbyss();
  const hydrated = useHydrated();
  return hydrated && Boolean(osReduced || settings.reducedMotion);
}

export interface RevealProps
  extends Omit<HTMLMotionProps<'div'>, 'initial' | 'whileInView' | 'viewport' | 'transition' | 'children'> {
  children?: React.ReactNode;
  /** Seconds to wait before this element animates in. */
  delay?: number;
  /** Vertical travel in px. */
  y?: number;
  /** Viewport amount that must be visible before revealing. */
  amount?: number;
  once?: boolean;
}

/**
 * Scroll-triggered entrance. Content is only offset once it enters the viewport,
 * and renders statically when reduced motion is requested.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
  amount = 0.2,
  once = true,
  ...rest
}: RevealProps) {
  const reduced = useAbyssMotionPreference();

  if (reduced) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds between each child reveal. */
  stagger?: number;
  delay?: number;
  amount?: number;
}

/** Parent wrapper that sequences its <StaggerItem> children as they scroll into view. */
export function Stagger({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  amount = 0.15,
}: StaggerProps) {
  const reduced = useAbyssMotionPreference();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount, margin: '0px 0px -6% 0px' }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerItemProps extends Omit<HTMLMotionProps<'div'>, 'variants' | 'children'> {
  children?: React.ReactNode;
  y?: number;
}

export function StaggerItem({ children, className, y = 20, ...rest }: StaggerItemProps) {
  const reduced = useAbyssMotionPreference();

  if (reduced) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_OUT } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Gentle depth parallax for hero artwork. Translates the layer as the page scrolls.
 * Returns children untouched when reduced motion is on.
 */
export function ParallaxLayer({
  children,
  className,
  distance = 48,
}: {
  children: React.ReactNode;
  className?: string;
  distance?: number;
}) {
  const reduced = useAbyssMotionPreference();
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [0, distance]);
  const y = useSpring(rawY, { stiffness: 120, damping: 26, mass: 0.4 });

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Very subtle magnetic pull for primary CTAs (pointer devices only, never under
 * reduced motion). Keeps children's own hover styles intact.
 */
export function Magnetic({
  children,
  className,
  strength = 10,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const reduced = useAbyssMotionPreference();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 22, mass: 0.3 });
  const springY = useSpring(y, { stiffness: 260, damping: 22, mass: 0.3 });

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    x.set(relX * strength * 2);
    y.set(relY * strength);
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={cn('inline-flex', className)}
      style={{ x: springX, y: springY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </motion.div>
  );
}
