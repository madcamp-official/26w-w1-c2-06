import layout from "./map-layout.json";
import { mockCrowds, type Status } from "./mockData";

const variants: Record<Status, number> = {
  study: 6,
  sleep: 3,
  eat: 6,
  rest: 3,
  off: 3,
};

type Props = {
  place: (typeof layout.places)[number];
};

export default function CharacterGroup({ place }: Props) {
  const crowd = mockCrowds[place.id] ?? {};

  const people = (Object.keys(crowd) as Status[]).flatMap((status) =>
    Array.from(
      { length: crowd[status] ?? 0 },
      (_, i) => `${status}-${(i % variants[status]) + 1}`,
    ),
  );

  const characters = people
    .slice(0, layout.crowdSlots.length)
    .map((name, i) => ({
      name,
      id: i,
      x: place.crowd.x + layout.crowdSlots[i].x,
      y: place.crowd.y + layout.crowdSlots[i].y,
    }))
    .sort((a, b) => a.y - b.y);

  const { width, height } = layout.character;

  return (
    <g style={{ pointerEvents: "none" }}>
      {characters.map((character) => (
        <image
          key={character.id}
          href={`/assets/characters/${character.name}.svg`}
          x={character.x - width / 2}
          y={character.y - height}
          width={width}
          height={height}
          preserveAspectRatio="xMidYMax meet"
        />
      ))}
    </g>
  );
}
