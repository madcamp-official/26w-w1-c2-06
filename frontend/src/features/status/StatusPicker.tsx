import type { Status } from '../map/mockData'
import { statusLabels, statusList } from './statusList'
import './StatusPicker.css'

type Props = {
  value: Status
  onChange: (status: Status) => void
}

export default function StatusPicker({ value, onChange }: Props) {
  return (
    <section className="status-picker">
      <h2>지금 뭐 하고 있어요?</h2>
      <div className="status-grid">
        {statusList.map((status) => (
          <button
            key={status}
            type="button"
            className="status-button"
            aria-pressed={value === status}
            onClick={() => onChange(status)}
          >
            <img src={`/assets/characters/${status}-1.svg`} alt="" />
            {statusLabels[status]}
          </button>
        ))}
      </div>
    </section>
  )
}
