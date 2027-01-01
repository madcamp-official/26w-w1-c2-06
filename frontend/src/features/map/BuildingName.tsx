import type { Point } from "./mapPlaces";
import { textWidth } from "./textWidth";

type Props = {
  name: string;
  label: Point;
  scale: number;
};

// 확대했을 때 보이는 건물 이름. 누를 수는 없어요.
export default function BuildingName({ name, label, scale }: Props) {
  const width = textWidth(name) + 16;

  return (
    <g
      transform={`translate(${label.x} ${label.y}) scale(${scale})`}
      style={{ pointerEvents: "none" }}
    >
      <rect
        x={-width / 2}
        width={width}
        height={22}
        rx={11}
        fill="var(--label)"
        fillOpacity={0.94}
        stroke="var(--line)"
        strokeWidth={1.2}
      />
      <text
        y={12}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={14}
        fontWeight={600}
        fill="var(--text)"
      >
        {name}
      </text>
    </g>
  );
}
