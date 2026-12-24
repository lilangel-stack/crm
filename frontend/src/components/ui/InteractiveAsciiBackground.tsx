import { useEffect, useRef } from 'react';

const DORMANT_CHARS = '·.:-+';
const ACTIVE_CHARS = '.:+*#%@0123456789ABCDEF/\\=<>';

interface AsciiCell {
  x: number;
  y: number;
  energy: number;
  char: string;
  seed: number;
}

export interface InteractiveAsciiBackgroundProps {
  contained?: boolean;
  adaptiveTheme?: boolean;
}

export function InteractiveAsciiBackground({
  contained = false,
  adaptiveTheme = false,
}: InteractiveAsciiBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    const cells: AsciiCell[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let isDarkTheme = true;

    const syncTheme = (): void => {
      if (!adaptiveTheme) {
        isDarkTheme = true;
        return;
      }
      const root =
        canvas.closest('[data-landing-theme]') ?? document.querySelector('[data-landing-theme]');
      isDarkTheme = root?.getAttribute('data-landing-theme') === 'dark';
    };

    syncTheme();
    const themeRoot = adaptiveTheme
      ? (canvas.closest('[data-landing-theme]') ?? document.querySelector('[data-landing-theme]'))
      : null;
    const themeObserver =
      themeRoot && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => syncTheme())
        : null;
    if (themeObserver && themeRoot) {
      themeObserver.observe(themeRoot, {
        attributes: true,
        attributeFilter: ['data-landing-theme'],
      });
    }

    const CELL_W = 15;
    const CELL_H = 18;
    const RADIUS = 155;

    const rebuildGrid = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (contained) {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, Math.floor(rect.width));
        height = Math.max(1, Math.floor(rect.height));
      } else {
        width = window.innerWidth;
        height = window.innerHeight;
      }
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cells.length = 0;
      const cols = Math.ceil(width / CELL_W) + 1;
      const rows = Math.ceil(height / CELL_H) + 1;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const seed = Math.abs(Math.sin(r * 12.9898 + c * 78.233) * 43758.5453) % 1;
          const charIndex = Math.floor(seed * DORMANT_CHARS.length);
          cells.push({
            x: c * CELL_W + 7,
            y: r * CELL_H + 9,
            energy: 0,
            char: DORMANT_CHARS[charIndex] ?? '·',
            seed,
          });
        }
      }
    };

    const handleMouseMove = (event: MouseEvent): void => {
      if (contained) {
        const rect = canvas.getBoundingClientRect();
        const relX = event.clientX - rect.left;
        const relY = event.clientY - rect.top;
        const inside =
          relX >= -RADIUS &&
          relX <= rect.width + RADIUS &&
          relY >= -RADIUS &&
          relY <= rect.height + RADIUS;
        pointer.x = relX;
        pointer.y = relY;
        pointer.active = inside;
      } else {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.active = true;
      }
    };

    const handleMouseLeave = (): void => {
      pointer.active = false;
    };

    rebuildGrid();
    const resizeObserver =
      contained && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => rebuildGrid())
        : null;
    if (resizeObserver) {
      resizeObserver.observe(canvas);
    }
    window.addEventListener('resize', rebuildGrid);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    let frameTick = 0;

    const render = (): void => {
      frameTick += 1;
      if (adaptiveTheme && frameTick % 15 === 0) {
        syncTheme();
      }
      ctx.clearRect(0, 0, width, height);

      // Subtle glow under the live cursor
      if (pointer.active && !prefersReducedMotion) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          4,
          pointer.x,
          pointer.y,
          RADIUS * 1.15,
        );
        if (isDarkTheme) {
          glow.addColorStop(0, 'rgba(249, 115, 22, 0.11)');
          glow.addColorStop(0.55, 'rgba(234, 88, 12, 0.04)');
          glow.addColorStop(1, 'rgba(8, 8, 10, 0)');
        } else {
          glow.addColorStop(0, 'rgba(17, 19, 24, 0.06)');
          glow.addColorStop(0.55, 'rgba(17, 19, 24, 0.02)');
          glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const cell of cells) {
        if (pointer.active && !prefersReducedMotion) {
          const dx = cell.x - pointer.x;
          const dy = cell.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          // Organic edge jitter per cell so the spotlight looks textured like the reference video
          const cellRadius = RADIUS * (0.72 + cell.seed * 0.45);
          if (dist < cellRadius) {
            const intensity = Math.pow(1 - dist / cellRadius, 1.35);
            if (intensity > cell.energy) {
              cell.energy = intensity;
            }
          }
        }

        if (cell.energy > 0.015) {
          // Mutate ASCII glyph gently while energized
          if (frameTick % 4 === 0 && cell.energy > 0.25 && Math.random() < cell.energy * 0.45) {
            const nextIdx = Math.floor(Math.random() * ACTIVE_CHARS.length);
            cell.char = ACTIVE_CHARS[nextIdx] ?? '+';
          }

          const e = cell.energy;
          if (isDarkTheme) {
            if (e > 0.65) {
              ctx.fillStyle = `rgba(254, 215, 170, ${(0.45 + e * 0.5).toFixed(3)})`;
            } else if (e > 0.3) {
              ctx.fillStyle = `rgba(251, 146, 60, ${(0.25 + e * 0.65).toFixed(3)})`;
            } else {
              ctx.fillStyle = `rgba(217, 119, 6, ${(0.08 + e * 0.7).toFixed(3)})`;
            }
          } else if (e > 0.65) {
            ctx.fillStyle = `rgba(5, 5, 7, ${(0.58 + e * 0.4).toFixed(3)})`;
          } else if (e > 0.3) {
            ctx.fillStyle = `rgba(17, 19, 24, ${(0.34 + e * 0.45).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(24, 24, 27, ${(0.14 + e * 0.35).toFixed(3)})`;
          }

          ctx.fillText(cell.char, cell.x, cell.y);
          cell.energy *= 0.94;
        } else {
          cell.energy = 0;
          if (cell.seed > 0.38) {
            ctx.fillStyle = isDarkTheme ? 'rgba(255, 255, 255, 0.045)' : 'rgba(17, 19, 24, 0.10)';
            ctx.fillText(
              DORMANT_CHARS[Math.floor(cell.seed * DORMANT_CHARS.length)] ?? '·',
              cell.x,
              cell.y,
            );
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
      window.removeEventListener('resize', rebuildGrid);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [contained, adaptiveTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none inset-0 z-0 h-full w-full ${contained ? 'absolute' : 'fixed'}`}
    />
  );
}
