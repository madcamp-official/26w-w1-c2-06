import type { Count } from "../../api/records";
import layout from "../map/map-layout.json";
import { isVisible, type Status } from "../map/mockData";
import { statusList } from "../status/statusList";

export type Hour = {
  counts: Record<string, number>; // 건물마다 지도에 보이는 사람 수
  spots: Record<string, Status[]>; // 건물마다 첫 번째 자리부터 선 사람의 상태
  total: Record<Status, number>; // 캠프 전체의 상태별 사람 수
};

// 한 시간 전과 상태가 같은 자리는 그대로 두고, 나머지 사람을 빈자리에 세워요
function seat(people: Status[], before: Status[]) {
  const left = [...people];
  const seats = people.map((_, i) => {
    const same = left.indexOf(before[i]);
    return same < 0 ? null : left.splice(same, 1)[0];
  });
  return seats.map((status) => status ?? left.shift()!);
}

// 서버가 준 사람 수를 시간마다 화면에 그릴 모양으로 바꿔요
export function toHours(record: Count[][]): Hour[] {
  const hours: Hour[] = [];
  record.forEach((all, hour) => {
    // 지도 탭처럼 밤에는 자는 사람을 지도에서 숨겨요
    const isNight = hour < 5 || hour >= 19;
    const counts: Hour["counts"] = {};
    const spots: Hour["spots"] = {};

    for (const { id } of layout.places) {
      const here = all.filter(
        ({ placeId, status }) =>
          placeId === id && isVisible(status, isNight, "all"),
      );
      counts[id] = here.reduce((sum, { count }) => sum + count, 0);
      const people = here.flatMap(({ status, count }) =>
        Array<Status>(count).fill(status),
      );
      spots[id] = seat(people, hours[hour - 1]?.spots[id] ?? []);
    }

    const total = Object.fromEntries(
      statusList.map((status) => [
        status,
        all
          .filter((row) => row.status === status)
          .reduce((sum, { count }) => sum + count, 0),
      ]),
    ) as Hour["total"];
    hours.push({ counts, spots, total });
  });
  return hours;
}

const noCounts = Object.fromEntries(
  statusList.map((status) => [status, 0]),
) as Hour["total"];

// 아직 기록을 못 받았을 때 그리는 빈 지도
export const emptyHour: Hour = { counts: {}, spots: {}, total: noCounts };
