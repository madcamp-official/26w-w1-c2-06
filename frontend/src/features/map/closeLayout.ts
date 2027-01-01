import detail from "./detail-layout.json";
import type { Point } from "./mapPlaces";
import { textWidth } from "./textWidth";

// 가까이 볼 때(배율 3부터) 캐릭터 크기. 바꾸고 싶으면 0.5만 고치면 돼요
export function getCloseCharacter(zoom: number) {
  const ratio = (0.5 * detail.maxZoom) / zoom;
  return {
    width: detail.character.width * ratio,
    height: detail.character.height * ratio,
  };
}

// 가까이 볼 때(배율 3부터) 사람 사이 간격의 배율.
// 머리 위 말풍선과 발밑 이름표가 앞뒤, 옆 사람과 겹치지 않을 만큼 벌려요.
// 말풍선과 이름표는 확대해도 크기가 그대로라서, 멀리 볼수록 더 벌려야 해요
export function getCloseSpacing(zoom: number): Point {
  const labelHeight = 80; // 말풍선과 이름표를 합친 높이
  const rowGap = 17.6; // map-layout.json의 crowdSlots에서 앞뒤 줄 사이
  return {
    x: 5.2 / zoom,
    y: (getCloseCharacter(zoom).height + labelHeight / zoom) / rowGap,
  };
}

// 건물 이름이 사람(말풍선부터 이름표까지)에게 가려지는지
export function isNameCovered(
  { name, label }: { name: string; label: Point },
  people: Point[], // 사람마다 발밑 가운데
  labelScale: number,
  character: { width: number; height: number },
) {
  const { width, height } = character;
  const halfWidth = ((textWidth(name) + 16) * labelScale) / 2 + width / 2;
  const nameHeight = 22 * labelScale;

  return people.some(({ x, y }) => {
    const top = y - height - 28 * labelScale;
    const bottom = y + 42 * labelScale;
    return (
      Math.abs(x - label.x) < halfWidth &&
      label.y + nameHeight > top &&
      label.y < bottom
    );
  });
}
