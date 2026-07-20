/**
 * Decorative pastel doodles — pure inline SVG, aria-hidden, pointer-events off.
 * They float gently; the animation is disabled under prefers-reduced-motion.
 */

function Flower({ petal, center }: { petal: string; center: string }) {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="24"
          cy="12"
          rx="7"
          ry="11"
          fill={petal}
          transform={`rotate(${deg} 24 24)`}
        />
      ))}
      <circle cx="24" cy="24" r="6.5" fill={center} />
    </svg>
  );
}

function Sparkle({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40">
      <path
        d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2 Z"
        fill={color}
      />
    </svg>
  );
}

function Star({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 36 36" width="36" height="36">
      <path
        d="M18 2 L22.2 13.1 L34 13.8 L24.8 21.2 L27.9 32.6 L18 26.2 L8.1 32.6 L11.2 21.2 L2 13.8 L13.8 13.1 Z"
        fill={color}
      />
    </svg>
  );
}

const DOODLES: { el: JSX.Element; style: React.CSSProperties }[] = [
  {
    el: <Flower petal="#f9c6d8" center="#f6a821" />,
    style: { top: "5%", right: "2.5%", width: 56, animationDelay: "0s" },
  },
  {
    el: <Sparkle color="#c4b5f4" />,
    style: { top: "22%", left: "2%", width: 42, animationDelay: "-2s" },
  },
  {
    el: <Star color="#f8d478" />,
    style: { top: "40%", right: "2.5%", width: 34, animationDelay: "-4s" },
  },
  {
    el: <Flower petal="#c9e7d2" center="#f2a5c0" />,
    style: { top: "56%", left: "1.5%", width: 48, animationDelay: "-1s" },
  },
  {
    el: <Sparkle color="#f9c6d8" />,
    style: { top: "72%", right: "3%", width: 30, animationDelay: "-3s" },
  },
  {
    el: <Star color="#b9dcf2" />,
    style: { top: "86%", left: "2.5%", width: 38, animationDelay: "-5s" },
  },
  {
    el: <Sparkle color="#f8d478" />,
    style: { bottom: "3%", right: "8%", width: 26, animationDelay: "-2.5s" },
  },
];

export function Doodles() {
  return (
    <div className="doodles" aria-hidden="true">
      {DOODLES.map((d, i) => (
        <span key={i} className="doodle" style={d.style}>
          {d.el}
        </span>
      ))}
    </div>
  );
}
