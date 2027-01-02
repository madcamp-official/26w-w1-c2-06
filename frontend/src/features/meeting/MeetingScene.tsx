import type { Status } from "../map/mockData";
import type { MeetingDetail } from "./meeting";
import { getMeetingStatus } from "./meetingStatus";
import PeopleBar from "./PeopleBar";
import { getSeatImages } from "./seatImages";
import "./MeetingScene.css";

type Props = {
  meeting: MeetingDetail;
  myStatus: Status;
};

// 언덕 위에 모인 사람과 빈자리를 크게 보여 줘요
export default function MeetingScene({ meeting, myStatus }: Props) {
  const { minPeople, maxPeople, participantCount, myRole, members } = meeting;
  const isCanceled = getMeetingStatus(meeting) === "canceled";
  // 내가 앉은 자리. 참여하지 않았으면 -1
  const mySeat = myRole ? members.findIndex(({ isMe }) => isMe) : -1;
  const seats = getSeatImages(meeting, maxPeople, myStatus, mySeat);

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
          className={maxPeople > 6 ? "scene-seats crowded" : "scene-seats"}
          role="group"
          aria-label={`${maxPeople}자리 중 ${participantCount}명이 모였어요`}
        >
          {seats.map((image, i) => {
            const label = getLabel(i);
            const member = members[i]; // 빈자리면 undefined
            return (
              <div key={i}>
                {label && <span>{label}</span>}
                <img src={`/assets/characters/${image}.svg`} alt="" />
                {/* 평소에는 닉네임, 성사된 모임을 같이 하면 실명을 크게 */}
                {member && (
                  <p>
                    {member.name ? (
                      <>
                        <strong>{member.name}</strong>
                        <small>
                          {member.team}분반 {member.nickname}
                        </small>
                      </>
                    ) : (
                      <>
                        <small>{member.team}분반</small>
                        <strong>{member.nickname}</strong>
                      </>
                    )}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <PeopleBar minPeople={minPeople} maxPeople={maxPeople} />
      </div>
    </div>
  );
}
