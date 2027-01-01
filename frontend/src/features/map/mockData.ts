export type Status = "study" | "sleep" | "eat" | "rest" | "off";

// 밤에 발밑이 빛나는 상태
export const glowingStatuses: Status[] = ["study"];

// 서버가 생기기 전까지 쓰는 가짜 데이터: 건물별로 어떤 상태가 몇 명인지
export const mockCrowds: Record<string, Partial<Record<Status, number>>> = {
  "dorm-north": { sleep: 6, off: 1 },
  kaimaru: { eat: 6, study: 2 },
  n1: { study: 7, eat: 1, rest: 1 },
  gym: { rest: 3, off: 2, sleep: 1 },
  library: { study: 7, sleep: 1 },
  e3: { study: 7 },
  "dorm-west": { sleep: 3, rest: 1, off: 1 },
  pond: { rest: 3, off: 2, eat: 1 },
  field: { off: 4 },
};

// 지금 지도에 보이는 사람 수. 밤에는 자는 사람을 빼요.
export function getVisibleCounts(placeId: string, isNight: boolean) {
  const counts = { ...mockCrowds[placeId] };
  if (isNight) delete counts.sleep;
  return counts;
}
