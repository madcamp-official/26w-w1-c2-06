import Glow from "./Glow";
import { statusLabels } from "../status/statusList";
import type { Point } from "./mapPlaces";
import { glowingStatuses, type Status } from "./mockData";

type Props = {
  status: Status;
  position: Point; // 발밑 가운데 좌표
  size: { width: number; height: number };
  bubbleScale: number;
  isNight: boolean;
};

export default function MyCharacter({
  status,
  position,
  size,
  bubbleScale,
  isNight,
}: Props) {
  const { width, height } = size;
  const text = `나 · ${statusLabels[status]}`;
  const bubbleWidth = 108;
  const bubbleHeight = 30;
  const isAsleep = isNight && (status === "sleep" || status === "off"); // 밤에 자는 나는 나에게만 흐리게 보여요

  return (
    <g
      className="my-character"
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      {isNight && glowingStatuses.includes(status) && (
        <Glow x={0} y={0} size={size} />
      )}
      <image
        href={`/assets/characters/${status}-1.svg`}
        x={-width / 2}
        y={-height}
        width={width}
        height={height}
        opacity={isAsleep ? 0.55 : 1}
      />

      {/* 머리 위 말풍선. 확대해도 글자 크기가 그대로예요 */}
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
    </g>
  );
}
