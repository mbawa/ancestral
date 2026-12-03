import { memo, type CSSProperties } from "react";

// Static artwork: never re-renders. All colours are CSS variables written by the engine
// (--ss-<role>), shadows are the same shapes skewed by one engine-driven matrix.
// viewBox is 100 wide × `height` tall (height = 100 × VIEW.aspect). `horizonY` (units) comes
// from the engine's projection, so the art and the sun always agree on where the horizon is.

const W = 100;

// Deterministic PRNG so server and client render identical artwork.
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ridge(h: number, baseY: number, amp: number, waves: [number, number, number][], step = 2): string {
  let d = `M0,${h} L0,${baseY}`;
  for (let x = 0; x <= W + 0.001; x += step) {
    let v = 0;
    for (const [f, ph, w] of waves) v += w * Math.sin(x * f + ph);
    d += ` L${x},${(baseY - amp * (0.5 + 0.5 * v)).toFixed(2)}`;
  }
  return d + ` L${W},${h} Z`;
}

const fill = (role: string): CSSProperties => ({ fill: `var(--ss-${role})` });

interface Plant {
  kind: "tuft" | "flowerA" | "flowerB";
  x: number;
  y: number;
  s: number;
}

function makePlants(horizonY: number, h: number): Plant[] {
  const r = rng(7);
  const plants: Plant[] = [];
  const span = h - horizonY;
  const make = (kind: Plant["kind"], count: number) => {
    for (let i = 0; i < count; i++) {
      const y = horizonY + 3 + r() * (span - 4);
      const s = 0.45 + ((y - horizonY) / span) * 1.25;
      plants.push({ kind, x: 2 + r() * 96, y, s });
    }
  };
  make("tuft", 40);
  make("flowerA", 12);
  make("flowerB", 12);
  return plants.sort((a, b) => a.y - b.y);
}

const TREES = [
  { x: 15, dy: 5.5, s: 1 },
  { x: 84, dy: 4.5, s: 0.8 },
];

function Tuft() {
  return (
    <g id="ss-tuft">
      <path d="M-1.4,0 Q-1.8,-3 -3,-5.6 Q-1,-3.4 -0.2,0Z" style={fill("leafDark")} />
      <path d="M-0.4,0 Q-0.6,-4 -0.2,-7 Q0.7,-4 0.5,0Z" style={fill("leaf")} />
      <path d="M0.3,0 Q1,-3.6 2.8,-6 Q1.7,-3 1.3,0Z" style={fill("leafDark")} />
      <path d="M0.9,0 Q2,-2.4 3.6,-3.6 Q2.4,-1.8 2,0Z" style={fill("leaf")} />
    </g>
  );
}

function Flower({ id, role }: { id: string; role: string }) {
  const petals = [0, 72, 144, 216, 288].map((a) => {
    const rad = (a * Math.PI) / 180;
    return <circle key={a} cx={Math.cos(rad) * 1.05} cy={-6.8 + Math.sin(rad) * 1.05} r="0.85" style={fill(role)} />;
  });
  return (
    <g id={id}>
      <path d="M0,0 Q0.5,-3.2 0,-6.6" fill="none" strokeWidth="0.5" style={{ stroke: "var(--ss-leaf)" }} />
      <path d="M0,-2.4 Q1.8,-3.6 2.6,-2.6 Q1.2,-2 0,-2.4Z" style={fill("leaf")} />
      {petals}
      <circle cx="0" cy="-6.8" r="0.6" style={fill("flowerCenter")} />
    </g>
  );
}

function Tree() {
  return (
    <g id="ss-tree">
      <rect x="-0.9" y="-7" width="1.8" height="7" style={fill("trunk")} />
      <ellipse cx="0" cy="-11" rx="5" ry="4.4" style={fill("canopy")} />
      <ellipse cx="-3.2" cy="-8.6" rx="3.4" ry="3" style={fill("canopy")} />
      <ellipse cx="3.2" cy="-8.8" rx="3.4" ry="3" style={fill("canopy")} />
    </g>
  );
}

const SHADOW_STYLE = {
  opacity: "var(--ss-shadow-opacity)",
  "--ss-leaf": "var(--ss-shadow-color)",
  "--ss-leafDark": "var(--ss-shadow-color)",
  "--ss-flowerA": "var(--ss-shadow-color)",
  "--ss-flowerB": "var(--ss-shadow-color)",
  "--ss-flowerCenter": "var(--ss-shadow-color)",
  "--ss-trunk": "var(--ss-shadow-color)",
  "--ss-canopy": "var(--ss-shadow-color)",
} as CSSProperties;

// The one engine-driven matrix (see 03-shadow.ts): a point at height h = −y lands at
// x' = x + c·y, y' = d·y, i.e. the shadow tip is offset (dx, dy)·h from the base.
const SKEW: CSSProperties = { transform: "matrix(1, 0, var(--ss-sh-c), var(--ss-sh-d), 0, 0)" };

function TemperateMeadowArt({ horizonY, height }: { horizonY: number; height: number }) {
  const plants = makePlants(horizonY, height);
  const farHills = ridge(height, horizonY + 0.5, 6, [[0.07, 0.4, 0.6], [0.19, 2.1, 0.4]]);
  const midHills = ridge(height, horizonY + 3.5, 4, [[0.11, 1.7, 0.55], [0.27, 0.3, 0.45]], 2);
  const meadow = ridge(height, horizonY + 7, 2.4, [[0.16, 0.9, 0.6], [0.41, 2.4, 0.4]], 2);
  const hrefOf = (p: Plant) => `#ss-${p.kind === "tuft" ? "tuft" : p.kind}`;

  return (
    <svg className="ss-art" viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <Tuft />
        <Flower id="ss-flowerA" role="flowerA" />
        <Flower id="ss-flowerB" role="flowerB" />
        <Tree />
      </defs>
      <path d={farHills} style={fill("farHill")} />
      <path d={midHills} style={fill("midHill")} />
      <path d={meadow} style={fill("groundFar")} />
      <rect x="0" y={horizonY + 11} width={W} height={height - horizonY - 11} style={fill("ground")} />

      {/* Shadows first (one group = one opacity, no double-darkening where they overlap). */}
      <g style={SHADOW_STYLE}>
        {TREES.map((t) => (
          <g key={`s${t.x}`} transform={`translate(${t.x} ${horizonY + t.dy}) scale(${t.s})`}>
            <g style={SKEW}>
              <use href="#ss-tree" />
            </g>
          </g>
        ))}
        {plants.map((p, i) => (
          <g key={`s${i}`} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.s.toFixed(2)})`}>
            <g style={SKEW}>
              <use href={hrefOf(p)} />
            </g>
          </g>
        ))}
      </g>

      {TREES.map((t) => (
        <use key={t.x} href="#ss-tree" transform={`translate(${t.x} ${horizonY + t.dy}) scale(${t.s})`} />
      ))}
      {plants.map((p, i) => (
        <use key={i} href={hrefOf(p)} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.s.toFixed(2)})`} />
      ))}
    </svg>
  );
}

export default memo(TemperateMeadowArt);