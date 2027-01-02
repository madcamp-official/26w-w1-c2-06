import { moveIntoCampus, type LatLng } from "../location/campusArea";
import { placeSpots } from "../location/nearestPlace";
import { shiftToDrawing, toMapPoint } from "../location/toMapPoint";
import detail from "./detail-layout.json";
import layout from "./map-layout.json";

export type Point = { x: number; y: number };

// 전체 지도에서 캐릭터 한 명의 크기
export const overviewCharacter = { width: 42, height: 45 };

// 모여 있는 사람끼리 떨어질 거리. 살짝 겹쳐 보여요
export function getCrowdGap(size: { width: number; height: number }): Point {
  return { x: size.width * 0.55, y: size.height * 0.38 };
}

// 지도 위의 장소 하나. 전체 지도와 확대 지도가 같은 모양의 데이터를 써요.
export type MapPlace = {
  id: string;
  name: string;
  label: Point; // 이름표의 위쪽 가운데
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

// 장소의 실제 자리. 여러 동이면 가운데예요
const placeCenters: Record<string, Point> = Object.fromEntries(
  Object.entries(placeSpots).map(([id, spots]) => {
    const points = spots.map(([lat, lng]) => toMapPoint({ lat, lng }));
    return [
      id,
      {
        x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
        y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
      },
    ];
  }),
);

// 전체 지도: 주요 건물 9곳
export const overviewPlaces: MapPlace[] = layout.places;

// 확대 지도: 같은 9곳을 실제 건물 위치로 옮긴 것
export const detailPlaces: MapPlace[] = layout.places.map(({ id, name }) => {
  const buildings = detail.buildings.filter((b) =>
    buildingIds[id].includes(b.id),
  );
  // 여러 동이 모인 기숙사는 가운데에 이름표를 달아요
  const label = buildings.length > 1 ? placeCenters[id] : buildings[0].label;
  return { id, name, label };
});

// 전체 지도에서 건물이 실제 자리에서 얼마나 옮겨졌는지
const shifts = layout.places.map(({ id, label }) => ({
  from: placeCenters[id],
  to: { x: label.x, y: label.y - 12 }, // 이름표 바로 위, 건물의 문 앞이에요
}));

// 한 사람이 설 자리. 정확한 위치를 아직 모르는 사람은 건물 가운데에 서요
export function getSpot(
  location: LatLng | null,
  placeId: string,
  isDetail: boolean,
): Point {
  const point = location
    ? toMapPoint(moveIntoCampus(location))
    : placeCenters[placeId];
  return isDetail ? point : shiftToDrawing(point, shifts);
}

// 확대했을 때 이름만 보여 주는 나머지 건물들
const singleIds = Object.values(buildingIds)
  .filter((ids) => ids.length === 1)
  .flat();
export const otherBuildings = detail.buildings.filter(
  (b) => !singleIds.includes(b.id),
);
