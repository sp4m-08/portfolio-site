export function ArtifactMotif({ motif, accent }) {
  const stroke = accent || "#1D4ED8";

  switch (motif) {
    case "tx":
      return (
        <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
          <rect x="22" y="24" width="52" height="36" rx="4" fill="none" stroke={stroke} strokeWidth="1.75" />
          <rect x="106" y="80" width="52" height="36" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <path d="M74 42 H132 V80" fill="none" stroke={stroke} strokeWidth="1.75" strokeDasharray="4 4" />
          <circle cx="132" cy="42" r="4" fill={stroke} />
          <path d="M106 98 H48 V60" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <circle cx="48" cy="98" r="4" fill="currentColor" opacity="0.5" />
        </svg>
      );
    case "graph":
      return (
        <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
          <line x1="40" y1="70" x2="90" y2="34" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <line x1="40" y1="70" x2="90" y2="106" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <line x1="90" y1="34" x2="142" y2="70" stroke={stroke} strokeWidth="1.75" />
          <line x1="90" y1="106" x2="142" y2="70" stroke={stroke} strokeWidth="1.75" />
          <circle cx="40" cy="70" r="10" fill="none" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="90" cy="34" r="10" fill="none" stroke={stroke} strokeWidth="1.75" />
          <circle cx="90" cy="106" r="10" fill="none" stroke={stroke} strokeWidth="1.75" />
          <circle cx="142" cy="70" r="12" fill={stroke} fillOpacity="0.14" stroke={stroke} strokeWidth="1.75" />
        </svg>
      );
    case "state":
      return (
        <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
          <circle cx="90" cy="70" r="42" fill="none" stroke="currentColor" strokeWidth="1.25" opacity="0.25" />
          <circle cx="90" cy="70" r="24" fill="none" stroke={stroke} strokeWidth="1.75" strokeDasharray="34 12" />
          <circle cx="90" cy="28" r="5" fill={stroke} />
          <circle cx="132" cy="70" r="5" fill="currentColor" opacity="0.65" />
          <circle cx="90" cy="112" r="5" fill="currentColor" opacity="0.65" />
          <circle cx="48" cy="70" r="5" fill={stroke} />
        </svg>
      );
    case "wave":
      return (
        <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
          <line x1="16" y1="70" x2="164" y2="70" stroke="currentColor" strokeWidth="1" opacity="0.22" />
          <path
            d="M16 70 H44 L56 46 L68 96 L80 28 L92 110 L104 60 L114 70 H164"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="80" cy="28" r="3.5" fill={stroke} />
        </svg>
      );
    case "arm":
      return (
        <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
          <line x1="36" y1="112" x2="144" y2="112" stroke="currentColor" strokeWidth="2" opacity="0.35" />
          <path d="M56 112 L78 68 L122 44 L142 58" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="56" cy="112" r="6" fill="currentColor" opacity="0.7" />
          <circle cx="78" cy="68" r="6" fill={stroke} />
          <circle cx="122" cy="44" r="6" fill={stroke} />
          <rect x="134" y="58" width="16" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "seal":
      return (
        <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
          <circle cx="90" cy="70" r="40" fill="none" stroke={stroke} strokeWidth="1.75" />
          <circle cx="90" cy="70" r="28" fill="none" stroke="currentColor" strokeWidth="1.25" strokeDasharray="4 4" opacity="0.5" />
          <polygon points="90,46 110,82 70,82" fill="none" stroke={stroke} strokeWidth="1.75" />
        </svg>
      );
    case "grid":
      return (
        <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
          <rect x="34" y="26" width="112" height="88" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <line x1="90" y1="26" x2="90" y2="114" stroke="currentColor" strokeWidth="1.25" opacity="0.3" />
          <line x1="34" y1="70" x2="146" y2="70" stroke="currentColor" strokeWidth="1.25" opacity="0.3" />
          <circle cx="62" cy="48" r="8" fill={stroke} fillOpacity="0.2" stroke={stroke} strokeWidth="1.75" />
          <circle cx="118" cy="92" r="8" fill={stroke} fillOpacity="0.2" stroke={stroke} strokeWidth="1.75" />
          <path d="M70 48 H118 V84" fill="none" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 180 140" className="w-full h-full" aria-hidden="true">
          <line x1="28" y1="40" x2="152" y2="40" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
          <line x1="28" y1="70" x2="152" y2="70" stroke={stroke} strokeWidth="2" />
          <line x1="28" y1="100" x2="152" y2="100" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
          <circle cx="54" cy="40" r="5" fill="currentColor" />
          <circle cx="90" cy="70" r="6" fill={stroke} />
          <circle cx="126" cy="100" r="5" fill="currentColor" />
        </svg>
      );
  }
}

export function InlineSentenceMark({ kind, h }) {
  const boxStyle = { height: `${h}em`, width: `${h}em`, display: "block" };

  switch (kind) {
    case "arrow":
      return (
        <svg viewBox="0 0 48 48" style={boxStyle} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="10" fill="#2563EB" />
          <path
            d="M16 32L32 16M20 16H32V28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 64 64" style={boxStyle} aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="#0EA5E9" fillOpacity="0.18" stroke="#38BDF8" strokeWidth="2.5" />
          <ellipse cx="32" cy="32" rx="12" ry="26" fill="none" stroke="#38BDF8" strokeWidth="2" />
          <line x1="6" y1="32" x2="58" y2="32" stroke="#38BDF8" strokeWidth="2" />
          <line x1="10" y1="20" x2="54" y2="20" stroke="#7DD3FC" strokeWidth="1.5" />
          <line x1="10" y1="44" x2="54" y2="44" stroke="#7DD3FC" strokeWidth="1.5" />
        </svg>
      );
    case "chip":
      return (
        <svg viewBox="0 0 48 48" style={boxStyle} aria-hidden="true">
          <rect x="12" y="12" width="24" height="24" rx="4" fill="#F59E0B" />
          <rect x="18" y="18" width="12" height="12" rx="2" fill="#141416" />
          <path d="M18 6V12M24 6V12M30 6V12M18 36V42M24 36V42M30 36V42M6 18H12M6 24H12M6 30H12M36 18H42M36 24H42M36 30H42" stroke="#FCD34D" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "signal":
      return (
        <svg viewBox="0 0 48 48" style={boxStyle} aria-hidden="true">
          <circle cx="24" cy="24" r="20" fill="#10B981" fillOpacity="0.18" stroke="#34D399" strokeWidth="2.2" />
          <path d="M10 24H17L21 14L27 34L31 24H38" fill="none" stroke="#34D399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "node":
      return (
        <svg viewBox="0 0 48 48" style={boxStyle} aria-hidden="true">
          <circle cx="14" cy="24" r="6" fill="#F4A3EF" />
          <circle cx="34" cy="14" r="6" fill="#A6CDF8" />
          <circle cx="34" cy="34" r="6" fill="#F8D08F" />
          <path d="M19 21L29 16M19 27L29 32" stroke="#FFFFFF" strokeWidth="2.2" />
        </svg>
      );
    case "aster":
      return (
        <svg viewBox="0 0 24 24" style={boxStyle} aria-hidden="true">
          {[0, 30, 60, 90, 120, 150].map((a) => (
            <rect
              key={a}
              x="11"
              y="1.5"
              width="2"
              height="21"
              rx="1"
              fill="#F58AC9"
              transform={`rotate(${a} 12 12)`}
            />
          ))}
        </svg>
      );
    case "pixel":
    default:
      return (
        <svg viewBox="0 0 6 6" shapeRendering="crispEdges" style={boxStyle} aria-hidden="true">
          <rect x="4" y="0" width="2" height="2" fill="#FF4FA3" />
          <rect x="2" y="2" width="2" height="2" fill="#FF4FA3" />
          <rect x="0" y="4" width="2" height="2" fill="#FF4FA3" />
          <rect x="2" y="4" width="2" height="2" fill="#B0306F" />
        </svg>
      );
  }
}
