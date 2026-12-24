export function PlayingCardArt({ className = 'h-44 w-48' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="110" cy="96" r="72" fill="#e4dcff" />
      <circle cx="164" cy="48" r="14" fill="#ffb648" fillOpacity="0.35" />
      <circle cx="52" cy="132" r="10" fill="#5b3fd6" fillOpacity="0.18" />

      {/* Back card left */}
      <g transform="rotate(-14 78 96)">
        <rect x="44" y="34" width="76" height="108" rx="16" fill="#1b2a4e" />
        <rect x="52" y="42" width="60" height="92" rx="11" stroke="#bbabff" strokeWidth="2" strokeOpacity="0.55" />
        <text x="82" y="98" textAnchor="middle" fill="#ffb648" fontSize="34" fontWeight="800">
          5
        </text>
      </g>

      {/* Back card right */}
      <g transform="rotate(14 142 96)">
        <rect x="102" y="34" width="76" height="108" rx="16" fill="#5b3fd6" />
        <rect x="110" y="42" width="60" height="92" rx="11" stroke="#e4dcff" strokeWidth="2" strokeOpacity="0.55" />
        <text x="140" y="98" textAnchor="middle" fill="#ffffff" fontSize="32" fontWeight="800">
          10
        </text>
      </g>

      {/* Front center Ace card */}
      <g filter="url(#cardShadow)">
        <rect x="70" y="22" width="80" height="118" rx="18" fill="#ffffff" />
        <rect x="71" y="23" width="78" height="116" rx="17" stroke="#dde1ec" strokeWidth="1.5" />
        <text x="86" y="47" fill="#1b2a4e" fontSize="18" fontWeight="800">
          A
        </text>
        <path
          d="M110 60C110 60 91 79 91 90.5C91 97.4 96.6 102 102.5 102C106.2 102 108.9 99.8 110 97.5C111.1 99.8 113.8 102 117.5 102C123.4 102 129 97.4 129 90.5C129 79 110 60 110 60Z"
          fill="#5b3fd6"
        />
        <path d="M107 98L104 111H116L113 98H107Z" fill="#5b3fd6" />
        <text x="134" y="128" fill="#646b84" fontSize="14" fontWeight="700">
          ۱۰
        </text>
      </g>

      <defs>
        <filter id="cardShadow" x="58" y="14" width="104" height="142" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#1b2a4e" floodOpacity="0.14" />
        </filter>
      </defs>
    </svg>
  );
}

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="13" fill="#5b3fd6" />
      <path
        d="M20 9.5C20 9.5 10.5 18.8 10.5 24C10.5 27.1 13 29.2 15.8 29.2C17.6 29.2 19 28.1 20 26.8C21 28.1 22.4 29.2 24.2 29.2C27 29.2 29.5 27.1 29.5 24C29.5 18.8 20 9.5 20 9.5Z"
        fill="#ffffff"
      />
      <path d="M18.2 27.5L16.5 32.5H23.5L21.8 27.5H18.2Z" fill="#ffb648" />
    </svg>
  );
}
