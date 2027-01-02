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

// 방금 바뀐 사람. 캠퍼스 밖으로 나갔으면 placeId가 null이에요
export type ChangedPerson = Omit<PersonOnMap, "placeId"> & {
  placeId: string | null;
};

// 한 사람이 바뀌면 onPerson을, 지도를 통째로 다시 받아야 하면 onChange를 불러 줘요.
// 연결이 끊기면 브라우저가 알아서 다시 이어요. 돌려주는 함수를 부르면 그만 받아요
export function watchMap(
  onChange: () => void,
  onPerson: (person: ChangedPerson) => void,
) {
  const live = new EventSource("/api/map/live");
  live.addEventListener("person", (event) => {
    const { classNo, ...person } = JSON.parse(event.data);
    onPerson({ ...person, team: classNo });
  });
  // 모임 알림도 같은 연결로 와요. 모임 화면(watchMeetings)에 전해 줘요
  live.addEventListener("meetings", () =>
    window.dispatchEvent(new Event("meetings-changed")),
  );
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
