import React, { useEffect, useImperativeHandle, useRef } from 'react';
import type { FloatingPopup } from '../types/game';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  shape: 'circle' | 'rect' | 'star';
}

export interface ParticleHandle {
  burst: (x: number, y: number, colors?: string[], count?: number) => void;
}

interface ParticleLayerProps {
  popups: FloatingPopup[];
  reducedMotion: boolean;
}

export const ParticleLayer = React.forwardRef<ParticleHandle, ParticleLayerProps>(
  ({ popups, reducedMotion }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const rafRef = useRef<number | null>(null);

    useImperativeHandle(ref, () => ({
      burst(x: number, y: number, colors = ['#facc15', '#4ade80', '#38bdf8', '#f472b6'], count = 18) {
        if (reducedMotion) return;
        const shapes: Particle['shape'][] = ['circle', 'rect', 'star'];
        for (let i = 0; i < count; i += 1) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
          const speed = 2.2 + Math.random() * 5.8;
          particlesRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.2,
            size: 4 + Math.random() * 5,
            color: colors[i % colors.length] ?? '#facc15',
            alpha: 1,
            life: 0,
            maxLife: 28 + Math.random() * 20,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.25,
            shape: shapes[i % shapes.length] ?? 'circle',
          });
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);

      const ctx = canvas.getContext('2d');
      const loop = () => {
        if (ctx && canvas) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const list = particlesRef.current;
          for (let i = list.length - 1; i >= 0; i -= 1) {
            const p = list[i]!;
            p.life += 1;
            if (p.life >= p.maxLife) {
              list.splice(i, 1);
              continue;
            }
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.22;
            p.vx *= 0.985;
            p.rotation += p.vRot;
            p.alpha = 1 - p.life / p.maxLife;

            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            if (p.shape === 'circle') {
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
              ctx.fill();
            } else if (p.shape === 'rect') {
              ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.7);
            } else {
              ctx.beginPath();
              for (let s = 0; s < 5; s += 1) {
                const a = (s * Math.PI * 2) / 5 - Math.PI / 2;
                const b = a + Math.PI / 5;
                ctx.lineTo(Math.cos(a) * p.size * 0.7, Math.sin(a) * p.size * 0.7);
                ctx.lineTo(Math.cos(b) * p.size * 0.3, Math.sin(b) * p.size * 0.3);
              }
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }
        }
        rafRef.current = window.requestAnimationFrame(loop);
      };

      rafRef.current = window.requestAnimationFrame(loop);
      return () => {
        window.removeEventListener('resize', resize);
        if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      };
    }, []);

    return (
      <div className="fx-layer" aria-hidden="true">
        <canvas ref={canvasRef} className="fx-canvas" />
        {popups.map((popup) => (
          <div
            key={popup.id}
            className={`floating-popup size-${popup.size ?? 'md'}`}
            style={{
              left: popup.x,
              top: popup.y,
              color: popup.color,
            }}
          >
            {popup.text}
          </div>
        ))}
      </div>
    );
  },
);

ParticleLayer.displayName = 'ParticleLayer';
