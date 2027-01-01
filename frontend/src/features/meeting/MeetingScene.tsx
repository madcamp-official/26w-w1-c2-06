import type { Status } from "../map/mockData";
import { getMeetingStatus } from "./meetingStatus";
import type { Meeting } from "./mockMeetings";
import PeopleBar from "./PeopleBar";
import { getMySeat, getSeatImages } from "./seatImages";
import "./MeetingScene.css";

type Props = {
  meeting: Meeting;
  myStatus: Status;
};

// 언덕 위에 모인 사람과 빈자리를 크게 보여 줘요
export default function MeetingScene({ meeting, myStatus }: Props) {
  const { minPeople, maxPeople, participantCount, myRole } = meeting;
  const isCanceled = getMeetingStatus(meeting) === "canceled";
  const seats = getSeatImages(meeting, maxPeople, myStatus);
  const mySeat = getMySeat(meeting);

  // 머리 위 말풍선
  function getLabel(seat: number) {
    if (seat === 0) return myRole === "host" ? "내가 만듦" : "만든 사람";
    return seat === mySeat ? "나" : null;
  }

  return (
    <div className={isCanceled ? "meeting-scene canceled" : "meeting-scene"}>
      {/* 한 자리의 최대 너비는 128px이고, 사람이 많으면 좁아져요 */}
      <div className="scene-stage" style={{ maxWidth: maxPeople * 128 }}>
        <div
          className="scene-seats"
          role="img"
          aria-label={`${maxPeople}자리 중 ${participantCount}명이 모였어요`}
        >
          {seats.map((image, i) => {
            const label = getLabel(i);
            return (
              <div key={i}>
                {label && <span>{label}</span>}
                <img src={`/assets/characters/${image}.svg`} alt="" />
              </div>
            );
          })}
        </div>
        <PeopleBar minPeople={minPeople} maxPeople={maxPeople} />
      </div>
    </div>
  );
}
