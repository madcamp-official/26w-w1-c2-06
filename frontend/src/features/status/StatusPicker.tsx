import { useState } from 'react'
import type { Status } from '../map/mockData'
import { getMyImage } from './characterImage'
import { pickableStatuses, statusLabels } from './statusList'
import './StatusPicker.css'

type Props = {
  value: Status
  hint: string | null // 건물을 모를 때의 안내
  onChange: (status: Status) => void
  isOffCampus: boolean
}

const FIRST_COUNT = 5 // 접었을 때 보이는 상태의 수

export default function StatusPicker({ value, hint, onChange, isOffCampus }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const shown = isOpen ? pickableStatuses : pickableStatuses.slice(0, FIRST_COUNT)
  // 접었을 때 숨은 상태를 골라 두었으면 여섯 번째 칸에 그 캐릭터를 보여 줘요
  const hidden = pickableStatuses.slice(FIRST_COUNT).find((status) => status === value)

  return (
    <section className="status-picker">
      <div className="status-head">
        <h2>지금 뭐 하고 있어요?</h2>
        {isOpen && (
          <button
            type="button"
            className="status-close"
            aria-label="접기"
            onClick={() => setIsOpen(false)}
          >
            <img className="icon" src="/assets/icons/close.svg" alt="" />
          </button>
        )}
      </div>
      <div className={`status-grid ${isOpen ? 'open' : ''}`}>
        {shown.map((status) => (
          <button
            key={status}
            type="button"
            className="status-button"
            aria-pressed={value === status}
            disabled={isOffCampus}
            onClick={() => onChange(status)}
          >
            <img src={`/assets/characters/${getMyImage(status)}.svg`} alt="" />
            {statusLabels[status]}
          </button>
        ))}
        {!isOpen && (
          <button
            type="button"
            className={`status-button status-more ${hidden ? 'picked' : ''}`}
            aria-label={hidden ? `${statusLabels[hidden]}, 상태 더 보기` : '상태 더 보기'}
            aria-expanded={false}
            disabled={isOffCampus}
            onClick={() => setIsOpen(true)}
          >
            {hidden && (
              <>
                <img src={`/assets/characters/${getMyImage(hidden)}.svg`} alt="" />
                {statusLabels[hidden]}
              </>
            )}
            <span className="status-dots">
              <i />
              <i />
              <i />
            </span>
          </button>
        )}
      </div>
      {hint && <p className="status-note">{hint}</p>}
      {isOffCampus && (
        <p className="status-note">
          캠퍼스 밖이라 자동으로 Day off가 됐어요. 지도에는 보이지 않아요.
        </p>
      )}
    </section>
  )
}
