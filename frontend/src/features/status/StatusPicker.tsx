import { useState } from 'react'
import NoticeDialog from '../../components/NoticeDialog'
import type { Status } from '../map/mockData'
import { getMyImage } from './characterImage'
import { statusLabels, statusList } from './statusList'
import './StatusPicker.css'

type Props = {
  value: Status
  hint: string | null // 건물을 모를 때의 안내
  onChange: (status: Status) => void
  isOffCampus: boolean
}

export default function StatusPicker({ value, hint, onChange, isOffCampus }: Props) {
  const [isNoticeOpen, setIsNoticeOpen] = useState(false)

  // 기본 캐릭터는 자동으로만 되는 상태라 직접 고를 수 없어요
  function handleClick(status: Status) {
    if (status === 'idle') setIsNoticeOpen(true)
    else onChange(status)
  }

  return (
    <>
      <section className="status-picker">
        <h2>지금 뭐 하고 있어요?</h2>
        <div className="status-grid">
          {statusList.map((status) => (
            <button
              key={status}
              type="button"
              className="status-button"
              aria-label={statusLabels[status] || '상태 없음'}
              aria-pressed={value === status}
              disabled={isOffCampus}
              onClick={() => handleClick(status)}
            >
              <img src={`/assets/characters/${getMyImage(status)}.svg`} alt="" />
              {statusLabels[status]}
            </button>
          ))}
        </div>
        {hint && <p className="status-note">{hint}</p>}
        {isOffCampus && (
          <p className="status-note">
            캠퍼스 밖이라 자동으로 Day off가 됐어요. 지도에는 보이지 않아요.
          </p>
        )}
      </section>

      {/* 상태 박스의 글자 크기가 섞이지 않게 박스 밖에 둬요 */}
      {isNoticeOpen && (
        <NoticeDialog
          title="선택할 수 없습니다."
          image="/assets/characters/idle-1.svg"
          onClose={() => setIsNoticeOpen(false)}
        >
          {'기본 캐릭터는 상태를 고르지 않았거나\n고른 뒤 시간이 지나면 자동으로 나타나요.'}
        </NoticeDialog>
      )}
    </>
  )
}
