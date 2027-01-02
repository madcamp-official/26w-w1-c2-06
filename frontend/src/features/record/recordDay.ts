import { toDayAndClock } from "../meeting/meetingTime";

const DAY = 24 * 60 * 60 * 1000;

// 날짜는 모두 "2027-01-02" 모양의 글자예요. 글자끼리 크기를 비교하면 앞뒤를 알 수 있어요
export function getToday() {
  return toDayAndClock(Date.now()).day;
}

export function addDays(day: string, count: number) {
  return new Date(Date.parse(day) + count * DAY).toISOString().slice(0, 10);
}

// 일요일은 0, 토요일은 6
export function getWeekday(day: string) {
  return new Date(day).getUTCDay();
}

// 1월 2일
export function formatRecordDay(day: string) {
  const [, month, date] = day.split("-").map(Number);
  return `${month}월 ${date}일`;
}

export const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
