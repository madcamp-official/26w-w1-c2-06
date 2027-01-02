import type { Filter, Status } from "../map/mockData";
import { getMyImage } from "./characterImage";
import { statusLabels, statusList } from "./statusList";
import "./StatusFilter.css";

type Props = {
  counts: Record<Status, number>; // 캠프 전체의 상태별 인원
  value: Filter;
  onChange: (filter: Filter) => void;
  isNight: boolean;
};

export default function StatusFilter({ counts, value, onChange }: Props) {
  // 낮과 밤 모두 전체 상태별 인원을 표시해요
  const statuses = statusList;
  const total = statuses.reduce((sum, status) => sum + counts[status], 0);

  const rows = [
    {
      id: "all" as Filter,
      label: "전체",
      icon: "/assets/icons/people.svg",
      count: total,
    },
    ...statuses.map((status) => ({
      id: status as Filter,
      label: statusLabels[status],
      icon: `/assets/characters/${getMyImage(status)}.svg`,
      count: counts[status],
    })),
  ];

  return (
    <section className="status-filter">
      <h2>지금 캠프에 있는 사람</h2>
      {rows.map((row) => (
        <button
          key={row.id}
          type="button"
          className="filter-row"
          aria-label={`${row.label || "상태 없음"} ${row.count}명`}
          aria-pressed={value === row.id}
          onClick={() => onChange(row.id)}
        >
          <img
            className={row.id === "all" ? "filter-all-icon" : ""}
            src={row.icon}
            alt=""
          />
          <span>{row.label}</span>
          <strong>{row.count}명</strong>
        </button>
      ))}
    </section>
  );
}
