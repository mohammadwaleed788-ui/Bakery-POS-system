export function HandHeartIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 20.5s-7.5-4.7-9.2-9C1.4 8 3.7 4.8 7 4.8c2 0 3.7 1.1 5 2.8 1.3-1.7 3-2.8 5-2.8 3.3 0 5.6 3.2 4.2 6.7-1.7 4.3-9.2 9-9.2 9z" />
    </svg>
  );
}

export function HeroSparkleIcon({ className = '' }) {
  return (
    <svg
      width="32"
      height="38"
      viewBox="0 0 32 38"
      fill="none"
      stroke="#8c5838"
      strokeWidth="2.4"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 6L12 13" />
      <path d="M21 18H7" />
      <path d="M22 30L12 24" />
    </svg>
  );
}

export function FooterBotanical({ flip = false }) {
  return (
    <svg
      width="74"
      height="38"
      viewBox="0 0 80 42"
      fill="none"
      stroke="rgba(232, 210, 188, 0.55)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <path d="M6 34C22 28 42 20 68 8" />
      <path d="M24 27C22 18 27 12 33 13C34 20 30 25 24 27Z" />
      <path d="M40 20C39 11 45 6 51 8C51 15 47 19 40 20Z" />
      <path d="M35 23C43 24 49 28 48 34C41 33 37 29 35 23Z" />
      <path d="M55 13C61 14 66 18 65 23C59 22 56 18 55 13Z" />
    </svg>
  );
}
