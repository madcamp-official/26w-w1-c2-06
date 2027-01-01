import detail from "./detail-layout.json";
import layout from "./map-layout.json";

export type Point = { x: number; y: number };
type Box = Point & { width: number; height: number };

// 지도 위의 장소 하나. 전체 지도와 확대 지도가 같은 모양의 데이터를 써요.
export type MapPlace = {
  id: string;
  name: string;
  areas: Box[]; // 클릭할 수 있는 건물 영역
  label: Point; // 이름표의 위쪽 가운데
  crowd: Point; // 사람 무리의 기준점
  me: Point; // 내 캐릭터의 발밑 가운데
};

// 확대 지도에서 장소마다 어떤 건물이 들어가는지 (기숙사는 여러 동)
const buildingIds: Record<string, string[]> = {
  "dorm-north": ["n14", "n16", "n17", "n18", "n19", "n20", "n21"],
  n1: ["n1"],
  kaimaru: ["n11"],
  gym: ["n3"],
  library: ["e9"],
  e3: ["e3"],
  field: ["e17"],
  "dorm-west": ["w4-1", "w4-2", "w4-3", "w4-4"],
  pond: ["pond"],
};

// 자동으로 정한 자리가 이름표나 다른 건물과 겹치는 곳만 직접 정해요
const overviewMySpots: Record<string, Point> = {
  kaimaru: { x: 415, y: 270 },
  gym: { x: 362, y: 394 },
  pond: { x: 430, y: 614 },
};
const detailMySpots: Record<string, Point> = {
  n1: { x: 793, y: 214 },
  "dorm-north": { x: 160, y: 178 },
  "dorm-west": { x: 318, y: 660 },
  field: { x: 950, y: 476 },
};
const detailCrowdSpots: Record<string, Point> = {
  e3: { x: 726, y: 608 },
};

// 사람 무리의 반대쪽, 건물 옆자리
function besideBuilding(building: Box, crowd: Point, gap: number): Point {
  const crowdIsRight = crowd.x > building.x + building.width / 2;
  return {
    x: crowdIsRight ? building.x - gap : building.x + building.width + gap,
    y: building.y + building.height,
  };
}

// 전체 지도: 주요 건물 9곳
export const overviewPlaces: MapPlace[] = layout.places.map((place) => ({
  id: place.id,
  name: place.name,
  areas: [place.building],
  label: place.label,
  crowd: place.crowd,
  me:
    overviewMySpots[place.id] ??
    besideBuilding(place.building, place.crowd, 30),
}));

// 확대 지도: 같은 9곳을 실제 건물 위치로 옮긴 것
export const detailPlaces: MapPlace[] = layout.places.map((place) => {
  const ids = buildingIds[place.id];
  const buildings = detail.buildings.filter((b) => ids.includes(b.id));
  const crowd =
    detailCrowdSpots[place.id] ??
    detail.crowds.find((c) => c.id === place.id) ??
    place.crowd;
  const isGroup = buildings.length > 1;

  return {
    id: place.id,
    name: place.name,
    areas: buildings.map((b) => b.box),
    // 여러 동이 모인 기숙사는 사람 무리 바로 아래에 이름표를 달아요
    label: isGroup ? { x: crowd.x, y: crowd.y + 3 } : buildings[0].label,
    crowd,
    me: detailMySpots[place.id] ?? besideBuilding(buildings[0].box, crowd, 14),
  };
});
// 이름표가 바로 아래 건물의 클릭 영역에 덮이지 않게, 위쪽 건물을 나중에 그려요
detailPlaces.sort((a, b) => b.label.y - a.label.y);

// 배율 3부터는 말풍선과 이름표까지 보여서 자리가 더 필요해요.
// 건물이나 다른 무리와 겹치는 곳만 무리를 옮겨요
const closeShifts: Record<string, Point> = {
  "dorm-north": { x: -76, y: -20 },
  n1: { x: -9, y: 3 },
  kaimaru: { x: -52, y: 16 },
  gym: { x: 20, y: 3 },
  e3: { x: -7, y: 6 },
  pond: { x: 26, y: 7 },
};
// 내 캐릭터가 다른 사람이나 이름표와 겹치는 곳
const closeMyShifts: Record<string, Point> = {
  "dorm-north": { x: 78, y: -75 },
  kaimaru: { x: 0, y: -5 },
  e3: { x: -7, y: 0 },
};
const noShift: Point = { x: 0, y: 0 };

function move(point: Point, shift: Point = noShift): Point {
  return { x: point.x + shift.x, y: point.y + shift.y };
}

// 가까이 본 지도: 확대 지도에서 사람 자리만 옮긴 것
export const closePlaces: MapPlace[] = detailPlaces.map((place) => {
  const crowd = move(place.crowd, closeShifts[place.id]);
  const me = move(place.me, closeMyShifts[place.id]);
  // 기숙사 이름표는 무리 바로 아래라서, 사람 이름표만큼 더 내려요
  const label =
    place.areas.length > 1 ? { x: crowd.x, y: crowd.y + 13 } : place.label;
  return { ...place, crowd, label, me };
});

// 확대했을 때 이름만 보여 주는 나머지 건물들
const singleIds = Object.values(buildingIds)
  .filter((ids) => ids.length === 1)
  .flat();
export const otherBuildings = detail.buildings.filter(
  (b) => !singleIds.includes(b.id),
);
