import type { Meeting } from "./mockMeetings";

export type MeetingStatus = "recruiting" | "confirmed" | "canceled"; // 모집 중, 확정, 무산

// 확정 시간이 되면 모인 사람 수로 확정과 무산이 정해져요
export function getMeetingStatus(meeting: Meeting): MeetingStatus {
  if (new Date(meeting.confirmAt).getTime() > Date.now()) return "recruiting";
  return meeting.participantCount >= meeting.minPeople
    ? "confirmed"
    : "canceled";
}
