import type { LatLng } from "./campusArea";
import type { Point } from "../map/mapPlaces";

// 확대 지도는 실제 지도(OpenStreetMap)를 일정한 비율로 옮겨 그렸어요.
// 그래서 곱하고 빼기만 하면 위도와 경도가 지도 그림(1440 x 828)의 자리가 돼요
const LEFT_LNG = 127.354254; // 그림의 왼쪽 끝
const TOP_LAT = 36.377405; // 그림의 위쪽 끝
const PX_PER_LNG = 63_865;
const PX_PER_LAT = 58_850;

export function toMapPoint({ lat, lng }: LatLng) {
  return {
    x: (lng - LEFT_LNG) * PX_PER_LNG,
    y: (TOP_LAT - lat) * PX_PER_LAT,
  };
}

// 전체 지도는 주요 건물만 크게 그린 그림이라 건물이 실제 자리에서 조금씩 옮겨져 있어요.
// 그래서 가까운 건물이 옮겨진 만큼 사람도 같이 옮겨요
export type Shift = { from: Point; to: Point }; // 건물의 실제 자리와 그림 속 자리

export function shiftToDrawing(point: Point, shifts: Shift[]): Point {
  let x = 0;
  let y = 0;
  let total = 0;
  for (const { from, to } of shifts) {
    const distance = Math.hypot(point.x - from.x, point.y - from.y);
    const weight = 1 / Math.max(distance, 1) ** 3; // 가까운 건물일수록 많이 따라가요
    x += (to.x - from.x) * weight;
    y += (to.y - from.y) * weight;
    total += weight;
  }
  return { x: point.x + x / total, y: point.y + y / total };
}
