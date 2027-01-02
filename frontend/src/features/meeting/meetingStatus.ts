import type { Meeting } from "./meeting";

export type MeetingStatus = "recruiting" | "confirmed" | "canceled"; // 모집 중, 확정, 무산

// 확정 시간이 되면 모인 사람 수로 확정과 무산이 정해져요
export function getMeetingStatus(meeting: Meeting): MeetingStatus {
  if (new Date(meeting.confirmAt).getTime() > Date.now()) return "recruiting";
  return meeting.participantCount >= meeting.minPeople
    ? "confirmed"
    : "canceled";
}

// 끝난 모임: 시작 시간이 지났거나, 확정 시간에 인원이 모자라 무산된 모임
export function isPast(meeting: Meeting) {
  return (
    new Date(meeting.startAt).getTime() <= Date.now() ||
    getMeetingStatus(meeting) === "canceled"
  );
}
