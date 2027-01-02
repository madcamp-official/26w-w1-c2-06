import { addDays, formatRecordDay, getWeekday, weekdays } from "./recordDay";
import "./RecordCalendar.css";

type Props = {
  firstDay: string | null; // 기록이 시작된 날
  today: string;
  value: string | null; // 지금 보는 날
  onPick: (day: string) => void;
};

const MIN_WEEKS = 5;

export default function RecordCalendar({
  firstDay,
  today,
  value,
  onPick,
}: Props) {
  // 기록이 시작된 주의 일요일부터, 적어도 5주를 보여요
  const start = firstDay ?? today;
  const sunday = addDays(start, -getWeekday(start));
  const days: string[] = [];
  while (
    days.length < MIN_WEEKS * 7 ||
    days.length % 7 > 0 ||
    days.at(-1)! < today
  ) {
    days.push(addDays(sunday, days.length));
  }

  return (
    <section className="record-calendar">
      <h2>언제의 캠프를 볼까요?</h2>
      <p>날짜를 누르면 바로 시작해요</p>

      <div className="record-days">
        {weekdays.map((name) => (
          <span key={name}>{name}</span>
        ))}
        {days.map((day, i) => {
          const isToday = day === today;
          const canSee = firstDay !== null && day >= firstDay && day < today;
          const [, month, date] = day.split("-").map(Number);

          let note = "";
          if (isToday) note = ", 오늘은 내일부터 볼 수 있어요";
          else if (!canSee) note = ", 기록 없음";

          return (
            <button
              key={day}
              type="button"
              className={isToday ? "today" : ""}
              disabled={!canSee}
              aria-label={formatRecordDay(day) + note}
              aria-pressed={day === value}
              onClick={() => onPick(day)}
            >
              {i === 0 || date === 1 ? `${month}/${date}` : date}
              {isToday && <small>오늘</small>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
