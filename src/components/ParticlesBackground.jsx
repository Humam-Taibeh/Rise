import React, { useMemo } from 'react';

const PARTICLE_COUNT = 12;

/**
 * Decorative drifting particles behind the page content.
 * Particles are generated once per mount and animated with CSS only.
 */
const ParticlesBackground = React.memo(function ParticlesBackground({
  intense = false,
}) {
  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, id) => {
        const size = Math.random() * 12 + 4; // 4px to 16px
        const accent = Math.random() > 0.6;
        return {
          id,
          accent,
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          size: `${size}px`,
          opacity:
            size > 10 ? Math.random() * 0.2 + 0.05 : Math.random() * 0.5 + 0.2,
          duration: `${Math.random() * 30 + 20}s`,
          delay: `-${Math.random() * 20}s`,
          blur: Math.random() * 3,
        };
      }),
    []
  );

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none z-0"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />
      {particles.map((p) => (
        <div
          key={p.id}
          className="drift-particle rounded-full"
          style={{
            top: p.top,
            left: p.left,
            width: p.size,
            height: p.size,
            backgroundColor: p.accent ? 'rgb(var(--accent-main))' : '#ffffff',
            opacity: Math.min(p.opacity * (intense ? 2 : 1), 1),
            filter: `blur(${p.blur}px)`,
            animationDuration: p.duration,
            animationDelay: p.delay,
            boxShadow: p.accent
              ? '0 0 10px rgb(var(--accent-main) / 0.4)'
              : 'none',
          }}
        />
      ))}
    </div>
  );
});

export default ParticlesBackground;
