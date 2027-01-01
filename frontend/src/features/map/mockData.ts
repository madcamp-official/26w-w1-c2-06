export type Status = "study" | "sleep" | "eat" | "rest" | "off";

// 골라 보기에서 고른 값
export type Filter = Status | "all";

// 밤에 발밑이 빛나는 상태
export const glowingStatuses: Status[] = ["study", "eat"];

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

export function isVisible(status: Status, isNight: boolean, filter: Filter) {
  // 밤에는 자는 사람을 숨기되, 자는중 필터를 선택하면 표시해요
  if (isNight && status === "sleep" && filter !== "sleep") return false;

  return filter === "all" || filter === status;
}

// 한 장소에서 지금 지도에 보이는 상태별 인원
export function getVisibleCounts(
  placeId: string,
  isNight: boolean,
  filter: Filter,
) {
  const counts = { ...mockCrowds[placeId] };
  for (const status of Object.keys(counts) as Status[]) {
    if (!isVisible(status, isNight, filter)) delete counts[status];
  }
  return counts;
}

// 캠프 전체의 상태별 인원
export function getTotalCounts() {
  const total: Record<Status, number> = {
    study: 0,
    sleep: 0,
    eat: 0,
    rest: 0,
    off: 0,
  };
  for (const counts of Object.values(mockCrowds)) {
    for (const status of Object.keys(counts) as Status[]) {
      total[status] += counts[status] ?? 0;
    }
  }
  return total;
}
