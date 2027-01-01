const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// 컴퓨터의 시간대와 상관없이 한국 시간으로 계산하려고 9시간을 더한 뒤 getUTC...로 읽어요
function toKorea(time: number) {
  return new Date(time + 9 * HOUR);
}

// 1970년부터 며칠째인지. 두 날짜가 며칠 차이인지 셀 때 써요
function dayNumber(time: number) {
  return Math.floor((time + 9 * HOUR) / DAY);
}

// 가짜 데이터용: 오늘에서 며칠 떨어진 날의 시각을 만들어요
export function koreaTime(daysFromToday: number, hour: number, minute: number) {
  const day = dayNumber(Date.now()) + daysFromToday;
  const date = new Date(day * DAY + hour * HOUR + minute * 60 * 1000);
  return date.toISOString().slice(0, 19) + "+09:00";
}

// 오늘, 내일, 어제, 그 밖에는 12월 29일
export function formatDay(startAt: string) {
  const time = new Date(startAt).getTime();
  const diff = dayNumber(time) - dayNumber(Date.now());
  if (diff === 0) return "오늘";
  if (diff === 1) return "내일";
  if (diff === -1) return "어제";

  const date = toKorea(time);
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
}

function partOfDay(hour: number) {
  if (hour < 6) return "새벽";
  if (hour < 11) return "아침";
  if (hour < 12) return "오전";
  if (hour < 14) return "낮";
  if (hour < 18) return "오후";
  if (hour < 21) return "저녁";
  return "밤";
}

// 밤 11:00, 저녁 8:30
export function formatTime(startAt: string) {
  const date = toKorea(new Date(startAt).getTime());
  const hour = date.getUTCHours();
  const minute = String(date.getUTCMinutes()).padStart(2, "0");
  return `${partOfDay(hour)} ${hour % 12 || 12}:${minute}`;
}

// 입력 칸에서 쓰는 날짜와 시각 (한국 시간). 예: { day: "2027-01-01", clock: "23:00" }
export type DayAndClock = {
  day: string;
  clock: string; // 시각을 지우면 빈 글자가 돼요
};

export function toDayAndClock(time: number): DayAndClock {
  const text = toKorea(time).toISOString(); // 예: 2027-01-01T23:00:00.000Z
  return { day: text.slice(0, 10), clock: text.slice(11, 16) };
}

// 서버에 보내는 모양: 2027-01-01T23:00:00+09:00
export function toStartAt({ day, clock }: DayAndClock) {
  return `${day}T${clock}:00+09:00`;
}

// 오늘부터 며칠치 날짜. 예: ["2027-01-01", "2027-01-02", ...]
export function nextDays(now: number, count: number) {
  return Array.from(
    { length: count },
    (_, i) => toDayAndClock(now + i * DAY).day,
  );
}
