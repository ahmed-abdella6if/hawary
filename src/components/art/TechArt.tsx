/**
 * Engineering line-art used as a placeholder until real company photography is uploaded.
 * Drawn in the site palette (navy + gold). Purely decorative (aria-hidden).
 */
export type ArtKind =
  | "pump" | "motor" | "well" | "irrigation" | "parts" | "accessories" | "workshop" | "contracting" | "field" | "supply"
  | "cables" | "solar" | "tractor";

const ICON_TO_ART: Record<string, ArtKind> = {
  motor: "motor", pump: "pump", well: "well", irrigation: "irrigation", parts: "parts", accessories: "accessories",
  supply: "supply", install: "pump", maintenance: "workshop", field: "field", contracting: "contracting",
  cables: "cables", solar: "solar", tractor: "tractor",
};
export const artFor = (icon?: string | null, fallback: ArtKind = "pump"): ArtKind => (icon && ICON_TO_ART[icon]) || fallback;

const SLUG_TO_ART: [RegExp, ArtKind][] = [
  [/motor/, "motor"], [/cable/, "cables"], [/solar/, "solar"], [/agri|tractor|machin/, "tractor"],
  [/well|borehole/, "well"], [/irrigat/, "irrigation"], [/spare|part/, "parts"],
  [/accessor|install/, "accessories"], [/pump/, "pump"],
];
export const artForSlug = (slug?: string | null, fallback: ArtKind = "pump"): ArtKind =>
  SLUG_TO_ART.find(([re]) => slug && re.test(slug))?.[1] ?? fallback;

const S = { line: "rgb(176 204 230 / 0.6)", faint: "rgb(176 204 230 / 0.24)", leaf: "#f0a500", white: "rgb(255 255 255 / 0.85)" };

function Dim({ x1, y1, x2, y2, label }: { x1: number; y1: number; x2: number; y2: number; label: string }) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const vertical = x1 === x2;
  return (
    <g stroke={S.faint} strokeWidth="1" fill="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {vertical ? (
        <>
          <line x1={x1 - 5} y1={y1} x2={x1 + 5} y2={y1} />
          <line x1={x2 - 5} y1={y2} x2={x2 + 5} y2={y2} />
        </>
      ) : (
        <>
          <line x1={x1} y1={y1 - 5} x2={x1} y2={y1 + 5} />
          <line x1={x2} y1={y2 - 5} x2={x2} y2={y2 + 5} />
        </>
      )}
      <text x={vertical ? mx + 8 : mx} y={vertical ? my : my - 8} fill={S.line} stroke="none" fontSize="9" fontFamily="ui-monospace, monospace" textAnchor={vertical ? "start" : "middle"}>
        {label}
      </text>
    </g>
  );
}

function Pump() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke={S.line} strokeWidth="1.5">
        {/* volute */}
        <path d="M150 210 a62 62 0 1 1 62 -62 h40 v-26 h22 v70 h-22 v-20 h-30" />
        <circle cx="150" cy="148" r="38" />
        {/* impeller */}
        <g className="animate-spin-slow">
          <circle cx="150" cy="148" r="10" stroke={S.leaf} />
          {Array.from({ length: 7 }).map((_, i) => {
            const a = (i * 2 * Math.PI) / 7;
            const x = 150 + Math.cos(a) * 12, y = 148 + Math.sin(a) * 12;
            const x2 = 150 + Math.cos(a + 0.7) * 34, y2 = 148 + Math.sin(a + 0.7) * 34;
            return <path key={i} d={`M${x.toFixed(1)} ${y.toFixed(1)} Q ${(150 + Math.cos(a + 0.2) * 26).toFixed(1)} ${(148 + Math.sin(a + 0.2) * 26).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`} />;
          })}
        </g>
        {/* base + motor */}
        <path d="M70 232 h300 M90 232 v-12 h220 v12" />
        <rect x="236" y="168" width="110" height="52" rx="6" />
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={i} x1={252 + i * 15} y1="172" x2={252 + i * 15} y2="216" stroke={S.faint} />
        ))}
        <path d="M212 194 h24" />
        {/* suction */}
        <path d="M150 56 v30 M136 56 h28" />
      </g>
      <path d="M40 148 h50" stroke={S.leaf} strokeWidth="2" className="animate-flow" />
      <path d="M274 122 v-60 h80" stroke={S.leaf} strokeWidth="2" className="animate-flow" />
      <Dim x1={88} y1={262} x2={346} y2={262} label="L 1250 mm" />
      <Dim x1={372} y1={56} x2={372} y2={232} label="H 640" />
    </g>
  );
}

