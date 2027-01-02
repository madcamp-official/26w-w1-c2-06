import { getMyImage } from "../status/characterImage";
import { statusLabels, statusList } from "../status/statusList";
import type { Hour } from "./recordHours";
import { between, ease, formatHour } from "./sky";
import "./RecordCounts.css";

type Props = {
  time: number; // 0~24
  now: Hour;
  next: Hour; // 한 시간 뒤
  people: number; // 막대가 꽉 찼을 때의 사람 수
};

export default function RecordCounts({ time, now, next, people }: Props) {
  const hour = Math.min(23, Math.floor(time));
  const moved = ease((time - hour - 0.4) / 0.6); // 막대는 다음 정각에 맞춰 미리 움직여요

  return (
    <section className="record-counts">
      <h2>{formatHour(hour)}의 캠프</h2>
      <p>한 시간마다 바뀌어요</p>

      {statusList.map((status) => {
        const count = between(now.total[status], next.total[status], moved);
        return (
          <div key={status} className="record-count">
            <img src={`/assets/characters/${getMyImage(status)}.svg`} alt="" />
            <span>{statusLabels[status]}</span>
            <i>
              <b style={{ width: `${(count / people) * 100}%` }} />
            </i>
            <strong>{now.total[status]}명</strong>
          </div>
        );
      })}
    </section>
  );
}
