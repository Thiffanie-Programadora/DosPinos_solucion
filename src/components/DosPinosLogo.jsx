export default function DosPinosLogo({ className = 'h-12 w-12' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Emblema Dos Pinos"
      role="img"
    >
      <defs>
        <linearGradient id="dpGreenGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14A457" />
          <stop offset="100%" stopColor="#0B7A43" />
        </linearGradient>
      </defs>

      {/* Circular green emblem */}
      <circle cx="32" cy="32" r="30" fill="url(#dpGreenGrad)" />
      <circle cx="32" cy="32" r="27.5" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.5" />

      {/* Left pine tree */}
      <path
        d="M23.5 14.5L16.5 24H20L15 32.5H19L14.5 40H22V44.5H25V40H30.5L26.8 32.5H29.5L25.8 24H28.5L23.5 14.5Z"
        fill="#FFFFFF"
      />

      {/* Right pine tree */}
      <path
        d="M40.5 14.5L35.5 24H38.2L34.5 32.5H37.2L33.5 40H39V44.5H42V40H49.5L45 32.5H49L44 24H47.5L40.5 14.5Z"
        fill="#FFFFFF"
      />

      {/* Signature smile curve */}
      <path
        d="M15.5 44.5C20.2 51.2 25.8 54 32 54C38.2 54 43.8 51.2 48.5 44.5"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
