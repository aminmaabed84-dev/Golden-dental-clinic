interface BrandMarkProps {
  className?: string;
  showText?: boolean;
}

export function BrandMark({ className = 'w-9 h-9', showText = false }: BrandMarkProps) {
  return (
    <svg
      viewBox={showText ? '0 0 220 96' : '0 0 96 96'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gdc-gold-grad" x1="12" y1="10" x2="82" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F3DFA2" />
          <stop offset="42%" stopColor="#CFA84E" />
          <stop offset="78%" stopColor="#A9802B" />
          <stop offset="100%" stopColor="#E6CC80" />
        </linearGradient>
        <linearGradient id="gdc-gold-soft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5E6B8" />
          <stop offset="100%" stopColor="#B88E33" />
        </linearGradient>
      </defs>

      {/* Dark emblem backdrop circle */}
      <circle cx="48" cy="48" r="44" fill="#0E0E10" stroke="url(#gdc-gold-grad)" strokeWidth="1.5" />

      {/* Stylized molar tooth crown echoing the Golden Dental Clinic mark */}
      <path
        d="M32 34C27.5 34 24 37.8 24 43.2C24 51.8 27.5 60.5 31.8 68.4C33.4 71.3 36.6 70.6 37.4 67.4C38.5 63.2 40.4 58.6 43.2 58.4C45.3 58.2 46.8 59.5 47.6 61.5V41.5C45.6 38.6 38.6 34 32 34Z"
        fill="url(#gdc-gold-grad)"
      />
      <path
        d="M47.6 41.5V54.8C50.4 55.2 52.8 55.2 55.6 54.4C61.8 52.5 68 47.2 68 41C68 35.8 64.2 32.5 59.2 32.5C54.6 32.5 50.6 35.6 47.6 41.5Z"
        fill="url(#gdc-gold-soft)"
        opacity="0.96"
      />
      {/* Delicate implant screw threads beneath right root */}
      <rect x="49.5" y="57.2" width="13.5" height="2.6" rx="1.3" fill="url(#gdc-gold-grad)" transform="rotate(-10 49.5 57.2)" />
      <rect x="50.7" y="61.5" width="11.2" height="2.6" rx="1.3" fill="url(#gdc-gold-grad)" transform="rotate(-10 50.7 61.5)" />
      <rect x="52.1" y="65.7" width="8.6" height="2.5" rx="1.25" fill="url(#gdc-gold-grad)" transform="rotate(-10 52.1 65.7)" />
      <path d="M54 70.2L59.4 69.2L57.2 74.8C56.9 75.5 56 75.5 55.6 74.8L54 70.2Z" fill="url(#gdc-gold-grad)" />

      {/* Subtle clinical light gleam on crown */}
      <path d="M57 38.5L57.8 40.7L60 41.5L57.8 42.3L57 44.5L56.2 42.3L54 41.5L56.2 40.7L57 38.5Z" fill="#FFF7DC" />
      <path d="M62.5 35L63 36.2L64.2 36.7L63 37.2L62.5 38.4L62 37.2L60.8 36.7L62 36.2L62.5 35Z" fill="#FFF7DC" opacity="0.85" />

      {showText && (
        <g fill="url(#gdc-gold-grad)">
          <text
            x="108"
            y="43"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="24"
            fontWeight="700"
            letterSpacing="0.08em"
          >
            GOLDEN
          </text>
          <text
            x="108"
            y="63"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="16"
            fontWeight="600"
            letterSpacing="0.16em"
            opacity="0.92"
          >
            DENTAL
          </text>
          <text
            x="108"
            y="77"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="9"
            fontWeight="600"
            letterSpacing="0.28em"
            opacity="0.8"
          >
            CLINIC
          </text>
        </g>
      )}
    </svg>
  );
}
