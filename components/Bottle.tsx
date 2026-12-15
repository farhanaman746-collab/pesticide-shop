interface BottleProps {
  color?: string;
  height?: number;
  className?: string;
}

export default function Bottle({ color = "#3f9a58", height = 140, className }: BottleProps) {
  return (
    <svg
      viewBox="0 0 80 140"
      height={height}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect x="30" y="2" width="20" height="14" rx="4" fill="#222" />
      <rect x="34" y="14" width="12" height="10" fill="#d9d9d9" />
      <path
        d="M18 34c0-8 8-10 14-10h16c6 0 14 2 14 10v90c0 8-6 14-14 14H32c-8 0-14-6-14-14z"
        fill={color}
      />
      <path d="M18 34c0-8 8-10 14-10h16c6 0 14 2 14 10v8H18z" fill="rgba(255,255,255,.18)" />
      <rect x="22" y="58" width="36" height="52" rx="6" fill="#fff" />
      <path
        d="M40 100V76m0 6c0-5-4-8-9-8 0 5 3 8 9 8zm0 6c0-4 3-7 8-7 0 5-3 8-8 7z"
        stroke={color}
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="26" y="102" width="28" height="3" rx="1.5" fill={color} opacity=".5" />
      <path d="M24 40v80" stroke="rgba(255,255,255,.28)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
