import { useEffect, useRef } from "react";

/**
 * 登录页背景粒子层
 * - 常驻缓慢漂移的星座点阵，邻近粒子之间连线
 * - 鼠标进入后：光标附近的粒子被轻微吸引、变亮，并与光标连线
 * - 尊重 prefers-reduced-motion（只画一帧静态点阵，不做指针交互）
 */
const LINK_DIST = 118; // 粒子之间连线的最大距离
const CURSOR_DIST = 190; // 光标影响半径

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 基础漂移速度，用于让被吸引后的粒子缓慢回到原节奏 */
  bvx: number;
  bvy: number;
  r: number;
  a: number;
}

export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let dots: Dot[] = [];
    let frame = 0;
    let running = false;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. 粒子之间的细连线
      for (let i = 0; i < dots.length; i += 1) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j += 1) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 > LINK_DIST * LINK_DIST) continue;
          const alpha = (1 - Math.sqrt(dist2) / LINK_DIST) * 0.17;
          ctx.strokeStyle = `rgba(125, 226, 208, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // 2. 光标光晕 + 光标连线
      if (pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, CURSOR_DIST);
        halo.addColorStop(0, "rgba(45, 212, 191, 0.18)");
        halo.addColorStop(0.45, "rgba(45, 212, 191, 0.07)");
        halo.addColorStop(1, "rgba(45, 212, 191, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, CURSOR_DIST, 0, Math.PI * 2);
        ctx.fill();

        for (const d of dots) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > CURSOR_DIST) continue;
          const alpha = (1 - dist / CURSOR_DIST) * 0.5;
          ctx.strokeStyle = `rgba(153, 246, 228, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(d.x, d.y);
          ctx.stroke();
        }
      }

      // 3. 粒子本体：靠近光标的更大更亮
      for (const d of dots) {
        const dist = pointer.active ? Math.hypot(d.x - pointer.x, d.y - pointer.y) : Infinity;
        const boost = dist < CURSOR_DIST ? 1 - dist / CURSOR_DIST : 0;
        ctx.fillStyle = `rgba(178, 247, 236, ${(d.a + boost * 0.55).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r + boost * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const seed = () => {
      const count = Math.min(120, Math.max(34, Math.round((width * height) / 16000)));
      dots = Array.from({ length: count }, () => {
        const speed = 0.05 + Math.random() * 0.13;
        const angle = Math.random() * Math.PI * 2;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          bvx: Math.cos(angle) * speed,
          bvy: Math.sin(angle) * speed,
          r: 0.8 + Math.random() * 1.5,
          a: 0.22 + Math.random() * 0.4,
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      draw();
    };

    const tick = () => {
      // 光标位置做缓动，避免跟手太硬
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;

      for (const d of dots) {
        if (pointer.active) {
          const dx = pointer.x - d.x;
          const dy = pointer.y - d.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < CURSOR_DIST) {
            const force = (1 - dist / CURSOR_DIST) * 0.03;
            d.vx += (dx / dist) * force;
            d.vy += (dy / dist) * force;
          }
        }
        // 缓慢回到基础漂移速度，粒子不会永久粘在光标上
        d.vx += (d.bvx - d.vx) * 0.015;
        d.vy += (d.bvy - d.vy) * 0.015;
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -24) d.x = width + 24;
        else if (d.x > width + 24) d.x = -24;
        if (d.y < -24) d.y = height + 24;
        else if (d.y > height + 24) d.y = -24;
      }

      draw();
      frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (reduceMotion || running) return;
      running = true;
      frame = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer) return;
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
    };
    const onPointerLeave = () => {
      pointer.active = false;
      pointer.tx = -9999;
      pointer.ty = -9999;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerout", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerout", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="lg-particles" aria-hidden="true" />;
}
