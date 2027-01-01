import { statusLabels } from '../status/statusList'
import layout from './map-layout.json'
import type { Status } from './mockData'

type Props = { status: Status }

export default function MyCharacter({ status }: Props) {
  const { x, y } = layout.me // 내 캐릭터의 발밑 가운데
  const { width, height } = layout.character
  const text = `나 · ${statusLabels[status]}`
  const bubbleWidth = 108
  const bubbleHeight = 30

  return (
    <g transform={`translate(${x}, ${y})`}>
      <image
        href={`/assets/characters/${status}-1.svg`}
        x={-width / 2}
        y={-height}
        width={width}
        height={height}
      />

      {/* 머리 위 말풍선 */}
      <g transform={`translate(0, ${-height - 14 - bubbleHeight})`}>
        <rect
          x={-bubbleWidth / 2}
          width={bubbleWidth}
          height={bubbleHeight}
          rx={15}
          fill="#ffe27a"
          stroke="#2b2a26"
          strokeWidth={1.5}
        />
        <path
          d={`M-6 ${bubbleHeight - 1} L0 ${bubbleHeight + 7} L6 ${bubbleHeight - 1}`}
          fill="#ffe27a"
          stroke="#2b2a26"
          strokeWidth={1.5}
        />
        <text
          y={bubbleHeight / 2 + 1}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={15}
          fontWeight={700}
          fill="#2b2a26"
        >
          {text}
        </text>
      </g>
    </g>
  )
}
