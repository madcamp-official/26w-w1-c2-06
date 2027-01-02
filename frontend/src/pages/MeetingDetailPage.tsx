import { useCallback, useState } from "react";
import { Link, useParams } from "react-router";
import { getMeeting } from "../api/meetings";
import { RequestError } from "../api/request";
import { useServerData } from "../api/useServerData";
import ConfirmDialog from "../components/ConfirmDialog";
import LoginDialog from "../features/auth/LoginDialog";
import type { Status } from "../features/map/mockData";
import { seenBy } from "../features/meeting/meeting";
import { getMeetingMessage } from "../features/meeting/meetingMessage";
import MeetingScene from "../features/meeting/MeetingScene";
import { getMeetingStatus, isPast } from "../features/meeting/meetingStatus";
import { formatDay, formatTime } from "../features/meeting/meetingTime";
import type { Me } from "../features/people/profile";
import "./MeetingListPage.css"; // meeting-page, meeting-wrap을 같이 써요
import "./MeetingDetailPage.css";

const MAX_DIALOG_SEATS = 4; // 삭제 확인 창에 한 줄로 들어가는 자리 수

type Props = {
  me: Me | null; // 로그인 전이면 null
  myStatus: Status;
};

export default function MeetingDetailPage({ me, myStatus }: Props) {
  const { meetingId = "" } = useParams(); // 주소의 /meetings/1에서 1
  const load = useCallback(() => getMeeting(meetingId), [meetingId]);
  const { data, error } = useServerData(load);
  const [isAsking, setIsAsking] = useState(false); // 확인 창이 열려 있는지

  // 보고 있는 사이에 만든 사람이 지워도 404가 와요
  const isGone = error instanceof RequestError && error.status === 404;

  let text = "모임을 불러오고 있어요.";
  if (error)
    text = "모임을 불러오지 못했어요. 서버가 켜져 있는지 확인해 주세요.";
  if (isGone) text = "모임을 찾을 수 없어요. 삭제된 모임일 수 있어요.";

  if (!data || isGone)
    return (
      <main className="meeting-page">
        <div className="meeting-wrap meeting-empty">
          <p role="status">{text}</p>
          <Link to="/meetings">모임 목록으로</Link>
        </div>
      </main>
    );

  const meeting = seenBy(me, data);
  const { title, content, location, startAt, confirmAt, myRole } = meeting;
  const { minPeople, maxPeople, participantCount } = meeting;
  const isRecruiting = getMeetingStatus(meeting) === "recruiting";
  const isFull = participantCount >= maxPeople;
  const message = getMeetingMessage(meeting);
  const listPath = isPast(meeting) ? "/meetings/past" : "/meetings";

  const infos = [
    {
      icon: "clock",
      label: "시간",
      value: `${formatDay(startAt)} ${formatTime(startAt)}`,
    },
    {
      icon: "confirm",
      label: "확정 시간",
      value: `${formatDay(confirmAt)} ${formatTime(confirmAt)}`,
    },
    { icon: "pin", label: "장소", value: location },
    {
      icon: "people",
      label: "인원",
      value: `최소 ${minPeople}명, 최대 ${maxPeople}명`,
    },
  ];

  // 내가 빠진 뒤의 인원으로 모임이 어떻게 되는지 알려 줘요
  const countAfterLeave = participantCount - 1;
  const neededAfterLeave = minPeople - countAfterLeave;

  // 스텝 6에서 서버와 연결할 곳이에요
  function handleJoin() {
    if (!me) setIsAsking(true); // 로그인 안내 창을 열어요
  }

  function handleLeave() {
    setIsAsking(false);
  }

  function handleDelete() {
    setIsAsking(false);
  }

  return (
    <main className="meeting-page">
      <div className="meeting-wrap detail-grid">
        <Link to={listPath} className="detail-back">
          <img className="icon" src="/assets/icons/back.svg" alt="" />
          모임 목록
        </Link>

        <MeetingScene meeting={meeting} myStatus={myStatus} />

        <aside className="detail-panel">
          <dl>
            {infos.map(({ icon, label, value }) => (
              <div key={icon}>
                <img
                  className="icon"
                  src={`/assets/icons/${icon}.svg`}
                  alt=""
                />
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="detail-message" aria-live="polite">
            <strong className={message.tone}>{message.title}</strong>
            {message.detail && <span>{message.detail}</span>}
          </div>

          {/* 모집이 끝나면 목록으로, 모집 중이면 내 역할에 맞는 버튼 */}
          {!isRecruiting && (
            <Link to={listPath} className="detail-button">
              모임 목록으로
            </Link>
          )}
          {isRecruiting && myRole === null && (
            <button
              className="detail-button"
              disabled={isFull}
              onClick={handleJoin}
            >
              {isFull ? "자리가 다 찼어요" : "참여하기"}
            </button>
          )}
          {isRecruiting && myRole === "member" && (
            <button
              className="detail-button plain"
              onClick={() => setIsAsking(true)}
            >
              참여 취소
            </button>
          )}
          {isRecruiting && myRole === "host" && (
            <button
              className="detail-button danger"
              onClick={() => setIsAsking(true)}
            >
              모임 삭제
            </button>
          )}
        </aside>

        <div className="detail-text">
          <h1>{title}</h1>
          <p>{content}</p>
        </div>
      </div>

      {isAsking && isRecruiting && !me && (
        <LoginDialog
          title="로그인하고 참여해요"
          text="로그인하면 이 모임으로 바로 돌아와요."
          from={`/meetings/${meeting.id}`}
          onClose={() => setIsAsking(false)}
        />
      )}

      {isAsking && isRecruiting && myRole === "member" && (
        <ConfirmDialog
          title="참여를 취소할까요?"
          seatCount={1}
          confirmText="참여 취소하기"
          cancelText="계속 참여하기"
          onConfirm={handleLeave}
          onClose={() => setIsAsking(false)}
        >
          {`내가 빠지면 ${countAfterLeave}명이 남아요.\n`}
          {neededAfterLeave > 0
            ? `${neededAfterLeave}명이 더 모여야 모임이 진행돼요.`
            : "최소 인원은 채워서 모임은 그대로 진행돼요."}
        </ConfirmDialog>
      )}

      {isAsking && isRecruiting && myRole === "host" && (
        <ConfirmDialog
          title="모임을 삭제할까요?"
          seatCount={Math.min(participantCount, MAX_DIALOG_SEATS)}
          confirmText="모임 삭제하기"
          cancelText="그대로 두기"
          onConfirm={handleDelete}
          onClose={() => setIsAsking(false)}
        >
          {participantCount > 1
            ? `참여한 ${participantCount - 1}명에게도 모임이 사라져요.\n`
            : "아직 참여한 사람은 없어요.\n"}
          삭제하면 되돌릴 수 없어요.
        </ConfirmDialog>
      )}
    </main>
  );
}
