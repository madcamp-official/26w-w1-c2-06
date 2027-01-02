import type { Filter, Status } from "../map/mockData";
import { getMyImage } from "./characterImage";
import { pickableStatuses, statusLabels, statusList } from "./statusList";
import "./StatusFilter.css";

type Props = {
  title?: string; // 기록 탭은 재생 중인 시각을 넣어요
  counts: Record<Status, number>; // 캠프 전체의 상태별 인원
  value?: Filter;
  onChange?: (filter: Filter) => void; // 없으면 누를 수 없고 인원만 보여요
  isNight?: boolean;
};

export default function StatusFilter({
  title = "지금 캠프에 있는 사람",
  counts,
  value,
  onChange,
}: Props) {
  // 전체에는 상태를 안 고른 사람도 들어가요
  const total = statusList.reduce((sum, status) => sum + counts[status], 0);

  const rows = [
    {
      id: "all" as Filter,
      label: "전체",
      icon: "/assets/icons/people.svg",
      count: total,
    },
    ...pickableStatuses.map((status) => ({
      id: status as Filter,
      label: statusLabels[status],
      icon: `/assets/characters/${getMyImage(status)}.svg`,
      count: counts[status],
    })),
  ];

  return (
    <section className="status-filter">
      <h2>{title}</h2>
      <div className="filter-grid">
        {rows.map((row) => {
          const content = (
            <>
              <img
                className={row.id === "all" ? "filter-all-icon" : ""}
                src={row.icon}
                alt=""
              />
              <span>{row.label}</span>
              <strong>{row.count}명</strong>
            </>
          );

          if (!onChange) {
            return (
              <div key={row.id} className="filter-row">
                {content}
              </div>
            );
          }
          return (
            <button
              key={row.id}
              type="button"
              className="filter-row"
              aria-label={`${row.label} ${row.count}명`}
              aria-pressed={value === row.id}
              onClick={() => onChange(row.id)}
            >
              {content}
            </button>
          );
        })}
      </div>
      {counts.idle > 0 && (
        <p className="filter-note">
          상태를 안 고른 {counts.idle}명도 전체에 들어 있어요
        </p>
      )}
    </section>
  );
}
