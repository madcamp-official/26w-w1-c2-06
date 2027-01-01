import {
  formatDay,
  nextDays,
  toStartAt,
  type DayAndClock,
} from "./meetingTime";

const DAY_COUNT = 14; // 오늘부터 2주 안에서 골라요

type Props = {
  label: string;
  icon: string;
  value: DayAndClock;
  onChange: (value: DayAndClock) => void;
  now: number;
  isWrong: boolean; // true면 빨간 테두리
};

export default function DateTimeField({
  label,
  icon,
  value,
  onChange,
  now,
  isWrong,
}: Props) {
  // 화면을 켜 둔 채로 자정이 지나도, 골라 둔 날짜는 목록에 남겨요
  const days = nextDays(now, DAY_COUNT);
  if (!days.includes(value.day)) days.unshift(value.day);

  return (
    <div className="form-field">
      <span className="form-label">{label}</span>
      <div className={isWrong ? "form-box wrong" : "form-box"}>
        <img className="icon" src={icon} alt="" />
        <select
          aria-label={`${label} 날짜`}
          value={value.day}
          onChange={(event) => onChange({ ...value, day: event.target.value })}
        >
          {days.map((day) => (
            <option key={day} value={day}>
              {formatDay(toStartAt({ day, clock: "12:00" }))}
            </option>
          ))}
        </select>
        {/* step 300초: 시각 목록에 5분 단위로 나와요 */}
        <input
          type="time"
          step={300}
          aria-label={`${label} 시각`}
          aria-invalid={isWrong}
          value={value.clock}
          onChange={(event) =>
            onChange({ ...value, clock: event.target.value })
          }
        />
      </div>
    </div>
  );
}
