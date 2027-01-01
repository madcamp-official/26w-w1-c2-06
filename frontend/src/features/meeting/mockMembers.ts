import { getMockPerson } from "../people/mockPeople";
import type { Me, PublicProfile } from "../people/profile";
import { getMeetingStatus } from "./meetingStatus";
import type { Meeting } from "./mockMeetings";
import { getMySeat } from "./seatImages";

// 모임에 모인 사람. 실명을 볼 수 없으면 name이 null이에요
export type Member = PublicProfile & { name: string | null };

// 모인 사람을 자리 순서대로 돌려줘요. 나중에 모임 보기 API의 응답으로 바꿀 곳이에요.
// 실명은 성사된 모임을 같이 하는 사람에게만 보여요.
// 서버에서도 그 밖의 사람에게는 실명을 아예 보내지 않아야 해요
export function getMembers(meeting: Meeting, me: Me | null): Member[] {
  const canSeeNames =
    getMeetingStatus(meeting) === "confirmed" && meeting.myRole !== null;
  const mySeat = getMySeat(meeting);

  return Array.from({ length: meeting.participantCount }, (_, i) => {
    const person = i === mySeat && me ? me : getMockPerson(meeting.id * 5 + i);
    return { ...person, name: canSeeNames ? person.name : null };
  });
}
