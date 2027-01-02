import Glow from "./Glow";
import MoodBadge from "../mood/MoodBadge";
import NamePlate from "../people/NamePlate";
import { statusLabels } from "../status/statusList";
import type { Point } from "./mapPlaces";
import { glowingStatuses, type PersonOnMap } from "./mockData";
import { textWidth } from "./textWidth";

// 설 자리까지 정해진 사람
export type PlacedPerson = PersonOnMap & Point & { image: string };

type Props = {
  characters: PlacedPerson[]; // 뒤에 있는 사람부터
  size: { width: number; height: number }; // 캐릭터 한 명의 크기
  bubbleScale: number | null; // null이면 말풍선과 이름표를 숨겨요
  isNight: boolean;
};

export default function CharacterGroup({
  characters,
  size,
  bubbleScale,
  isNight,
}: Props) {
  const { width, height } = size;

  return (
    <g style={{ pointerEvents: "none" }}>
      {/* 발밑 빛을 먼저 모두 그려야 사람을 덮지 않아요 */}
      {isNight &&
        characters
          .filter(({ status }) => glowingStatuses.includes(status))
          .map(({ nickname, x, y }) => (
            <Glow key={nickname} x={x} y={y} size={size} />
          ))}

      {characters.map(({ nickname, image, status, x, y }) => {
        const text = statusLabels[status];
        const bubbleWidth = textWidth(text) + 16;

        return (
          <g
            key={nickname}
            className="character"
            style={{ transform: `translate(${x}px, ${y}px)` }}
          >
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
        characters.map(({ team, nickname, x, y }) => (
          <g
            key={nickname}
            className="character"
            style={{ transform: `translate(${x}px, ${y}px)` }}
          >
            <NamePlate person={{ team, nickname }} scale={bubbleScale} />
          </g>
        ))}

      {/* 이모티콘은 맨 마지막에 그려야 앞사람에게 가려지지 않아요 */}
      {characters.map(
        ({ nickname, mood, x, y }) =>
          mood && (
            <g
              key={nickname}
              className="character"
              style={{ transform: `translate(${x}px, ${y}px)` }}
            >
              <MoodBadge mood={mood} characterSize={size} ratio={0.5} />
            </g>
          ),
      )}
    </g>
  );
}
