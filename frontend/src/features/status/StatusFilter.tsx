import type { Filter, Status } from '../map/mockData'
import { statusLabels, statusList } from './statusList'
import './StatusFilter.css'

type Props = {
  counts: Record<Status, number> // 캠프 전체의 상태별 인원
  value: Filter
  onChange: (filter: Filter) => void
  isNight: boolean
}

export default function StatusFilter({ counts, value, onChange, isNight }: Props) {
  // 밤에는 자는 사람이 지도에 없으니까 목록에서도 빼요
  const statuses = statusList.filter((status) => !(isNight && status === 'sleep'))
  const total = statuses.reduce((sum, status) => sum + counts[status], 0)

  const rows = [
    { id: 'all' as Filter, label: '전체', icon: '/assets/icons/people.svg', count: total },
    ...statuses.map((status) => ({
      id: status as Filter,
      label: statusLabels[status],
      icon: `/assets/characters/${status}-1.svg`,
      count: counts[status],
    })),
  ]

  return (
    <section className="status-filter">
      <h2>{isNight ? '지금 깨어 있는 사람' : '지금 캠프에 있는 사람'}</h2>
      {rows.map((row) => (
        <button
          key={row.id}
          type="button"
          className="filter-row"
          aria-pressed={value === row.id}
          onClick={() => onChange(row.id)}
        >
          <img className={row.id === 'all' ? 'filter-all-icon' : ''} src={row.icon} alt="" />
          <span>{row.label}</span>
          <strong>{row.count}명</strong>
        </button>
      ))}
    </section>
  )
}
