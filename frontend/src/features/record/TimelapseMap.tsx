import { useEffect, useRef, useState } from "react";
import Glow, { GlowGradient } from "../map/Glow";
import PlaceLabel from "../map/PlaceLabel";
import layout from "../map/map-layout.json";
import {
  getCrowdGap,
  getSpot,
  overviewCharacter as size,
  overviewPlaces,
} from "../map/mapPlaces";
import { dimmedStatuses, glowingStatuses, type Status } from "../map/mockData";
import { spreadPeople } from "../map/spreadPeople";
import { getImage } from "../status/characterImage";
import type { Hour } from "./recordHours";
import { clamp, DAY_SKY, ease, getNight, NIGHT_SKY } from "./sky";

type Props = {
  time: number; // 0~24
  now: Hour;
  next: Hour; // 한 시간 뒤
};

const { width, height } = layout.map;
const sky = { x: -3000, y: -1000, width: 8000, height: 8000 };

// 사람이 아무리 많아도 자리가 모자라지 않을 만큼. 캠프는 60명쯤이에요
const MAX_PEOPLE = 80;

// 가운데에서 가까운 차례로 줄 세운 자리들. 지도 탭과 같은 방법으로 서로 밀어내요
const crowdSlots = spreadPeople(
  Array(MAX_PEOPLE).fill({ x: 0, y: 0 }),
  getCrowdGap(size),
  0,
).sort((a, b) => Math.hypot(a.x, a.y * 1.4) - Math.hypot(b.x, b.y * 1.4));

// 나타날 때 살짝 커졌다가 제 크기가 돼요. 0이면 안 보이고 1이면 다 나타난 거예요
function pop(ratio: number) {
  const x = ratio - 1;
  return 1 + 2.6 * x ** 3 + 1.6 * x ** 2;
}

// 한 자리의 사람이 지금 어떤 상태이고 얼마나 크게 보이는지
function getPerson(
  now: Status | undefined,
  next: Status | undefined,
  progress: number,
) {
  if (now === next) return { status: now, scale: 1 };
  const status = progress < 0.5 ? now : next;
  if (now && next) {
    return { status, scale: 1 - 0.28 * Math.sin(Math.PI * progress) };
  }
  if (next) return { status, scale: pop(progress * 2 - 1) }; // 새로 온 사람
  return { status, scale: 1 - ease(progress * 2) }; // 떠난 사람
}

// 지도가 작게 보여도 이름표 글자를 읽을 수 있게, 화면 크기를 재서 맞춰요
function useMapSize() {
  const ref = useRef<SVGSVGElement>(null);
  const [labelScale, setLabelScale] = useState(1.1);
  const [isSmall, setIsSmall] = useState(false); // 휴대폰처럼 좁은지

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const observer = new ResizeObserver(() => {
      const box = svg.getBoundingClientRect();
      const ratio = Math.min(box.width / width, box.height / height);
      if (ratio <= 0) return;
      setIsSmall(box.width < 600);
      setLabelScale(Math.min(1.9, Math.max(1.1, 0.75 / ratio)));
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return { ref, labelScale, isSmall };
}

export default function TimelapseMap({ time, now, next }: Props) {
  const { ref, labelScale, isSmall } = useMapSize();
  const night = getNight(time);
  const passed = time % 1; // 이번 시간이 얼마나 지났는지
  const dusk = clamp(night * 2); // 노을 그림이 보이는 정도
  const dark = clamp(night * 2 - 1); // 밤 그림이 보이는 정도

  const people = layout.places
    .flatMap(({ id }, placeIndex) => {
      const door = getSpot(null, id, false); // 지도 탭처럼 건물 앞에 서요
      return crowdSlots.map((slot, i) => {
        // 다음 정각에 맞춰 다 바뀌어 있게, 정각이 되기 전에 미리 움직여요.
        // 모두 한꺼번에 바뀌지 않게 자리마다 시작이 조금씩 달라요
        const delay = ((placeIndex * 5 + i * 7) % 12) / 12;
        const progress = clamp((passed - 0.2 - delay * 0.35) / 0.45);
        return {
          ...getPerson(now.spots[id]?.[i], next.spots[id]?.[i], progress),
          key: `${id}-${i}`,
          number: placeIndex + i,
          x: door.x + slot.x,
          y: door.y + slot.y,
        };
      });
    })
    .filter(({ status, scale }) => status && scale > 0.01)
    .sort((a, b) => a.y - b.y); // 아래쪽 사람이 앞에 오게

  return (
    <svg
      ref={ref}
      className="timelapse-map"
      viewBox={isSmall ? "30 40 1000 800" : `0 0 ${width} ${height}`}
      preserveAspectRatio="xMaxYMin meet"
      role="group"
      aria-label="KAIST 캠퍼스 지도"
    >
      <GlowGradient />

      {/* 낮 위에 노을, 그 위에 밤을 겹쳐 두고 서서히 보여 줘요.
          하늘은 그림 바깥까지 이어지게 아주 크게 그려요 */}
      <linearGradient
        id="dusk-sky"
        gradientUnits="userSpaceOnUse"
        x2={0}
        y2={height}
      >
        <stop offset="0%" stopColor="#9c8ccf" />
        <stop offset="50%" stopColor="#e6a1b2" />
        <stop offset="100%" stopColor="#ecb18f" />
      </linearGradient>
      <rect {...sky} fill={DAY_SKY} />
      <image href="/assets/map/map-day.webp" width={width} height={height} />
      <g opacity={dusk}>
        <rect {...sky} fill="url(#dusk-sky)" />
        <image href="/assets/map/map-dusk.webp" width={width} height={height} />
      </g>
      <g opacity={dark}>
        <rect {...sky} fill={NIGHT_SKY} />
        <image
          href="/assets/map/map-night.webp"
          width={width}
          height={height}
        />
      </g>

      {/* 발밑 빛을 먼저 모두 그려야 사람을 덮지 않아요 */}
      {dark > 0 &&
        people.map(
          ({ key, status, scale, x, y }) =>
            glowingStatuses.includes(status!) && (
              <g key={key} opacity={dark * Math.min(1, scale)}>
                <Glow x={x} y={y} size={size} />
              </g>
            ),
        )}

      {people.map(({ key, status, number, scale, x, y }) => (
        <image
          key={key}
          href={`/assets/characters/${getImage(status!, number)}.svg`}
          transform={`translate(${x} ${y}) scale(${scale})`}
          x={-size.width / 2}
          y={-size.height}
          width={size.width}
          height={size.height}
          preserveAspectRatio="xMidYMax meet"
          opacity={dimmedStatuses.includes(status!) ? 1 - 0.45 * night : 1}
        />
      ))}

      {overviewPlaces.map((place) => (
        <PlaceLabel
          key={place.id}
          place={place}
          count={now.counts[place.id] ?? 0}
          selected={false}
          scale={labelScale}
        />
      ))}
    </svg>
  );
}
