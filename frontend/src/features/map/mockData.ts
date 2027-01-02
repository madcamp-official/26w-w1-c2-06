import type { LatLng } from "../location/campusArea";
import type { Mood } from "../mood/moodList";
import type { PublicProfile } from "../people/profile";

// idle은 아직 안 골랐거나 시간이 지난 사람이에요. 글씨 없는 기본 캐릭터로 보여요
export type Status =
  | "study"
  | "sleep"
  | "eat"
  | "rest"
  | "off"
  | "exercise"
  | "game"
  | "clean"
  | "social"
  | "idle";

// 골라 보기에서 고른 값
export type Filter = Status | "all";

// 밤에 발밑이 빛나는 상태
export const glowingStatuses: Status[] = ["study"];

// 밤에 흐려지는 상태. 지도와 기록 탭이 같이 써요
export const dimmedStatuses: Status[] = ["sleep", "off"];

// 지도에 있는 사람 한 명. 서버가 나는 빼고 보내요
export type PersonOnMap = PublicProfile & {
  placeId: string;
  location?: LatLng | null; // 마지막으로 잡힌 위치. 없으면 건물 가운데에 서요
  status: Status;
  mood: Mood | null;
};

export function isVisible(status: Status, isNight: boolean, filter: Filter) {
  if (isNight && status === "sleep" && filter !== "sleep") return false;
  return filter === "all" || filter === status;
}

// 한 장소에서 지금 지도에 보이는 사람들
export function getVisiblePeople(
  others: PersonOnMap[],
  placeId: string,
  isNight: boolean,
  filter: Filter,
) {
  return others.filter(
    (person) =>
      person.placeId === placeId && isVisible(person.status, isNight, filter),
  );
}

// 캠프 전체의 상태별 인원
export function getTotalCounts(others: PersonOnMap[]) {
  const total: Record<Status, number> = {
    study: 0,
    sleep: 0,
    eat: 0,
    rest: 0,
    off: 0,
    exercise: 0,
    game: 0,
    clean: 0,
    social: 0,
    idle: 0,
  };
  for (const { status } of others) total[status] += 1;
  return total;
}
