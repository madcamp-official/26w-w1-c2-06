import { useEffect, useLayoutEffect, useState } from "react";
import { getFirstDay, getRecord } from "../api/records";
import RecordCalendar from "../features/record/RecordCalendar";
import RecordCounts from "../features/record/RecordCounts";
import RecordPlayer from "../features/record/RecordPlayer";
import SkyIcon from "../features/record/SkyIcon";
import TimelapseMap from "../features/record/TimelapseMap";
import {
  addDays,
  formatRecordDay,
  getToday,
  getWeekday,
  weekdays,
} from "../features/record/recordDay";
import { emptyHour, toHours, type Hour } from "../features/record/recordHours";
import {
  formatHour,
  getColors,
  getNight,
  getPanelNight,
  getSky,
} from "../features/record/sky";
import { useTimelapse } from "../features/record/useTimelapse";
import "./RecordPage.css";

// 메뉴와 글자 판이 진짜 시각이 아니라 재생 중인 시각의 색을 쓰게 해요
function usePageColors(panelNight: number) {
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    for (const [name, color] of getColors(panelNight)) {
      style.setProperty(name, color);
    }
    style.setProperty("--icon-invert", String(panelNight));
  }, [panelNight]);

  // 다른 화면으로 가면 원래 색으로 돌려놔요
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.page = "record";
    return () => {
      delete root.dataset.page;
      for (const [name] of getColors(0)) root.style.removeProperty(name);
      root.style.removeProperty("--icon-invert");
    };
  }, []);
}

export default function RecordPage() {
  const today = getToday();
  const [firstDay, setFirstDay] = useState<string | null | undefined>(); // 아직 못 받았으면 undefined
  // 같은 날짜를 다시 눌러도 새로 받도록, 누를 때마다 새로 만들어요
  const [picked, setPicked] = useState<{ day: string } | null>(null);
  const [record, setRecord] = useState<{ day: string; hours: Hour[] }>();
  const [error, setError] = useState("");

  // 처음 열면 어제를 골라 두고, 재생은 누를 때까지 기다려요
  useEffect(() => {
    let isOld = false;
    getFirstDay().then(
      (first) => {
        if (isOld) return;
        setFirstDay(first);
        const yesterday = addDays(getToday(), -1);
        if (first && first <= yesterday) setPicked({ day: yesterday });
      },
      (err: Error) => !isOld && setError(err.message),
    );
    return () => {
      isOld = true;
    };
  }, []);

  useEffect(() => {
    if (!picked) return;
    let isOld = false; // 기다리는 동안 다른 날짜를 누르면 옛 답은 버려요
    getRecord(picked.day).then(
      (counts) => {
        if (isOld) return;
        setRecord({ day: picked.day, hours: toHours(counts) });
        setError("");
      },
      (err: Error) => !isOld && setError(err.message),
    );
    return () => {
      isOld = true;
    };
  }, [picked]);

  const hours = record && record.day === picked?.day ? record.hours : null;
  const { time, isPlaying, isWaiting, playFromStart, toggle, seek } =
    useTimelapse(hours !== null);

  const hour = Math.min(23, Math.floor(time));
  const now = hours?.[hour] ?? emptyHour;
  const next = hours?.[hour + 1] ?? now;
  const totals = (hours ?? []).map(({ total }) =>
    Object.values(total).reduce((sum, count) => sum + count, 0),
  );
  const people = Math.max(1, ...totals);

  const panelNight = getPanelNight(time);
  usePageColors(panelNight);

  function handlePick(day: string) {
    setPicked({ day });
    setError("");
    playFromStart();
  }

  let notice = error;
  if (!error && firstDay !== undefined && !picked) {
    notice =
      "아직 볼 수 있는 기록이 없어요. 오늘 기록은 내일부터 볼 수 있어요.";
  } else if (!error && hours && totals.every((total) => total === 0)) {
    notice = "이날은 캠퍼스에 남은 기록이 없어요.";
  }

  return (
    <main
      className="record-page"
      style={{ background: getSky(getNight(time)) }}
    >
      <div className="record-stage">
        <TimelapseMap time={time} now={now} next={next} />

        <div className="record-now">
          <SkyIcon night={panelNight} />
          <strong>{formatHour(hour)}</strong>
          {picked && (
            <span>
              {formatRecordDay(picked.day)} {weekdays[getWeekday(picked.day)]}
              요일
            </span>
          )}
        </div>

        {notice ? (
          <p className="record-notice" role="status">
            {notice}
          </p>
        ) : (
          hours &&
          time === 0 &&
          !isPlaying &&
          !isWaiting && (
            <button type="button" className="record-start" onClick={toggle}>
              <i>
                <svg width="46" height="46" viewBox="0 0 30 30">
                  <path
                    d="M9 5.5v19l16-9.5z"
                    fill="currentColor"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </i>
              <span>하루를 24초로 보기</span>
            </button>
          )
        )}
      </div>

      <RecordPlayer
        time={time}
        night={panelNight}
        isPlaying={isPlaying}
        disabled={!hours}
        onToggle={toggle}
        onSeek={seek}
      />

      <aside className="record-side">
        <RecordCalendar
          firstDay={firstDay ?? null}
          today={today}
          value={picked?.day ?? null}
          onPick={handlePick}
        />
        <RecordCounts time={time} now={now} next={next} people={people} />
      </aside>
    </main>
  );
}
