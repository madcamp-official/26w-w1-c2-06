import type { Status } from "../map/mockData";
import { getMyImage } from "../status/characterImage";
import type { Meeting } from "./meeting";

// 참여한 사람에게 차례로 보여 줄 캐릭터
const characters = [
  "eat-1",
  "study-2",
  "off-1",
  "rest-1",
  "study-4",
  "eat-1",
  "study-6",
  "rest-1",
];

// 내가 앉은 자리. 만든 사람은 첫 자리, 참여한 사람은 마지막 자리, 참여 안 했으면 -1
export function getMySeat({ myRole, participantCount }: Meeting) {
  if (myRole === "host") return 0;
  return myRole === "member" ? participantCount - 1 : -1;
}

// 사람과 빈자리 그림을 차례대로 돌려줘요
export function getSeatImages(
  meeting: Meeting,
  seatCount: number,
  myStatus: Status,
  mySeat = getMySeat(meeting),
) {
  return Array.from({ length: seatCount }, (_, i) => {
    if (i === mySeat) return getMyImage(myStatus); // 나는 지금 내 상태로 보여요
    if (i < meeting.participantCount)
      return characters[(meeting.id * 3 + i) % characters.length];
    return i < meeting.minPeople ? "seat-needed" : "seat-optional"; // 진한 점선은 최소 인원까지
  });
}
