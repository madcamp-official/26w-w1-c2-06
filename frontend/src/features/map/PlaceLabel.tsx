import type { MapPlace } from './mapPlaces'
import { textWidth } from './textWidth'

type Props = {
  place: MapPlace
  count: number
  selected: boolean // 내가 있는 건물
  scale: number
}

export default function PlaceLabel({ place, count, selected, scale }: Props) {
  const { label, name } = place
  const isEmpty = count === 0 // 아무도 없으면 숫자를 빼고 이름을 흐리게 해요
  const countText = `${count}명`
  const width = textWidth(name) + 24 + (isEmpty ? 0 : 6 + textWidth(countText))
  const left = -width / 2

  return (
    <g role="img" aria-label={`${name}, ${countText}`}>
      {/* 이름표. scale 덕분에 확대해도 글자 크기가 그대로예요 */}
      <g transform={`translate(${label.x} ${label.y}) scale(${scale})`}>
        <rect
          x={left}
          width={width}
          height={28}
          rx={8}
          fill={selected ? '#ffe27a' : 'var(--label)'}
          stroke={selected ? '#2b2a26' : 'var(--line)'}
          strokeWidth={1.5}
        />
        <text
          x={left + 12}
          y={15}
          dominantBaseline="middle"
          fontSize={15}
          fontWeight={700}
          fill={selected ? '#2b2a26' : 'var(--text)'}
          opacity={isEmpty && !selected ? 0.5 : 1}
        >
          {name}
        </text>
        {!isEmpty && (
          <text
            x={left + width - 12}
            y={15}
            textAnchor="end"
            dominantBaseline="middle"
            fontSize={15}
            fontWeight={700}
            fill={selected ? '#4d7a1f' : 'var(--count)'}
          >
            {countText}
          </text>
        )}
      </g>
    </g>
  )
}
