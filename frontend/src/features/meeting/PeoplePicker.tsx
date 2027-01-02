import type { Status } from "../map/mockData";
import { getMyImage } from "../status/characterImage";
import { PEOPLE_MAX, PEOPLE_MIN } from "./meetingForm";
import PeopleBar from "./PeopleBar";
import "./PeoplePicker.css";

type CounterProps = {
  label: string;
  count: number;
  onChange: (count: number) => void;
};

// − 3명 + 한 묶음
function Counter({ label, count, onChange }: CounterProps) {
  return (
    <div className="people-counter">
      <span>{label}</span>
      <div>
        <button
          type="button"
          aria-label={`${label} 인원 줄이기`}
          disabled={count <= PEOPLE_MIN}
          onClick={() => onChange(count - 1)}
        >
          <img className="icon" src="/assets/icons/minus.svg" alt="" />
        </button>
        <strong aria-live="polite">{count}명</strong>
        <button
          type="button"
          aria-label={`${label} 인원 늘리기`}
          disabled={count >= PEOPLE_MAX}
          onClick={() => onChange(count + 1)}
        >
          <img className="icon" src="/assets/icons/plus.svg" alt="" />
        </button>
      </div>
    </div>
  );
}

type Props = {
  minPeople: number;
  maxPeople: number;
  onChange: (minPeople: number, maxPeople: number) => void;
  myStatus: Status;
};

export default function PeoplePicker({
  minPeople,
  maxPeople,
  onChange,
  myStatus,
}: Props) {
  // 첫 자리는 나, 최소 인원까지는 진한 점선, 나머지는 연한 점선
  const seats = Array.from({ length: maxPeople }, (_, i) => {
    if (i === 0) return getMyImage(myStatus);
    return i < minPeople ? "seat-needed" : "seat-optional";
  });

  return (
    <div className="people-picker">
      <div className="people-counters">
        {/* 최소가 최대보다 커지지 않게 둘을 함께 움직여요 */}
        <Counter
          label="최소"
          count={minPeople}
          onChange={(min) => onChange(min, Math.max(min, maxPeople))}
        />
        <Counter
          label="최대"
          count={maxPeople}
          onChange={(max) => onChange(Math.min(minPeople, max), max)}
        />
      </div>

      {/* 한 자리의 최대 너비는 92px이고, 사람이 많으면 좁아져요 */}
      <div className="people-stage" style={{ maxWidth: maxPeople * 92 }}>
        <div className="people-seats">
          {seats.map((image, i) => (
            <img key={i} src={`/assets/characters/${image}.svg`} alt="" />
          ))}
        </div>
        <PeopleBar minPeople={minPeople} maxPeople={maxPeople} />
      </div>
    </div>
  );
}
