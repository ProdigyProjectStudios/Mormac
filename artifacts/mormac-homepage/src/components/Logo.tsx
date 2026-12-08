// Mormac isometric M-cube, redrawn as vector. Top face yellow, sides as outline forming the M.
export const CUBE = {
  top: '50,6 92,30 50,54 8,30',
  outline: 'M8,30 L8,78 L50,102 L92,78 L92,30',
  m: 'M8,78 L8,30 L50,66 L92,30 L92,78',
};

export function CubeMark({ className = '', stroke = 'currentColor' }: { className?: string; stroke?: string }) {
  return (
    <svg viewBox="0 0 100 108" className={className} aria-hidden="true">
      <polygon points={CUBE.top} fill="hsl(var(--yolk))" />
      <path d={CUBE.outline} fill="none" stroke={stroke} strokeWidth="7" strokeLinejoin="miter" />
      <path d={CUBE.m} fill="none" stroke={stroke} strokeWidth="7" strokeLinejoin="miter" />
    </svg>
  );
}

export function Wordmark({ className = '', ink = 'currentColor' }: { className?: string; ink?: string }) {
  return (
    <svg viewBox="0 0 330 108" className={className} role="img" aria-label="Mormac Packaging">
      <polygon points={CUBE.top} fill="hsl(var(--yolk))" />
      <path d={CUBE.outline} fill="none" stroke={ink} strokeWidth="7" />
      <path d={CUBE.m} fill="none" stroke={ink} strokeWidth="7" />
      <text x="112" y="66" textLength="212" lengthAdjust="spacingAndGlyphs" fill={ink} style={{ fontFamily: 'Big Shoulders Display, sans-serif', fontWeight: 900, fontSize: 64, letterSpacing: 2 }}>
        MORMAC
      </text>
      <text x="113" y="98" textLength="210" lengthAdjust="spacingAndGlyphs" fill="hsl(var(--yolk))" style={{ fontFamily: 'Big Shoulders Display, sans-serif', fontWeight: 800, fontSize: 28, letterSpacing: 9.6 }}>
        PACKAGING
      </text>
    </svg>
  );
}
