import Glow from "./Glow";
import MoodBadge from "../mood/MoodBadge";
import type { Mood } from "../mood/moodList";
import NamePlate from "../people/NamePlate";
import type { Me } from "../people/profile";
import { getMyImage } from "../status/characterImage";
import { statusLabels } from "../status/statusList";
import type { Point } from "./mapPlaces";
import { glowingStatuses, type Status } from "./mockData";

type Props = {
  me: Me;
  status: Status;
  mood: Mood | null;
  position: Point;
  size: { width: number; height: number };
  bubbleScale: number;
  isNight: boolean;
  showName: boolean;
};

export default function MyCharacter({
  me,
  status,
  mood,
  position,
  size,
  bubbleScale,
  isNight,
  showName,
}: Props) {
  const { width, height } = size;
  const text = `나 · ${statusLabels[status]}`;
  const bubbleWidth = 108;
  const bubbleHeight = 30;

  // 밤에는 자는중, Day off, 기본 캐릭터를 반투명하게 표시
  const isAsleep =
    isNight && (status === "sleep" || status === "off" || status === "idle");

  return (
    <g
      className="my-character"
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      {isNight && glowingStatuses.includes(status) && (
        <Glow x={0} y={0} size={size} />
      )}

      <image
        href={`/assets/characters/${getMyImage(status)}.svg`}
        x={-width / 2}
        y={-height}
        width={width}
        height={height}
        opacity={isAsleep ? 0.55 : 1}
      />

      {/* 발밑 이름표 */}
      {showName && <NamePlate person={me} scale={bubbleScale} isMine />}

      {/* 기분 이모티콘 */}
      {mood && <MoodBadge mood={mood} characterSize={size} ratio={0.7} />}

      {/* 머리 위 말풍선. 기본 캐릭터는 글씨 없이 나를 가리키는 화살표만 보여요 */}
      {status === "idle" ? (
        <path
          transform={`translate(0 ${-height}) scale(${bubbleScale})`}
          d="M-9 -20 H9 L0 -7 Z"
          fill="#ffe27a"
          stroke="#2b2a26"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      ) : (
        <g
          transform={`translate(0 ${-height}) scale(${bubbleScale}) translate(0 ${-14 - bubbleHeight})`}
        >
          <rect
            x={-bubbleWidth / 2}
            width={bubbleWidth}
            height={bubbleHeight}
            rx={15}
            fill="#ffe27a"
            stroke="#2b2a26"
            strokeWidth={1.5}
          />

          <path
            d={`M-6 ${bubbleHeight - 1} L0 ${bubbleHeight + 7} L6 ${bubbleHeight - 1}`}
            fill="#ffe27a"
            stroke="#2b2a26"
            strokeWidth={1.5}
          />

          <text
            y={bubbleHeight / 2 + 1}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={15}
            fontWeight={700}
            fill="#2b2a26"
          >
            {text}
          </text>
        </g>
      )}
    </g>
  );
}
