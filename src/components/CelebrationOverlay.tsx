import { useEffect } from 'react';
import { CheckCircle2, Sparkles, XCircle, Trophy, X } from 'lucide-react';

export type CelebrationKind = 'made' | 'double165' | 'failed' | 'trick-sweep';

export interface CelebrationEvent {
  id: number;
  kind: CelebrationKind;
  title: string;
  subtitle: string;
}

interface CelebrationOverlayProps {
  event: CelebrationEvent | null;
  onDismiss: () => void;
}

const PARTICLES = [
  { sym: '♠', tx: '-140px', ty: '-110px', rot: '-45deg', delay: '0ms', color: '#745bff' },
  { sym: '♥', tx: '-95px', ty: '-150px', rot: '30deg', delay: '40ms', color: '#e1483d' },
  { sym: '♦', tx: '-40px', ty: '-130px', rot: '-25deg', delay: '70ms', color: '#ffb648' },
  { sym: '♣', tx: '30px', ty: '-155px', rot: '40deg', delay: '20ms', color: '#189b6b' },
  { sym: '♠', tx: '90px', ty: '-125px', rot: '-50deg', delay: '50ms', color: '#5b3fd6' },
  { sym: '♥', tx: '145px', ty: '-100px', rot: '60deg', delay: '80ms', color: '#e1483d' },
  { sym: '★', tx: '-115px', ty: '-60px', rot: '90deg', delay: '60ms', color: '#ffb648' },
  { sym: '★', tx: '115px', ty: '-65px', rot: '-80deg', delay: '35ms', color: '#ffb648' },
  { sym: '♦', tx: '-15px', ty: '-175px', rot: '55deg', delay: '90ms', color: '#bbabff' },
  { sym: '♣', tx: '60px', ty: '-165px', rot: '-35deg', delay: '10ms', color: '#34d399' },
];

export function CelebrationOverlay({ event, onDismiss }: CelebrationOverlayProps) {
  useEffect(() => {
    if (!event) return;
    const ms = event.kind === 'double165' ? 4200 : 3000;
    const timer = window.setTimeout(onDismiss, ms);
    return () => window.clearTimeout(timer);
  }, [event, onDismiss]);

  if (!event) return null;

  const isCelebratory = event.kind === 'made' || event.kind === 'double165' || event.kind === 'trick-sweep';

  const cardTheme =
    event.kind === 'double165'
      ? 'bg-[#1b2a4e] text-white ring-2 ring-[#ffb648] dark:bg-[#231d47]'
      : event.kind === 'made' || event.kind === 'trick-sweep'
        ? 'bg-[#189b6b] text-white dark:bg-[#105c40]'
        : 'bg-[#c4323a] text-white dark:bg-[#6e1c24]';

  const Icon =
    event.kind === 'double165'
      ? Trophy
      : event.kind === 'trick-sweep'
        ? Sparkles
        : event.kind === 'made'
          ? CheckCircle2
          : XCircle;

  return (
    <>
      {/* Non-blocking particle burst centered near top */}
      {isCelebratory && (
        <div
          key={`burst-${event.id}`}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-24 z-[60] flex justify-center overflow-visible"
        >
          <div className="relative h-0 w-0">
            {PARTICLES.map((p, i) => (
              <span
                key={i}
                className="animate-suit-burst absolute top-0 left-0 text-xl font-extrabold select-none"
                style={
                  {
                    color: event.kind === 'double165' && i % 2 === 0 ? '#ffb648' : p.color,
                    animationDelay: p.delay,
                    '--tx': p.tx,
                    '--ty': p.ty,
                    '--rot': p.rot,
                  } as React.CSSProperties
                }
              >
                {p.sym}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Floating Celebration Toast */}
      <div
        role="status"
        aria-live="polite"
        key={`toast-${event.id}`}
        className="fixed inset-x-0 top-4 z-[61] flex justify-center px-4 pointer-events-none"
      >
        <div
          className={`animate-celebration-toast pointer-events-auto flex w-full max-w-[440px] items-center justify-between gap-3 rounded-[22px] px-4 py-3.5 shadow-[0_14px_38px_rgba(27,42,78,0.25)] ${cardTheme}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] bg-white/18">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold">{event.title}</div>
              <div className="truncate text-xs opacity-90">{event.subtitle}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="بستن اعلان"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 transition-colors hover:bg-white/25"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
