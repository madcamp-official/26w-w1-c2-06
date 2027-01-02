import { useEffect, useRef } from "react";
import type { Status } from "../map/mockData";
import type { MeetingResultData } from "./meeting";
import { formatDay, formatTime } from "./meetingTime";
import { getSeatImages } from "./seatImages";
import "./MeetingResult.css";

type Props = {
  meeting: MeetingResultData;
  restCount: number; // 이 결과를 닫으면 이어서 볼 결과 수
  myStatus: Status;
  onClose: () => void;
};

// 확정 시간이 되거나 방장이 모임을 삭제하면 뜨는 결과 창. X를 눌러야만 닫혀요
export default function MeetingResult({
  meeting,
  restCount,
  myStatus,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { title, location, startAt, confirmAt, myRole, members } = meeting;
  const { minPeople, participantCount } = meeting;
  const { status } = meeting;
  const isConfirmed = status === "confirmed";
  const isHost = myRole === "host";

  useEffect(() => {
    const dialog = dialogRef.current!;
    dialog.setAttribute("closedby", "none"); // Esc나 바깥을 눌러도 안 닫혀요
    dialog.showModal();
    titleRef.current?.focus(); // 글을 쓰다 Enter를 눌러도 실수로 닫히지 않게
  }, []);

  const headline = {
    confirmed: "모임이 확정됐어요!",
    canceled: "모임이 무산됐어요",
    deleted: "모임이 삭제됐어요",
  }[status];
  const reason = {
    confirmed: `${participantCount}명이 함께해요. 이제 서로 이름이 보여요.`,
    canceled: `${formatDay(confirmAt)} ${formatTime(confirmAt)}까지 ${participantCount}명만 모였어요. 최소 ${minPeople}명이 필요했어요.`,
    deleted: "만든 사람이 모임을 삭제했어요.",
  }[status];

  // 모인 사람만 보여 주고, 무산이면 모자란 자리까지 보여 줘요
  const seatCount = Math.max(
    participantCount,
    status === "canceled" ? minPeople : 0,
  );
  const mySeat = members.findIndex(({ isMe }) => isMe);
  const seats = getSeatImages(meeting, seatCount, myStatus, mySeat);
  const perRow = seatCount > 5 ? Math.ceil(seatCount / 2) : seatCount;

  return (
    <dialog
      ref={dialogRef}
      className={isConfirmed ? "result-dialog" : "result-dialog canceled"}
      aria-labelledby="result-dialog-title"
      onCancel={(event) => event.preventDefault()}
    >
      {restCount > 0 && <div className="result-behind" />}
      <div className="result-card">
        <button className="result-close" aria-label="닫기" onClick={onClose}>
          <img className="icon" src="/assets/icons/close.svg" alt="" />
        </button>

        <div className="result-scene">
          <ul style={{ maxWidth: perRow * 100 }}>
            {seats.map((image, i) => (
              <li key={i} style={{ width: `${100 / perRow}%` }}>
                <img src={`/assets/characters/${image}.svg`} alt="" />
                {members[i] && (
                  <span className={i === mySeat ? "mine" : undefined}>
                    {members[i].name ?? members[i].nickname}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="result-text">
          <h2 id="result-dialog-title" ref={titleRef} tabIndex={-1}>
            {headline}
          </h2>
          <p className="result-reason">{reason}</p>

          <div className="result-meeting">
            <small>{isHost ? "내가 만든 모임" : "내가 참여한 모임"}</small>
            <strong>{title}</strong>
            <p>
              <img className="icon" src="/assets/icons/clock.svg" alt="시간" />
              {formatDay(startAt)} {formatTime(startAt)}
            </p>
            <p>
              <img className="icon" src="/assets/icons/pin.svg" alt="장소" />
              {location}
            </p>
          </div>

          {!isConfirmed && (
            <p className="result-next">
              {isHost
                ? "시간이나 최소 인원을 바꿔서 다시 올려 보세요."
                : "이 모임에는 가지 않아도 돼요."}
            </p>
          )}
          {restCount > 0 && (
            <p className="result-rest">닫으면 다른 모임 결과 {restCount}개가 더 있어요</p>
          )}
        </div>
      </div>
    </dialog>
  );
}
