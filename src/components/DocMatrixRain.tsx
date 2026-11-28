import React, { useEffect, useRef } from 'react';

interface DocMatrixRainProps {
  isDragging?: boolean;
  isPaused?: boolean;
}

interface DropColumn {
  x: number;
  y: number;
  speed: number;
  trailLength: number;
  spacing: number;
  types: ('pdf' | 'doc')[];
  scale: number;
}

function createDocIconSprite(type: 'pdf' | 'doc', dpr: number): HTMLCanvasElement {
  const width = 18;
  const height = 22;
  const sprite = document.createElement('canvas');
  sprite.width = width * dpr;
  sprite.height = height * dpr;

  const ctx = sprite.getContext('2d');
  if (!ctx) return sprite;

  ctx.scale(dpr, dpr);

  const isPdf = type === 'pdf';
  const strokeColor = isPdf ? 'rgba(239, 68, 68, 0.9)' : 'rgba(59, 130, 246, 0.9)';
  const fillColor = isPdf ? 'rgba(239, 68, 68, 0.16)' : 'rgba(59, 130, 246, 0.16)';
  const badgeColor = isPdf ? 'rgba(220, 38, 38, 0.95)' : 'rgba(37, 99, 235, 0.95)';

  // Page body with folded top-right corner
  ctx.beginPath();
  ctx.moveTo(3, 1.5);
  ctx.lineTo(11.5, 1.5);
  ctx.lineTo(15.5, 5.5);
  ctx.lineTo(15.5, 19.5);
  ctx.quadraticCurveTo(15.5, 20.5, 14.5, 20.5);
  ctx.lineTo(3, 20.5);
  ctx.quadraticCurveTo(2, 20.5, 2, 19.5);
  ctx.lineTo(2, 2.5);
  ctx.quadraticCurveTo(2, 1.5, 3, 1.5);
  ctx.closePath();

  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = strokeColor;
  ctx.stroke();

  // Folded dog-ear corner
  ctx.beginPath();
  ctx.moveTo(11.5, 1.5);
  ctx.lineTo(11.5, 5.5);
  ctx.lineTo(15.5, 5.5);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Mini badge bar inside icon
  ctx.fillStyle = badgeColor;
  ctx.fillRect(3.6, 8.2, 10.3, 5.4);

  // Tiny crisp text "PDF" or "DOC"
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 4.4px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isPdf ? 'PDF' : 'DOC', 8.75, 11.1);

  // Subtle document text lines underneath
  ctx.fillStyle = strokeColor;
  ctx.fillRect(4, 15.5, 9.5, 1);
  ctx.fillRect(4, 17.5, 6.5, 1);

  return sprite;
}

export const DocMatrixRain: React.FC<DocMatrixRainProps> = ({
  isDragging = false,
  isPaused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef(isDragging);
  const pausedRef = useRef(isPaused);

  useEffect(() => {
    draggingRef.current = isDragging;
  }, [isDragging]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pdfSprite = createDocIconSprite('pdf', dpr);
    const docSprite = createDocIconSprite('doc', dpr);

    let width = 0;
    let height = 0;
    let columns: DropColumn[] = [];

    const buildColumns = (w: number, h: number) => {
      const colSpacing = 36;
      const count = Math.max(6, Math.floor(w / colSpacing));
      const newCols: DropColumn[] = [];

      for (let i = 0; i < count; i++) {
        const trailLength = 4 + Math.floor(Math.random() * 4);
        const types: ('pdf' | 'doc')[] = [];
        for (let t = 0; t < trailLength; t++) {
          types.push(Math.random() > 0.45 ? 'pdf' : 'doc');
        }

        newCols.push({
          x: i * colSpacing + (colSpacing - 18) / 2 + (Math.random() * 8 - 4),
          y: Math.random() * (h + 160) - 120,
          speed: 34 + Math.random() * 42, // px/sec
          trailLength,
          spacing: 25 + Math.random() * 6,
          types,
          scale: 0.85 + Math.random() * 0.25,
        });
      }
      columns = newCols;
    };

    const updateSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildColumns(width, height);
    };

    updateSize();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (!pausedRef.current) {
        const speedMultiplier = draggingRef.current ? 2.1 : 1;
        const baseLeadAlpha = draggingRef.current ? 0.56 : 0.36;

        for (const col of columns) {
          if (!prefersReducedMotion) {
            col.y += col.speed * speedMultiplier * dt;
            const totalStreamHeight = col.trailLength * col.spacing;
            if (col.y - totalStreamHeight > height + 20) {
              col.y = -24 - Math.random() * 80;
              col.speed = 34 + Math.random() * 42;
              col.types = col.types.map(() => (Math.random() > 0.45 ? 'pdf' : 'doc'));
            }
          }

          for (let i = 0; i < col.trailLength; i++) {
            const iconY = col.y - i * col.spacing;
            if (iconY < -28 || iconY > height + 28) continue;

            // Matrix head-to-tail opacity falloff
            const falloff = Math.pow(1 - i / col.trailLength, 1.45);
            const alpha = i === 0 ? baseLeadAlpha : baseLeadAlpha * 0.72 * falloff;

            if (alpha <= 0.02) continue;

            const sprite = col.types[i] === 'pdf' ? pdfSprite : docSprite;
            const drawW = 18 * col.scale;
            const drawH = 22 * col.scale;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.drawImage(sprite, col.x, iconY, drawW, drawH);
            ctx.restore();
          }
        }
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(renderFrame);
      }
    };

    animationId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl z-0"
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
      />
      {/* Subtle center vignette so dropzone text and button stay ultra-legible */}
      <div className="absolute inset-0 bg-radial from-white/75 via-white/30 to-transparent dark:from-slate-900/75 dark:via-slate-900/30 dark:to-transparent" />
    </div>
  );
};
