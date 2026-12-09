import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Hand, RotateCcw, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CoinFace } from './AnimatedCoin';

const BRUSH = 44;
const REVEAL_AT = 0.45;

function paintFoil(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.globalCompositeOperation = 'source-over';
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#8e959f');
  g.addColorStop(0.25, '#d5dae0');
  g.addColorStop(0.45, '#f4f6f8');
  g.addColorStop(0.62, '#b5bbc4');
  g.addColorStop(0.85, '#7d848e');
  g.addColorStop(1, '#c9ced6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Foil grain
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < (w * h) / 90; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#5d636d';
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2);
  }
  // Diagonal pattern
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  for (let x = -h; x < w; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + h, h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(40,44,52,0.72)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.max(14, w * 0.05)}px Manrope, sans-serif`;
  ctx.fillText('SCRATCH HERE', w / 2, h / 2 - 8);
  ctx.font = `600 ${Math.max(10, w * 0.03)}px Manrope, sans-serif`;
  ctx.fillStyle = 'rgba(40,44,52,0.55)';
  ctx.fillText('Reveal your prize', w / 2, h / 2 + 18);
}

/**
 * Interactive demo of the Lucky Scratch mechanic. Purely illustrative — the real
 * cards are issued per tournament ticket inside the app.
 */
export function ScratchDemoCard({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [started, setStarted] = useState(false);

  const setup = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = wrap.getBoundingClientRect();
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintFoil(ctx, width, height);
  }, []);

  useEffect(() => {
    setup();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    let prevW = wrap.clientWidth;
    const ro = new ResizeObserver(() => {
      // Only repaint on width changes (mobile URL bar resizes height constantly)
      if (wrap.clientWidth !== prevW && !revealed) {
        prevW = wrap.clientWidth;
        setup();
      }
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [setup, revealed]);

  const progress = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return 0;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let total = 0;
    const step = 4 * 24; // sample every 24th pixel
    for (let i = 3; i < data.length; i += step) {
      total++;
      if (data[i] === 0) clear++;
    }
    return total ? clear / total : 0;
  };

  const scratchTo = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = BRUSH;
    ctx.beginPath();
    const from = last.current ?? { x: x - 0.1, y };
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    last.current = { x, y };
    if (++moves.current % 12 === 0 && progress() >= REVEAL_AT) setRevealed(true);
  };

  const reset = () => {
    setRevealed(false);
    setStarted(false);
    moves.current = 0;
    last.current = null;
    requestAnimationFrame(setup);
  };

  return (
    <div className={cn('relative', className)}>
      <div
        ref={wrapRef}
        className="relative aspect-[1.6/1] w-full overflow-hidden rounded-2xl border border-white/15 bg-vault shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"
      >
        {/* Prize underneath */}
        <div className="absolute inset-0 flex items-center justify-center gap-4 bg-[radial-gradient(circle_at_30%_30%,rgba(246,220,143,0.25),transparent_60%)] px-6">
          <CoinFace metal="gold" className="h-[58%] w-auto shrink-0 drop-shadow-xl" />
          <div className="text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60">Sample prize</p>
            <p className="font-display text-2xl font-semibold leading-tight text-gold-bright sm:text-3xl">0.50 g Gold</p>
            <p className="mt-1 text-xs text-white/55">Credited to your gold wallet</p>
          </div>
        </div>

        <motion.canvas
          ref={canvasRef}
          aria-label="Scratch card demo. Drag to scratch."
          className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
          animate={{ opacity: revealed ? 0 : 1 }}
          transition={{ duration: 0.5 }}
          style={{ pointerEvents: revealed ? 'none' : 'auto' }}
          onPointerDown={(e) => {
            drawing.current = true;
            setStarted(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchTo(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => drawing.current && scratchTo(e.clientX, e.clientY)}
          onPointerUp={() => {
            drawing.current = false;
            last.current = null;
            if (progress() >= REVEAL_AT) setRevealed(true);
          }}
          onPointerCancel={() => {
            drawing.current = false;
            last.current = null;
          }}
        />

        <AnimatePresence>
          {!started && !revealed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur"
            >
              <motion.span animate={{ x: [-4, 6, -4] }} transition={{ duration: 1.6, repeat: Infinity }}>
                <Hand className="h-3.5 w-3.5" />
              </motion.span>
              Drag to scratch
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> Demo card — try the real thing in a tournament
        </span>
        {revealed ? (
          <button type="button" onClick={reset} className="inline-flex items-center gap-1 rounded-full p-0 font-semibold text-primary hover:underline">
            <RotateCcw className="h-3.5 w-3.5" /> Again
          </button>
        ) : (
          <button type="button" onClick={() => setRevealed(true)} className="rounded-full p-0 font-semibold text-primary hover:underline">
            Reveal
          </button>
        )}
      </div>
    </div>
  );
}