function Motor() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke={S.line} strokeWidth="1.5">
        <rect x="70" y="118" width="250" height="64" rx="10" />
        <path d="M320 132 h26 v36 h-26 M346 150 h28" />
        <path d="M70 130 h-18 v40 h18" />
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={96 + i * 22} y1="122" x2={96 + i * 22} y2="178" stroke={S.faint} />
        ))}
        <ellipse cx="70" cy="150" rx="10" ry="32" />
        {/* cable */}
        <path d="M52 140 C 20 140, 30 80, 60 70 S 120 50, 140 40" stroke={S.white} strokeWidth="1.2" />
      </g>
      <rect x="150" y="140" width="80" height="20" rx="3" stroke={S.leaf} strokeWidth="1.6" fill="none" />
      <text x="190" y="154" fill={S.leaf} fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="middle">
        4&quot; · 2850 rpm
      </text>
      <Dim x1={70} y1={214} x2={346} y2={214} label="L 1085 mm" />
      <Dim x1={44} y1={118} x2={44} y2={182} label="Ø 96" />
    </g>
  );
}

function Well() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* ground strata */}
      <g stroke={S.faint} strokeWidth="1">
        <path d="M0 70 h400" stroke={S.line} strokeWidth="1.5" />
        <path d="M0 120 C 80 112, 160 128, 240 118 S 360 112, 400 122" />
        <path d="M0 178 C 90 170, 190 188, 280 176 S 370 172, 400 180" />
        {Array.from({ length: 18 }).map((_, i) => (
          <circle key={i} cx={(i * 47) % 400} cy={140 + ((i * 29) % 30)} r="1.6" fill={S.faint} />
        ))}
      </g>
      {/* water table */}
      <path d="M0 214 C 80 206, 160 222, 240 212 S 360 206, 400 216" stroke={S.leaf} strokeWidth="1.5" strokeDasharray="4 6" />
      {/* casing */}
      <g stroke={S.line} strokeWidth="1.5">
        <path d="M182 40 v250 M218 40 v250" />
        <rect x="160" y="28" width="80" height="16" rx="2" />
        <path d="M200 28 v-12 h60 v24" />
        {/* pump + motor */}
        <rect x="190" y="226" width="20" height="30" rx="3" stroke={S.white} />
        <rect x="190" y="258" width="20" height="28" rx="3" />
        <path d="M200 44 v182" stroke={S.white} strokeWidth="1.2" />
      </g>
      <path d="M200 226 V 50" stroke={S.leaf} strokeWidth="2" className="animate-flow" />
      <Dim x1={300} y1={70} x2={300} y2={240} label="DEPTH 150 m" />
    </g>
  );
}

