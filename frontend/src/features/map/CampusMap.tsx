import layout from "./map-layout.json";
import CharacterGroup from "./CharacterGroup";
import MyCharacter from "./MyCharacter";
import type { Status } from "./mockData";

type Props = {
  myStatus: Status;
};

export default function CampusMap({ myStatus }: Props) {
  const { width, height } = layout.map;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{
        width: "100%",
        height: "auto",
        display: "block",
      }}
      role="img"
      aria-label="KAIST 캠퍼스 지도"
    >
      {/* 지도 배경 */}
      <image href="/assets/map/map-day.webp" width={width} height={height} />

      {/* 건물 주변 캐릭터 */}
      {layout.places.map((place) => (
        <CharacterGroup key={place.id} place={place} />
      ))}

      {/* 건물 이름표 */}
      {layout.places.map((place) => {
        const labelWidth = place.name.length * 15 + 24;

        return (
          <g
            key={place.id}
            transform={`translate(${place.label.x}, ${place.label.y})`}
          >
            <rect
              x={-labelWidth / 2}
              y={0}
              width={labelWidth}
              height={28}
              rx={8}
              fill="#ffffff"
              stroke="#2b2a26"
              strokeWidth={1.5}
            />

            <text
              x={0}
              y={15}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={15}
              fontWeight={700}
              fill="#2b2a26"
            >
              {place.name}
            </text>
          </g>
        );
      })}

      {/* 내 캐릭터 */}
      <MyCharacter status={myStatus} />
    </svg>
  );
}
