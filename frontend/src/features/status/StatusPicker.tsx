import type { Status } from '../map/mockData'
import { statusLabels, statusList } from './statusList'
import './StatusPicker.css'

type Props = {
  value: Status
  onChange: (status: Status) => void
  isOffCampus: boolean
}

export default function StatusPicker({ value, onChange, isOffCampus }: Props) {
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
            disabled={isOffCampus}
            onClick={() => onChange(status)}
          >
            <img src={`/assets/characters/${status}-1.svg`} alt="" />
            {statusLabels[status]}
          </button>
        ))}
      </div>
      {isOffCampus && (
        <p className="status-note">
          캠퍼스 밖이라 자동으로 Day off가 됐어요. 지도에는 보이지 않아요.
        </p>
      )}
    </section>
  )
}
