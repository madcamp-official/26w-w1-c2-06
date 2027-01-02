import { getMap } from "../../api/map";
import { getTimeOfDay } from "./useTimeOfDay";

type CampMap = Awaited<ReturnType<typeof getMap>>;
let firstMap: Promise<CampMap> | null = null;

// 누가 로그인했는지 기다리는 동안 지도와 지도 그림을 함께 받기 시작해요
export function preloadMap() {
  firstMap = getMap();
  firstMap.catch(() => {}); // 못 받았으면 useCampMap이 안내해요

  if (window.location.pathname === "/") {
    new Image().src = `/assets/map/map-${getTimeOfDay()}.webp`;
  }
}

// 처음 한 번은 미리 받은 지도를 쓰고, 그다음부터는 새로 받아요
export function takeFirstMap() {
  const map = firstMap ?? getMap();
  firstMap = null;
  return map;
}
