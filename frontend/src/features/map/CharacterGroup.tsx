import Glow from "./Glow";
import MoodBadge from "../mood/MoodBadge";
import NamePlate from "../people/NamePlate";
import { statusLabels } from "../status/statusList";
import layout from "./map-layout.json";
import type { Point } from "./mapPlaces";
import {
  glowingStatuses,
  isVisible,
  type Filter,
  type PersonOnMap,
  type Status,
} from "./mockData";
import { textWidth } from "./textWidth";

const variants: Record<Status, number> = {
  study: 6,
  sleep: 3,
  eat: 6,
  rest: 3,
  off: 3,
  idle: 1,
};

type Props = {
  others: PersonOnMap[];
  placeId: string;
  crowd: Point;
  size: { width: number; height: number }; // 캐릭터 한 명의 크기
  spacing: Point; // 사람 사이 간격의 배율
  bubbleScale: number | null; // null이면 말풍선과 이름표를 숨겨요
  isNight: boolean;
  filter: Filter;
};

export default function CharacterGroup({
  others,
  placeId,
  crowd,
  size,
  spacing,
  bubbleScale,
  isNight,
  filter,
}: Props) {
  // 골라 보기나 밤낮이 바뀌어도 같은 그림이게, 가리기 전의 순서로 그림을 정해요
  const people = others
    .filter((person) => person.placeId === placeId)
    .map((person, _, here) => {
      const sameStatus = here.filter(({ status }) => status === person.status);
      const i = sameStatus.indexOf(person);
      return {
        ...person,
        image: `${person.status}-${(i % variants[person.status]) + 1}`,
      };
    })
    .filter(({ status }) => isVisible(status, isNight, filter));

  const characters = people
    .slice(0, layout.crowdSlots.length)
    .map((person, i) => ({
      ...person,
      id: i,
      x: crowd.x + layout.crowdSlots[i].x * spacing.x,
      y: crowd.y + layout.crowdSlots[i].y * spacing.y,
    }))
    .sort((a, b) => a.y - b.y); // 아래쪽 사람이 앞에 오게

  const { width, height } = size;

  return (
    <g style={{ pointerEvents: "none" }}>
      {/* 발밑 빛을 먼저 모두 그려야 사람을 덮지 않아요 */}
      {isNight &&
        characters
          .filter(({ status }) => glowingStatuses.includes(status))
          .map(({ id, x, y }) => <Glow key={id} x={x} y={y} size={size} />)}

      {characters.map(({ id, image, status, x, y }) => {
        const text = statusLabels[status];
        const bubbleWidth = textWidth(text) + 16;

        return (
          <g key={id} transform={`translate(${x} ${y})`}>
            <image
              href={`/assets/characters/${image}.svg`}
              x={-width / 2}
              y={-height}
              width={width}
              height={height}
              preserveAspectRatio="xMidYMax meet"
              opacity={
                isNight && (status === "off" || status === "idle") ? 0.55 : 1
              }
            />
            {bubbleScale !== null && text && (
              <g
                transform={`translate(0 ${-height}) scale(${bubbleScale}) translate(0 -26)`}
              >
                <rect
                  x={-bubbleWidth / 2}
                  width={bubbleWidth}
                  height={22}
                  rx={11}
                  fill="#ffffff"
                  stroke="#2b2a26"
                  strokeWidth={1.4}
                />
                <text
                  y={12}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={14}
                  fontWeight={600}
                  fill="#2b2a26"
                >
                  {text}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* 이름표는 사람을 다 그린 뒤에 그려야 가려지지 않아요 */}
      {bubbleScale !== null &&
        characters.map(({ id, team, nickname, x, y }) => (
          <g key={id} transform={`translate(${x} ${y})`}>
            <NamePlate person={{ team, nickname }} scale={bubbleScale} />
          </g>
        ))}

      {/* 이모티콘은 맨 마지막에 그려야 앞사람에게 가려지지 않아요 */}
      {characters.map(
        ({ id, mood, x, y }) =>
          mood && (
            <g key={id} transform={`translate(${x} ${y})`}>
              <MoodBadge mood={mood} characterSize={size} ratio={0.5} />
            </g>
          ),
      )}
    </g>
  );
}
