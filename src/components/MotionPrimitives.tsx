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

/**
 * Official Comeon Holidays Brand Logo
 * Strictly preserves official logo colors (#02a8fc sky blue wordmark, #fc0202 swoosh,
 * #000000 airplane & compass) and aspect ratio. On dark surfaces it sits inside a clean
 * pure-white badge so logo colors are never modified or distorted.
 */
export function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-2 select-none ${
        light ? "rounded-xl bg-white px-2.5 py-1.5 shadow-[0_6px_18px_-8px_rgba(0,0,0,0.4)]" : ""
      }`}
    >
      <svg
        viewBox="0 0 184 58"
        className="h-8 w-auto sm:h-9"
        role="img"
        aria-label="Comeon Holidays – Latur"
      >
        {/* Red curved dynamic swoosh + sky-blue secondary wave */}
        <path
          d="M34 10 C18 14 7 26 10 39 C13 50 28 53 45 45 C30 48 18 45 15 36 C12 27 19 16 34 10 Z"
          fill="#fc0202"
        />
        <path
          d="M35 16 C22 20 15 30 19 39 C23 46 34 48 48 41 C37 44 27 42 23 36 C19 29 24 21 35 16 Z"
          fill="#02a8fc"
        />
        {/* Crisp black airplane flying upward-right along the arc */}
        <g transform="translate(26,5) rotate(-26)">
          <path
            d="M0 4.2 L5.5 3.4 L8.5 0 L10 0 L8 3.2 L12.5 2.8 L14 1.2 L15 1.2 L14.2 3.8 L15 6.4 L14 6.4 L12.5 4.8 L8 4.4 L10 7.6 L8.5 7.6 L5.5 4.2 Z"
            fill="#000000"
          />
        </g>

        {/* Bold rounded lowercase "come" in official #02a8fc */}
        <text
          x="120"
          y="39"
          textAnchor="end"
          fill="#02a8fc"
          fontFamily="'Questrial', Arial, sans-serif"
          fontSize="30"
          stroke="#02a8fc"
          strokeWidth="1.2"
          letterSpacing="-0.8"
        >
          come
        </text>

        {/* Compass icon replacing the 'o' in "on" */}
        <g transform="translate(137, 29)">
          <circle cx="0" cy="0" r="13.5" fill="#FFFFFF" stroke="#000000" strokeWidth="2.3" />
          <circle cx="0" cy="0" r="10.4" fill="none" stroke="#000000" strokeWidth="0.65" />
          <text x="0" y="-5.9" textAnchor="middle" fontSize="4.4" fontWeight="700" fill="#000000" fontFamily="sans-serif">N</text>
          <text x="0" y="9.1" textAnchor="middle" fontSize="4.4" fontWeight="700" fill="#000000" fontFamily="sans-serif">S</text>
          <text x="7.3" y="1.5" textAnchor="middle" fontSize="4.4" fontWeight="700" fill="#000000" fontFamily="sans-serif">E</text>
          <text x="-7.3" y="1.5" textAnchor="middle" fontSize="4.4" fontWeight="700" fill="#000000" fontFamily="sans-serif">W</text>
          <g transform="rotate(28)">
            <path d="M0 -7 L2 0 L0 1.1 L-2 0 Z" fill="#fc0202" />
            <path d="M0 7 L2 0 L0 -1.1 L-2 0 Z" fill="#000000" />
          </g>
          <circle cx="0" cy="0" r="1.3" fill="#0A2E6D" />
        </g>

        {/* Bold 'n' in official #02a8fc */}
        <text
          x="154"
          y="39"
          fill="#02a8fc"
          fontFamily="'Questrial', Arial, sans-serif"
          fontSize="30"
          stroke="#02a8fc"
          strokeWidth="1.2"
        >
          n
        </text>

        {/* Compact official descriptor */}
        <text
          x="45"
          y="53"
          fill="#0A2E6D"
          fontFamily="'Questrial', sans-serif"
          fontSize="8.2"
          letterSpacing="3.2"
        >
          HOLIDAYS · LATUR
        </text>
      </svg>
    </div>
  );
}
