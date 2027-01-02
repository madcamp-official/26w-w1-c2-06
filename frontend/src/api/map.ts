import type { PersonOnMap, Status } from "../features/map/mockData";
import type { Mood } from "../features/mood/moodList";
import type { Team } from "../features/people/profile";
import { request } from "./request";

// 내가 고른 것. 캠퍼스 밖이면 placeId가 null이에요.
export type MyChoice = {
  placeId: string | null;
  status: Status;
  mood: Mood | null;
};

// 나를 뺀 사람들과 서버에 저장된 내 상태. 서버의 classNo를 화면에서는 team이라고 불러요
export async function getMap() {
  const { others, me } = await request("GET", "/api/map");
  return {
    others: others.map(({ classNo, ...person }: { classNo: Team }) => ({
      ...person,
      team: classNo,
    })) as PersonOnMap[],
    me: me as MyChoice | null,
  };
}

// 지도가 바뀔 때마다 불러 줘요. 연결이 끊기면 브라우저가 알아서 다시 이어요.
// 돌려주는 함수를 부르면 그만 받아요
export function watchMap(onChange: () => void) {
  const live = new EventSource("/api/map/live");
  live.onopen = onChange; // 끊긴 사이에 바뀐 것도 받아요
  live.onmessage = onChange;
  return () => live.close();
}

// 빠르게 여러 번 눌러도 누른 순서대로 저장되게 한 줄로 세워요
let lastSave: Promise<unknown> = Promise.resolve();

export function saveMyStatus(choice: MyChoice) {
  const save = lastSave.then(() => request("PUT", "/api/me/status", choice));
  lastSave = save.catch(() => {});
  return save;
}
