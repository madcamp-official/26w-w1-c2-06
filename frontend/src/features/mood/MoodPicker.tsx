import { moodLabels, moodList, type Mood } from './moodList'
import './MoodPicker.css'

type Props = {
  value: Mood | null // 안 골랐으면 null
  onChange: (mood: Mood | null) => void
  isOffCampus: boolean
}

export default function MoodPicker({ value, onChange, isOffCampus }: Props) {
  return (
    <section className="mood-picker">
      <h2>지금 기분은 어때요?</h2>
      <div className="mood-grid">
        {moodList.map((mood) => (
          <button
            key={mood}
            type="button"
            className="mood-button"
            aria-pressed={!isOffCampus && value === mood}
            disabled={isOffCampus}
            // 고른 것을 다시 누르면 지워져요
            onClick={() => onChange(value === mood ? null : mood)}
          >
            <img src={`/assets/moods/${mood}.svg`} alt="" />
            {moodLabels[mood]}
          </button>
        ))}
      </div>
      {isOffCampus && <p className="mood-note">캠퍼스 밖에서는 기분을 고를 수 없어요.</p>}
    </section>
  )
}
