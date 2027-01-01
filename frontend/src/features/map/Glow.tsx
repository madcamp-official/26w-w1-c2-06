type Props = {
  x: number
  y: number
  size: { width: number; height: number } // 캐릭터 크기
}

// 밤에 깨어 있는 사람의 발밑을 밝히는 노란 빛
export default function Glow({ x, y, size }: Props) {
  return (
    <ellipse
      cx={x}
      cy={y - size.height * 0.02}
      rx={size.width * 0.66}
      ry={size.height * 0.16}
      fill="url(#night-glow)"
    />
  )
}

// 빛의 색. 지도 안에 한 번만 넣으면 모든 Glow가 같이 써요.
export function GlowGradient() {
  return (
    <defs>
      <radialGradient id="night-glow">
        <stop offset="35%" stopColor="#f6ff4d" />
        <stop offset="71%" stopColor="#f2ff3a" stopOpacity={0.56} />
        <stop offset="100%" stopColor="#f2ff3a" stopOpacity={0} />
      </radialGradient>
    </defs>
  )
}
