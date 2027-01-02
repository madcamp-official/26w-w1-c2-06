import { Link } from "react-router";
import { getMeeting } from "../../api/meetings";
import { preload } from "../../api/serverCache";
import type { Status } from "../map/mockData";
import MeetingSeats from "./MeetingSeats";
import { getMeetingStatus } from "./meetingStatus";
import { formatDay, formatTime } from "./meetingTime";
import type { Meeting } from "./meeting";
import "./MeetingCard.css";

type Props = {
  meeting: Meeting;
  myStatus: Status;
  isPast?: boolean;
};

export default function MeetingCard({
  meeting,
  myStatus,
  isPast = false,
}: Props) {
  const {
    id,
    title,
    location,
    startAt,
    confirmAt,
    minPeople,
    maxPeople,
    participantCount,
  } = meeting;
  const needed = minPeople - participantCount; // 0 이하면 최소 인원을 채운 거예요
  const status = getMeetingStatus(meeting);
  const isCanceled = status === "canceled";

  // 자정 무렵 모임처럼 확정하는 날이 다를 때만 날짜도 보여요
  const confirmDay =
    formatDay(confirmAt) === formatDay(startAt) ? "" : formatDay(confirmAt);

  let seatCount = maxPeople;
  if (isPast) seatCount = isCanceled ? minPeople : participantCount;

  let badge = "진행돼요";
  if (needed > 0) badge = `${needed}명 더 필요해요`;
  if (participantCount >= maxPeople) badge = "다 찼어요";
  if (status === "confirmed") badge = "확정됐어요";

  const className = ["meeting-card", isPast && "past", isCanceled && "canceled"]
    .filter(Boolean)
    .join(" ");

  // 마우스를 올리면 모임을 미리 받아 둬서, 누르면 바로 열려요
  function handleHover() {
    if (id) preload(`meeting-${id}`, () => getMeeting(String(id)));
  }

  return (
    // 방금 올려서 아직 번호가 없는 모임(0)은 눌러도 목록에 있어요
    <Link
      to={id ? `/meetings/${id}` : "/meetings"}
      className={className}
      onPointerEnter={handleHover}
    >
      <h3>{title}</h3>

      <div className="meeting-info">
        <span>
          <img className="icon" src="/assets/icons/clock.svg" alt="시간" />
          {/* 지난 모임은 날짜가 위에 따로 있어서 시각만 보여요 */}
          {isPast
            ? formatTime(startAt)
            : `${formatDay(startAt)} ${formatTime(startAt)}`}
        </span>
        {!isPast && (
          <span>
            <img
              className="icon"
              src="/assets/icons/confirm.svg"
              alt="확정 시간"
            />
            {confirmDay} {formatTime(confirmAt)} 확정
          </span>
        )}
        <span>
          <img className="icon" src="/assets/icons/pin.svg" alt="장소" />
          {location}
        </span>
      </div>

      {isPast ? (
        <p className="meeting-result">
          {isCanceled
            ? `최소 ${minPeople}명이 안 모여 무산됐어요`
            : `${participantCount}명이 함께했어요`}
        </p>
      ) : (
        <div className="meeting-count">
          <strong>
            {participantCount}/{maxPeople}명
          </strong>
          <span className={needed > 0 ? "badge needed" : "badge"}>{badge}</span>
        </div>
      )}

      <MeetingSeats
        meeting={meeting}
        seatCount={seatCount}
        myStatus={myStatus}
      />
    </Link>
  );
}
