import { getMeetingStatus } from "./meetingStatus";
import { formatDay, formatTime } from "./meetingTime";
import { isPast, type Meeting } from "./mockMeetings";

export type MeetingMessage = {
  tone: "good" | "need" | "bad"; // 초록, 주황, 빨강
  title: string;
  detail?: string;
};

// 오늘이면 "밤 10:30", 다른 날이면 "내일 밤 10:30"
function describeConfirm(confirmAt: string) {
  const day = formatDay(confirmAt);
  const time = formatTime(confirmAt);
  return day === "오늘" ? time : `${day} ${time}`;
}

// 모임 보기 화면의 버튼 위에 보여 주는 글
export function getMeetingMessage(meeting: Meeting): MeetingMessage {
  const { participantCount, minPeople, maxPeople, confirmAt, myRole } = meeting;
  const status = getMeetingStatus(meeting);

  if (status === "canceled")
    return {
      tone: "bad",
      title: `확정 시간까지 ${participantCount}명만 모여서 무산됐어요`,
    };
  if (isPast(meeting))
    return { tone: "good", title: `${participantCount}명이 함께했어요` };
  if (status === "confirmed")
    return {
      tone: "good",
      title: `${participantCount}명으로 확정됐어요`,
      detail: myRole
        ? "이제 같이 하는 사람끼리 이름이 보여요"
        : "확정 시간이 지나 모집이 끝났어요",
    };

  // 여기부터는 모집 중
  const detail = `${describeConfirm(confirmAt)}에 모인 인원으로 확정돼요`;
  const joined = myRole === "member" ? "참여했어요! " : "";
  const needed = minPeople - participantCount;
  const left = maxPeople - participantCount;

  if (needed > 0)
    return {
      tone: "need",
      title: `${joined}${needed}명이 더 모이면 진행돼요`,
      detail,
    };
  if (joined)
    return {
      tone: "good",
      title: `${joined}${participantCount}명이 모여서 진행돼요`,
      detail,
    };
  return {
    tone: "good",
    title: `최소 인원이 모여서 진행돼요. ${left > 0 ? `${left}자리 남았어요` : "자리가 다 찼어요"}`,
    detail,
  };
}
