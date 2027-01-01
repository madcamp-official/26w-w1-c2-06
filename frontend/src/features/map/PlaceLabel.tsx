import type { MapPlace } from './mapPlaces'
import { textWidth } from './textWidth'

type Props = {
  place: MapPlace
  count: number
  selected: boolean
  scale: number
  onSelect: (() => void) | null // 로그인 전이면 null이고, 누를 수 없어요
}

export default function PlaceLabel({ place, count, selected, scale, onSelect }: Props) {
  const { areas, label, name } = place
  const isEmpty = count === 0 // 아무도 없으면 숫자를 빼고 이름을 흐리게 해요
  const countText = `${count}명`
  const width = textWidth(name) + 24 + (isEmpty ? 0 : 6 + textWidth(countText))
  const left = -width / 2

  return (
    <g
      className={onSelect ? 'place' : 'place readonly'}
      role={onSelect ? 'button' : 'img'}
      tabIndex={onSelect ? 0 : undefined}
      aria-label={`${name}, ${countText}`}
      aria-pressed={onSelect ? selected : undefined}
      onClick={onSelect ?? undefined}
      onKeyDown={(e) => {
        if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onSelect()
        }
      }}
    >
      {/* 건물 그림 위를 덮는 투명한 클릭 영역 */}
      {areas.map((area) => (
        <rect key={`${area.x}-${area.y}`} {...area} fill="transparent" />
      ))}

      {/* 이름표. scale 덕분에 확대해도 글자 크기가 그대로예요 */}
      <g transform={`translate(${label.x} ${label.y}) scale(${scale})`}>
        <rect
          className="place-label"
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