function Irrigation() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke={S.faint} strokeWidth="1">
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M${-40 + i * 60} 290 L ${140 + i * 30} 150`} />
        ))}
        <path d="M0 150 h400" stroke={S.line} />
      </g>
      {/* pivot */}
      <g stroke={S.line} strokeWidth="1.5">
        <path d="M60 150 v-70 h4 v70" />
        <path d="M62 84 L 360 98" />
        {[120, 190, 260, 330].map((x) => (
          <g key={x}>
            <path d={`M${x} ${86 + (x - 62) * 0.047} l -14 62 M${x} ${86 + (x - 62) * 0.047} l 14 62`} />
            <circle cx={x - 14} cy={150 + (x - 62) * 0.047 - 2} r="6" />
            <circle cx={x + 14} cy={150 + (x - 62) * 0.047 - 2} r="6" />
          </g>
        ))}
      </g>
      {/* sprays */}
      {[100, 150, 205, 255, 305, 350].map((x, i) => (
        <path key={x} d={`M${x} ${88 + i * 2.5} q -8 18 -16 30 M${x} ${88 + i * 2.5} q 8 18 16 30`} stroke={S.leaf} strokeWidth="1.3" strokeDasharray="2 5" />
      ))}
      {/* drip line */}
      <path d="M20 250 h360" stroke={S.white} strokeWidth="1.2" />
      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={40 + i * 30} cy="250" r="2.6" fill={S.leaf} />
      ))}
    </g>
  );
}

function Parts() {
  const gear = (cx: number, cy: number, r: number, teeth: number) => {
    const pts: string[] = [];
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rr = i % 2 ? r : r + 9;
      pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g className="animate-spin-slow">
        <polygon points={gear(150, 150, 58, 14)} stroke={S.line} strokeWidth="1.5" />
      </g>
      <circle cx="150" cy="150" r="22" stroke={S.leaf} strokeWidth="1.6" />
      <circle cx="150" cy="150" r="8" stroke={S.line} />
      {/* bearing */}
      <circle cx="292" cy="112" r="40" stroke={S.line} strokeWidth="1.5" />
      <circle cx="292" cy="112" r="22" stroke={S.line} strokeWidth="1.5" />
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i * 2 * Math.PI) / 9;
        return <circle key={i} cx={292 + Math.cos(a) * 31} cy={112 + Math.sin(a) * 31} r="6" stroke={S.white} strokeWidth="1.1" />;
      })}
      {/* shaft + seal */}
      <rect x="236" y="196" width="128" height="14" rx="7" stroke={S.line} strokeWidth="1.5" />
      <rect x="276" y="188" width="18" height="30" rx="3" stroke={S.leaf} strokeWidth="1.5" />
      <Dim x1={236} y1={238} x2={364} y2={238} label="SHAFT Ø 24" />
    </g>
  );
}

function Accessories() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={S.line} strokeWidth="1.5">
      {/* pipe with flange elbow */}
      <path d="M40 200 h150 a40 40 0 0 0 40 -40 v-90" />
      <path d="M40 228 h150 a68 68 0 0 0 68 -68 v-90" />
      <rect x="184" y="190" width="10" height="48" rx="2" stroke={S.white} />
      <rect x="220" y="70" width="48" height="10" rx="2" stroke={S.white} />
      {/* valve */}
      <path d="M100 196 v-30 M84 166 h32" stroke={S.leaf} />
      <circle cx="100" cy="214" r="12" stroke={S.leaf} />
      {/* control panel */}
      <rect x="292" y="118" width="76" height="104" rx="4" />
      <rect x="304" y="132" width="52" height="24" rx="2" stroke={S.leaf} />
      <circle cx="314" cy="178" r="6" />
      <circle cx="334" cy="178" r="6" />
      <circle cx="354" cy="178" r="6" fill={S.leaf} stroke="none" />
      <path d="M304 202 h52" stroke={S.faint} />
      {/* cable */}
      <path d="M330 222 C 330 262, 260 262, 250 280" stroke={S.white} strokeWidth="1.2" />
    </g>
  );
}

function Workshop() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* test bench */}
      <g stroke={S.line} strokeWidth="1.5">
        <path d="M30 232 h340 M50 232 v44 M350 232 v44 M30 220 h340 v12" />
        <rect x="60" y="164" width="150" height="50" rx="8" />
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={i} x1={78 + i * 20} y1="168" x2={78 + i * 20} y2="210" stroke={S.faint} />
        ))}
        <path d="M210 182 h34 v14 h-34" />
        {/* hoist */}
        <path d="M120 20 h220 M140 20 v40 M136 60 h8 M140 60 v104" strokeDasharray="0" />
        <path d="M128 164 l 12 -12 l 12 12" />
      </g>
      {/* gauge */}
      <g>
        <circle cx="300" cy="150" r="42" stroke={S.line} strokeWidth="1.5" />
        <path d="M268 166 A 36 36 0 1 1 332 166" stroke={S.faint} strokeWidth="6" />
        <path d="M268 166 A 36 36 0 0 1 300 114" stroke={S.leaf} strokeWidth="6" />
        <path d="M300 150 L 318 126" stroke={S.white} strokeWidth="2" />
        <circle cx="300" cy="150" r="4" fill={S.leaf} />
        <text x="300" y="182" fill={S.line} fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="middle">BAR 6.4</text>
      </g>
      {/* readout */}
      <rect x="252" y="216" width="96" height="0.1" stroke={S.faint} />
      <path d="M40 120 l 16 -10 l 14 8 l 18 -24 l 14 12 l 20 -30" stroke={S.leaf} strokeWidth="1.4" />
      <text x="40" y="140" fill={S.line} fontSize="9" fontFamily="ui-monospace, monospace">TEST · Q-H CURVE</text>
    </g>
  );
}

function Contracting() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke={S.line} strokeWidth="1.5">
        {/* tank on structure */}
        <rect x="70" y="50" width="110" height="70" rx="8" />
        <path d="M80 120 l -10 140 M170 120 l 10 140 M76 170 h98 M72 220 h106 M80 120 l 94 100 M170 120 l -94 100" />
        {/* pump house */}
        <path d="M230 260 v-80 l 60 -36 l 60 36 v80 z" />
        <rect x="270" y="208" width="40" height="52" />
        {/* pipe network */}
        <path d="M180 86 h40 v130 h10" stroke={S.white} strokeWidth="1.2" />
      </g>
      <path d="M0 260 h400" stroke={S.line} strokeWidth="1.5" />
      <path d="M180 86 h40 v130 h10" stroke={S.leaf} strokeWidth="2" className="animate-flow" />
      <Dim x1={60} y1={50} x2={60} y2={260} label="+12.00" />
    </g>
  );
}

function Field() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 230 C 100 220, 300 240, 400 226" stroke={S.line} strokeWidth="1.5" />
      {/* service truck */}
      <g stroke={S.line} strokeWidth="1.5">
        <path d="M60 216 v-56 h120 v56 M180 176 h40 l 24 22 v18 h-184" />
        <circle cx="96" cy="218" r="14" />
        <circle cx="210" cy="218" r="14" />
        <path d="M190 182 h26 l 14 14 h-40 z" stroke={S.faint} />
      </g>
      <rect x="76" y="174" width="56" height="14" rx="2" stroke={S.leaf} strokeWidth="1.5" />
      {/* location pin */}
      <g>
        <path d="M310 170 c -28 -34 -28 -78 0 -78 s 28 44 0 78 z" stroke={S.leaf} strokeWidth="1.8" />
        <circle cx="310" cy="120" r="10" stroke={S.line} strokeWidth="1.5" />
        <ellipse cx="310" cy="176" rx="40" ry="8" stroke={S.faint} />
        <ellipse cx="310" cy="176" rx="64" ry="14" stroke={S.faint} strokeDasharray="3 6" />
      </g>
      <path d="M244 204 C 270 200, 280 190, 296 176" stroke={S.white} strokeWidth="1.2" strokeDasharray="3 6" />
    </g>
  );
}

function Supply() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={S.line} strokeWidth="1.5">
      {/* stacked crates */}
      <rect x="60" y="150" width="110" height="80" />
      <rect x="170" y="150" width="110" height="80" />
      <rect x="115" y="70" width="110" height="80" />
      {[60, 170, 115].map((x, i) => (
        <path key={i} d={`M${x} ${i === 2 ? 70 : 150} l 110 80 M${x + 110} ${i === 2 ? 70 : 150} l -110 80`} stroke={S.faint} />
      ))}
      <path d="M30 230 h340" />
      {/* forklift */}
      <path d="M300 230 v-90 M312 230 v-90 M300 196 h46 v34 M346 196 l 20 0 v34" />
      <circle cx="322" cy="234" r="8" />
      <circle cx="356" cy="234" r="8" />
      <path d="M288 214 h-30" stroke={S.leaf} strokeWidth="2" />
      <rect x="128" y="96" width="84" height="20" rx="2" stroke={S.leaf} />
      <text x="170" y="110" fill={S.leaf} stroke="none" fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="middle">ORIGINAL · QC</text>
    </g>
  );
}

function Cables() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* cable drum */}
      <g stroke={S.line} strokeWidth="1.5">
        <circle cx="140" cy="150" r="86" />
        <circle cx="140" cy="150" r="70" stroke={S.faint} />
        <circle cx="140" cy="150" r="18" />
        {Array.from({ length: 6 }).map((_, i) => (
          <circle key={i} cx="140" cy="150" r={30 + i * 7} stroke={S.faint} strokeWidth="1" />
        ))}
        <path d="M70 250 h140 M90 236 l -14 14 M190 236 l 14 14" />
      </g>
      {/* cable run out to a cross-section */}
      <path d="M140 64 C 210 64, 230 150, 300 150" stroke={S.white} strokeWidth="1.4" />
      <path d="M140 72 C 206 72, 224 158, 300 158" stroke={S.leaf} strokeWidth="2" className="animate-flow" />
      <g stroke={S.line} strokeWidth="1.5">
        <circle cx="330" cy="154" r="32" />
        <circle cx="318" cy="144" r="9" stroke={S.leaf} />
        <circle cx="342" cy="144" r="9" />
        <circle cx="330" cy="166" r="9" stroke={S.white} />
      </g>
      <Dim x1={298} y1={206} x2={362} y2={206} label="3 × 16 mm²" />
    </g>
  );
}

function Solar() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* sun */}
      <circle cx="330" cy="62" r="20" stroke={S.leaf} strokeWidth="1.6" />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4;
        return <line key={i} x1={330 + Math.cos(a) * 28} y1={62 + Math.sin(a) * 28} x2={330 + Math.cos(a) * 38} y2={62 + Math.sin(a) * 38} stroke={S.leaf} strokeWidth="1.4" />;
      })}
      {/* panel array */}
      <g stroke={S.line} strokeWidth="1.5">
        <path d="M60 200 L 110 110 H 270 L 220 200 Z" />
        {[1, 2, 3].map((i) => (
          <path key={i} d={`M${60 + i * 40} 200 L ${110 + i * 40} 110`} stroke={S.faint} />
        ))}
        <path d="M85 155 H 245" stroke={S.faint} />
        <path d="M140 200 v40 M200 200 v40 M120 240 h100" />
      </g>
      {/* to pump */}
      <path d="M220 230 h70 v-30" stroke={S.white} strokeWidth="1.2" />
      <path d="M220 236 h76 v-36" stroke={S.leaf} strokeWidth="2" className="animate-flow" />
      <rect x="276" y="170" width="40" height="30" rx="4" stroke={S.line} strokeWidth="1.5" />
      <text x="296" y="189" fill={S.leaf} fontSize="8" fontFamily="ui-monospace, monospace" textAnchor="middle">VFD</text>
      <path d="M0 262 h400" stroke={S.line} strokeWidth="1.5" />
    </g>
  );
}

function Tractor() {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 250 C 100 244, 300 256, 400 248" stroke={S.line} strokeWidth="1.5" />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={`M${20 + i * 56} 266 q 10 -8 20 0`} stroke={S.faint} />
      ))}
      <g stroke={S.line} strokeWidth="1.5">
        {/* body + cab */}
        <path d="M120 190 h110 v-40 h-60 l -10 -50 h-40 z" />
        <path d="M134 108 h28 l 8 40 h-36 z" stroke={S.faint} />
        <path d="M230 150 h50 v40 h-50" />
        <path d="M262 150 v-26" />
        {/* wheels */}
        <circle cx="150" cy="208" r="44" />
        <circle cx="150" cy="208" r="16" />
        <circle cx="268" cy="222" r="28" />
        <circle cx="268" cy="222" r="10" />
      </g>
      <g className="animate-spin-slow">
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={150 + Math.cos(a) * 18} y1={208 + Math.sin(a) * 18} x2={150 + Math.cos(a) * 40} y2={208 + Math.sin(a) * 40} stroke={S.faint} />;
        })}
      </g>
      <path d="M262 124 c 0 -10, 12 -14, 18 -24" stroke={S.white} strokeWidth="1.2" strokeDasharray="2 5" />
      <rect x="176" y="160" width="44" height="14" rx="2" stroke={S.leaf} strokeWidth="1.5" />
    </g>
  );
}

const ART: Record<ArtKind, () => React.JSX.Element> = {
  pump: Pump, motor: Motor, well: Well, irrigation: Irrigation, parts: Parts, accessories: Accessories,
  workshop: Workshop, contracting: Contracting, field: Field, supply: Supply,
  cables: Cables, solar: Solar, tractor: Tractor,
};

export function TechArt({ kind, className = "", tone = "navy" }: { kind: ArtKind; className?: string; tone?: "navy" | "deep" }) {
  const Art = ART[kind] ?? Pump;
  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden ${className.includes("absolute") ? "" : "relative"} ${tone === "deep" ? "bg-navy-950" : "bg-gradient-to-br from-navy-950 to-navy-900"} ${className}`}
    >
      <div className="absolute inset-0 bg-grid opacity-80" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgb(30_144_255/0.22),transparent_60%)]" />
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full p-[6%]">
        <Art />
      </svg>
    </div>
  );
}
