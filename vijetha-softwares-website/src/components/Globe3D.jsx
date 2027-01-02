import React, { useEffect, useRef } from 'react';

export default function Globe3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = (canvas.width = 440);
    let height = (canvas.height = 440);

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const size = Math.min(parent.clientWidth, 460);
      width = canvas.width = size;
      height = canvas.height = size;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // Generate 3D points on a sphere (Fibonacci sphere)
    const numPoints = 64;
    const points = [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < numPoints; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / numPoints);
      points.push({
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
        isGold: i % 7 === 0,
      });
    }

    let angleY = 0;
    let angleX = 0.25;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      targetMouseX = ((e.clientX - rect.left) / width - 0.5) * 0.6;
      targetMouseY = ((e.clientY - rect.top) / height - 0.5) * 0.6;
    };
    canvas.addEventListener('mousemove', onMouseMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      angleY += 0.0045 + targetMouseX * 0.015;
      angleX += (0.25 + targetMouseY * 0.4 - angleX) * 0.05;

      const radius = width * 0.36;
      const cx = width / 2;
      const cy = height / 2;

      // Subtle outer glow
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.25);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      grad.addColorStop(0.6, 'rgba(197, 155, 39, 0.05)');
      grad.addColorStop(1, 'rgba(6, 16, 31, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const projected = points.map((p) => {
        // Rotate Y
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        // Rotate X
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        const scale = 320 / (320 - z2 * radius * 0.55);
        return {
          px: cx + x1 * radius * scale,
          py: cy + y2 * radius * scale,
          z: z2,
          scale,
          isGold: p.isGold,
        };
      });

      // Draw 3D connections
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].px - projected[j].px;
          const dy = projected[i].py - projected[j].py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < radius * 0.52) {
            const avgZ = (projected[i].z + projected[j].z) / 2;
            const alpha = Math.max(0.04, (avgZ + 1) * 0.16);
            ctx.strokeStyle =
              projected[i].isGold || projected[j].isGold
                ? `rgba(223, 183, 71, ${alpha})`
                : `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(projected[i].px, projected[i].py);
            ctx.lineTo(projected[j].px, projected[j].py);
            ctx.stroke();
          }
        }
      }

      // Draw 3D nodes sorted by depth
      projected
        .slice()
        .sort((a, b) => a.z - b.z)
        .forEach((p) => {
          const alpha = Math.max(0.2, (p.z + 1.2) / 2.2);
          const r = (p.isGold ? 3.8 : 2.5) * p.scale;
          ctx.beginPath();
          ctx.arc(p.px, p.py, r, 0, Math.PI * 2);
          ctx.fillStyle = p.isGold
            ? `rgba(223, 183, 71, ${alpha})`
            : `rgba(56, 189, 248, ${alpha})`;
          ctx.fill();
        });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          maxWidth: '440px',
          height: 'auto',
          cursor: 'grab',
        }}
      />
    </div>
  );
}
