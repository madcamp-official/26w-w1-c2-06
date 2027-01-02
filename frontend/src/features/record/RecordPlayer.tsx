import type { KeyboardEvent } from "react";
import SkyIcon from "./SkyIcon";
import { formatHour } from "./sky";
import "./RecordPlayer.css";

type Props = {
  time: number; // 0~24
  night: number; // 해와 달 그림. 0이면 해, 1이면 달이에요
  isPlaying: boolean;
  disabled: boolean;
  onToggle: () => void;
  onSeek: (time: number) => void;
};

const marks = [0, 3, 6, 9, 12, 15, 18, 21, 24];

function PlayIcon({ name }: { name: "play" | "pause" | "again" }) {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 30 30"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "play" && <path d="M10 6.5v17l14-8.5z" fill="currentColor" />}
      {name === "pause" && <path d="M10.5 7v16M19.5 7v16" strokeWidth="4.5" />}
      {name === "again" && (
        <path d="M6 10.5A10.5 10.5 0 1 1 4.5 16M5 4.5l.8 6.4 6.4-.8" />
      )}
    </svg>
  );
}

export default function RecordPlayer({
  time,
  night,
  isPlaying,
  disabled,
  onToggle,
  onSeek,
}: Props) {
  let icon: "play" | "pause" | "again" = time >= 24 ? "again" : "play";
  if (isPlaying) icon = "pause";
  const label = { play: "재생", pause: "멈춤", again: "다시 보기" }[icon];

  // 화살표 키는 한 시간씩 움직여요
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      onSeek(Math.floor(time) + 1);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      onSeek(Math.ceil(time) - 1);
    }
  }

  return (
    <div className="record-player">
      <button
        type="button"
        className="record-play"
        aria-label={label}
        disabled={disabled}
        onClick={onToggle}
      >
        <PlayIcon name={icon} />
      </button>

      <div className="record-line">
        <div className="record-track" />
        {/* 진짜 막대는 투명하게 위에 두고, 보이는 것은 아래 손잡이예요 */}
        <input
          type="range"
          min={0}
          max={24}
          step={0.01}
          value={time}
          disabled={disabled}
          aria-label="시각 고르기"
          aria-valuetext={formatHour(Math.min(23, Math.floor(time)))}
          onChange={(event) => onSeek(Number(event.target.value))}
          onKeyDown={handleKeyDown}
        />
        <div className="record-thumb" style={{ left: `${(time / 24) * 100}%` }}>
          <SkyIcon night={night} />
        </div>
        {marks.map((hour) => (
          <span key={hour} style={{ left: `${(hour / 24) * 100}%` }}>
            {hour}시
          </span>
        ))}
      </div>
    </div>
  );
}
