// 해와 달을 겹쳐 두고 밤의 정도에 따라 서서히 바꿔요
export default function SkyIcon({ night }: { night: number }) {
  return (
    <svg className="sky-icon" viewBox="0 0 36 36" aria-hidden="true">
      <g opacity={1 - night}>
        <path
          d="M18 2.5v4M18 29.5v4M2.5 18h4M29.5 18h4M7 7l2.8 2.8M26.2 26.2L29 29M29 7l-2.8 2.8M9.8 26.2L7 29"
          stroke="#f09a2e"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle
          cx="18"
          cy="18"
          r="8.5"
          fill="#ffd257"
          stroke="#2b2a26"
          strokeWidth="1.8"
        />
      </g>
      <path
        opacity={night}
        d="M21 4.5A14 14 0 1 0 31.5 22 11.5 11.5 0 0 1 21 4.5Z"
        fill="#ffd970"
        stroke="#2b2a26"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
