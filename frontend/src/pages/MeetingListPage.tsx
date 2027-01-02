import { useState, type MouseEvent } from "react";
import { Link, NavLink } from "react-router";
import { getMeetings } from "../api/meetings";
import { useServerData } from "../api/useServerData";
import LoginDialog from "../features/auth/LoginDialog";
import type { Status } from "../features/map/mockData";
import MeetingCard from "../features/meeting/MeetingCard";
import { formatDay } from "../features/meeting/meetingTime";
import { seenBy, type Meeting } from "../features/meeting/meeting";
import type { Me } from "../features/people/profile";
import "./MeetingListPage.css";

type Props = {
  tab: "open" | "closed"; // 모집 중, 지난 모임
  me: Me | null; // 로그인 전이면 null
  myStatus: Status;
};

// 지난 모임을 날짜별로 묶어요: { 어제: [...], '12월 29일': [...] }
function groupByDay(meetings: Meeting[]) {
  const groups: Record<string, Meeting[]> = {};
  for (const meeting of meetings) {
    const day = formatDay(meeting.startAt);
    groups[day] = [...(groups[day] ?? []), meeting];
  }
  return Object.entries(groups);
}

export default function MeetingListPage({ tab, me, myStatus }: Props) {
  const [isAsking, setIsAsking] = useState(false); // 로그인 안내 창이 열려 있는지
  const { data, error } = useServerData(getMeetings);
  const openMeetings = (data?.open ?? []).map((meeting) => seenBy(me, meeting));
  const pastMeetings = (data?.past ?? []).map((meeting) => seenBy(me, meeting));
  const isOpen = tab === "open";

  // 로그인 전이면 만들기 화면으로 가지 않고 로그인 안내 창을 열어요
  function handleNew(event: MouseEvent) {
    if (me) return;
    event.preventDefault();
    setIsAsking(true);
  }

  return (
    <main className="meeting-page">
      <div className="meeting-header">
        <div className="meeting-wrap">
          <h1>모임</h1>
          <p>{isOpen ? "같이 할 사람을 찾아보세요" : "이런 모임이 있었어요"}</p>

          <div className="meeting-tabs">
            <NavLink to="/meetings" end>
              모집 중 {data && <strong>{openMeetings.length}</strong>}
            </NavLink>
            <NavLink to="/meetings/past">지난 모임</NavLink>
            {isOpen && (
              <Link
                to="/meetings/new"
                className="new-meeting"
                onClick={handleNew}
              >
                <img src="/assets/icons/plus.svg" alt="" />
                모임 만들기
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="meeting-wrap">
        {!data && (
          <p className="meeting-empty" role="status">
            {error
              ? "모임을 불러오지 못했어요. 서버가 켜져 있는지 확인해 주세요."
              : "모임을 불러오고 있어요."}
          </p>
        )}
        {data && isOpen && openMeetings.length === 0 && (
          <p className="meeting-empty">
            모집 중인 모임이 없어요. 첫 모임을 만들어 보세요!
          </p>
        )}
        {data && !isOpen && pastMeetings.length === 0 && (
          <p className="meeting-empty">아직 지난 모임이 없어요.</p>
        )}

        {isOpen ? (
          <div className="meeting-grid">
            {openMeetings.map((meeting) => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                myStatus={myStatus}
              />
            ))}
          </div>
        ) : (
          groupByDay(pastMeetings).map(([day, meetings]) => (
            <section key={day}>
              <h2>{day}</h2>
              <div className="meeting-grid">
                {meetings.map((meeting) => (
                  <MeetingCard
                    key={meeting.id}
                    meeting={meeting}
                    myStatus={myStatus}
                    isPast
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {isAsking && (
        <LoginDialog
          title="로그인하고 만들어요"
          text="로그인하면 모임 만들기로 바로 가요."
          from="/meetings/new"
          onClose={() => setIsAsking(false)}
        />
      )}
    </main>
  );
}
