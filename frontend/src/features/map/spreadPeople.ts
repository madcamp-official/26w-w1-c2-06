import type { Point } from "./mapPlaces";

const ROUNDS = 60; // 밀어내기를 되풀이하는 횟수

// 사람들이 겹치지 않게 조금씩 밀어내요. 떨어져 있는 사람은 실제 자리 그대로예요.
// gap: 옆 사람, 앞뒤 사람과 떨어질 거리. fixedIndex: 밀리지 않을 사람(나)
export function spreadPeople(points: Point[], gap: Point, fixedIndex: number) {
  // 거리를 재기 쉽게 gap을 1로 바꿔서 계산해요.
  // 똑같은 자리에 있는 사람도 밀어낼 방향이 생기게 아주 조금씩 다르게 놓아요
  const spots = points.map(({ x, y }, i) => ({
    x: x / gap.x + Math.cos(i * 2.4) * 0.01,
    y: y / gap.y + Math.sin(i * 2.4) * 0.01,
  }));

  for (let round = 0; round < ROUNDS; round++) {
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        const a = spots[i];
        const b = spots[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= 1 || distance === 0) continue;

        // 둘이 반씩 물러나요. 한쪽이 나면 다른 쪽이 다 물러나요
        const push = (1 - distance) / distance;
        const aShare = i === fixedIndex ? 0 : j === fixedIndex ? 1 : 0.5;
        a.x -= dx * push * aShare;
        a.y -= dy * push * aShare;
        b.x += dx * push * (1 - aShare);
        b.y += dy * push * (1 - aShare);
      }
    }
  }

  return spots.map(({ x, y }, i) =>
    i === fixedIndex ? points[i] : { x: x * gap.x, y: y * gap.y },
  );
}
