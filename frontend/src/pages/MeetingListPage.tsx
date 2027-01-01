import { Link, NavLink } from "react-router";
import type { Status } from "../features/map/mockData";
import MeetingCard from "../features/meeting/MeetingCard";
import { formatDay } from "../features/meeting/meetingTime";
import {
  getOpenMeetings,
  getPastMeetings,
  type Meeting,
} from "../features/meeting/mockMeetings";
import "./MeetingListPage.css";

type Props = {
  tab: "open" | "closed"; // 모집 중, 지난 모임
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

export default function MeetingListPage({ tab, myStatus }: Props) {
  const openMeetings = getOpenMeetings();
  const pastMeetings = getPastMeetings();
  const isOpen = tab === "open";

  return (
    <main className="meeting-page">
      <div className="meeting-header">
        <div className="meeting-wrap">
          <h1>모임</h1>
          <p>{isOpen ? "같이 할 사람을 찾아보세요" : "이런 모임이 있었어요"}</p>

          <div className="meeting-tabs">
            <NavLink to="/meetings" end>
              모집 중 <strong>{openMeetings.length}</strong>
            </NavLink>
            <NavLink to="/meetings/past">지난 모임</NavLink>
            {isOpen && (
              <Link to="/meetings/new" className="new-meeting">
                <img src="/assets/icons/plus.svg" alt="" />
                모임 만들기
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="meeting-wrap">
        {isOpen && openMeetings.length === 0 && (
          <p className="meeting-empty">
            모집 중인 모임이 없어요. 첫 모임을 만들어 보세요!
          </p>
        )}
        {!isOpen && pastMeetings.length === 0 && (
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
    </main>
  );
}
