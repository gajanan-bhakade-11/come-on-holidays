import React, { useRef, useState } from "react";

interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glareColor?: string;
  elevation?: number;
}

export function TiltCard3D({
  children,
  className = "",
  maxTilt = 8,
  glareColor = "rgba(245, 185, 76, 0.22)",
  elevation = 6,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [glare, setGlare] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;

    setStyle({
      transform: `perspective(1050px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-${elevation}px)`,
      transition: "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)",
    });
    setGlare({ x: px * 100, y: py * 100, active: true });
  };

  const handleLeave = () => {
    setStyle({
      transform: "perspective(1050px) rotateX(0deg) rotateY(0deg) translateY(0px)",
      transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
    });
    setGlare((g) => ({ ...g, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ ...style, transformStyle: "preserve-3d", willChange: "transform" }}
      className={`relative ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: glare.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${glare.x}% ${glare.y}%, ${glareColor}, transparent 68%)`,
        }}
      />
    </div>
  );
}
