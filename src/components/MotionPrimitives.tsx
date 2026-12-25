import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

export function FadeIn({
  children,
  className = "",
  delay = 0,
  y = 20,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  target,
  decimals = 0,
  suffix = "",
  prefix = "",
}: {
  target: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1150;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(target * eased);
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {prefix}
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val)}
      {suffix}
    </span>
  );
}

export function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl border ${
          light
            ? "border-[#F5B94C]/55 bg-gradient-to-br from-[#F5B94C]/22 to-[#FF9B54]/10 shadow-[0_0_18px_-4px_rgba(245,185,76,0.45)]"
            : "border-[#F5B94C]/45 bg-[#071B35]"
        }`}
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
          <path d="M18 5L29 28H23.2L18 17.5L12.8 28H7L18 5Z" fill="#F5B94C" />
          <circle cx="18" cy="28" r="2.6" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-[1.16rem] font-semibold tracking-[0.06em] ${
            light ? "text-white" : "text-[#071B35]"
          }`}
        >
          COME ON HOLIDAYS
        </span>
        <span
          className={`mt-1 text-[0.58rem] font-bold uppercase tracking-[0.26em] ${
            light ? "text-[#F5B94C]" : "text-[#B07F20]"
          }`}
        >
          Latur · Curated Travel
        </span>
      </div>
    </div>
  );
}
