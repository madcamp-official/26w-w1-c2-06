import {
  formatDay,
  formatTime,
  toDayAndClock,
  toStartAt,
  type DayAndClock,
} from "./meetingTime";

const MINUTE = 60 * 1000;

export const CONFIRM_GAP = 10; // 확정 시간은 모임보다 최소 10분 전
export const TITLE_MAX = 20;
export const LOCATION_MAX = 50;
export const CONTENT_MAX = 500;
export const PEOPLE_MIN = 2;
export const PEOPLE_MAX = 10;

// 모임 만들기 화면에서 입력하는 값
export type MeetingForm = {
  title: string;
  content: string;
  location: string;
  start: DayAndClock;
  confirm: DayAndClock;
  minPeople: number;
  maxPeople: number;
};

// 올릴 수 없는 이유. field는 빨갛게 표시할 칸이에요
export type Problem = {
  field: "start" | "confirm" | "text";
  message: string;
};

const toTime = (value: DayAndClock) => new Date(toStartAt(value)).getTime();

// 직접 고르기 전의 확정 시간: 모임 30분 전. 모임이 너무 가까우면 10분 전
export function suggestConfirm(start: DayAndClock, now: number): DayAndClock {
  const startTime = toTime(start);
  const halfHourBefore = startTime - 30 * MINUTE;
  return toDayAndClock(
    halfHourBefore > now ? halfHourBefore : startTime - CONFIRM_GAP * MINUTE,
  );
}

// 처음 열었을 때의 값: 한 시간쯤 뒤의 정각이나 30분
export function createEmptyForm(now: number): MeetingForm {
  const halfHour = 30 * MINUTE;
  const start = toDayAndClock(
    Math.ceil((now + 60 * MINUTE) / halfHour) * halfHour,
  );
  return {
    title: "",
    content: "",
    location: "",
    start,
    confirm: suggestConfirm(start, now),
    minPeople: 3,
    maxPeople: 5,
  };
}

// 오늘이면 "밤 10:50", 다른 날이면 "내일 밤 10:50"
export function describeTime(value: DayAndClock) {
  const text = toStartAt(value);
  const day = formatDay(text);
  return day === "오늘" ? formatTime(text) : `${day} ${formatTime(text)}`;
}

// 고를 수 있는 가장 늦은 확정 시간
export function latestConfirm(start: DayAndClock): DayAndClock {
  return toDayAndClock(toTime(start) - CONFIRM_GAP * MINUTE);
}

// 아직 안 쓴 칸 이름을 모아요. 예: "제목, 장소를"
function findEmptyTexts(form: MeetingForm) {
  const names: string[] = [];
  if (!form.title.trim()) names.push("제목");
  if (!form.location.trim()) names.push("장소");
  if (!form.content.trim()) names.push("내용");
  if (names.length === 0) return null;
  return names.join(", ") + (names.at(-1) === "장소" ? "를" : "을");
}

// 올려도 되면 null, 아니면 첫 번째 이유를 돌려줘요
export function findProblem(form: MeetingForm, now: number): Problem | null {
  const { start, confirm } = form;

  if (!start.clock)
    return { field: "start", message: "모임 시간을 골라 주세요." };

  const latest = toTime(start) - CONFIRM_GAP * MINUTE;
  if (latest <= now)
    return {
      field: "start",
      message: `모임 시간은 지금부터 ${CONFIRM_GAP}분 뒤보다 늦어야 해요.`,
    };

  if (!confirm.clock || toTime(confirm) > latest || toTime(confirm) <= now)
    return {
      field: "confirm",
      message: "확정 시간을 고치면 모임을 올릴 수 있어요.",
    };

  const emptyTexts = findEmptyTexts(form);
  if (emptyTexts)
    return {
      field: "text",
      message: `${emptyTexts} 쓰면 모임을 올릴 수 있어요.`,
    };

  return null;
}

// 확정 시간 옆에 보여 주는 두 줄
export function getConfirmHint(
  form: MeetingForm,
  problem: Problem | null,
  now: number,
): [string, string] {
  if (problem?.field === "start")
    return ["모임 시간을 먼저 골라 주세요.", "그다음 확정 시간을 정해요."];

  const latest = describeTime(latestConfirm(form.start));
  if (problem?.field !== "confirm")
    return ["이때 모인 인원으로 모임이 확정돼요.", `${latest}까지 고를 수 있어요.`];

  if (!form.confirm.clock)
    return ["확정 시간을 골라 주세요.", `${latest}까지 고를 수 있어요.`];
  if (toTime(form.confirm) <= now)
    return ["이미 지난 시간이에요.", "지금보다 뒤로 골라 주세요."];
  return [
    `모임 ${CONFIRM_GAP}분 전까지만 정할 수 있어요.`,
    `${latest}이나 그 전으로 골라 주세요.`,
  ];
}
