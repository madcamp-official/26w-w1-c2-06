import type { Mood } from "../mood/moodList";
import type { Me } from "../people/profile";
import BuildingName from "./BuildingName";
import type { LatLng } from "../location/campusArea";
import CharacterGroup, { type PlacedPerson } from "./CharacterGroup";
import { GlowGradient } from "./Glow";
import MyCharacter from "./MyCharacter";
import PlaceLabel from "./PlaceLabel";
import detail from "./detail-layout.json";
import layout from "./map-layout.json";
import { getCloseCharacter, getCloseGap, isNameCovered } from "./closeLayout";
import {
  detailPlaces,
  getSpot,
  otherBuildings,
  overviewPlaces,
} from "./mapPlaces";
import {
  getVisiblePeople,
  isVisible,
  type Filter,
  type PersonOnMap,
  type Status,
} from "./mockData";
import { spreadPeople } from "./spreadPeople";
import { useMapView } from "./useMapView";
import type { TimeOfDay } from "./useTimeOfDay";
import "./CampusMap.css";

type Props = {
  others: PersonOnMap[]; // 나를 뺀 사람들
  me: Me | null; // 로그인 전이면 null
  myStatus: Status;
  myMood: Mood | null;
  myPlaceId: string | null; // 캠퍼스 밖이면 null이고, 내 캐릭터를 그리지 않아요
  myLocation: LatLng | null; // 방금 잡힌 내 위치. 모르면 건물 가운데에 서요
  time: TimeOfDay;
  filter: Filter;
};

// 상태마다 준비된 그림의 수
const variants: Record<Status, number> = {
  study: 6,
  sleep: 3,
  eat: 6,
  rest: 3,
  off: 3,
  idle: 1,
};

// 전체 지도에서 캐릭터 한 명의 크기
const overviewCharacter = { width: 42, height: 45 };

const ZOOM_STEP = 1.6; // +, - 버튼을 한 번 누를 때의 배율

export default function CampusMap({
  others,
  me,
  myStatus,
  myMood,
  myPlaceId,
  myLocation,
  time,
  filter,
}: Props) {
  const { width, height } = layout.map;
  const { svgRef, zoom, viewBox, zoomAt, handlers } = useMapView();

  const isNight = time === "night"; // 노을일 때 사람은 낮처럼 보여요
  const amCounted = isVisible(myStatus, isNight, filter); // 안 보이는 상태면 인원수에서 빠져요
  const showMe = filter === "all" || filter === myStatus; // 밤에 자는 나는 흐리게라도 보여요

  // 배율 1.6부터 모든 건물이 있는 지도, 3부터 사람마다 말풍선과 이름표
  const isDetail = zoom >= detail.detailFromZoom;
  const isClose = zoom >= detail.closeFromZoom;

  const places = isDetail ? detailPlaces : overviewPlaces;
  const labelScale = (isDetail ? 0.87 : 1) / zoom;

  let characterSize = overviewCharacter;
  if (isDetail) characterSize = detail.character;
  if (isClose) characterSize = getCloseCharacter(zoom);

  let gap = { x: characterSize.width * 0.55, y: characterSize.height * 0.38 };
  if (isClose) gap = getCloseGap(zoom);

  // 로그인 전에는 내 캐릭터가 없어요
  const mySpotId = me ? myPlaceId : null;
  const mySpot =
    showMe && mySpotId ? getSpot(myLocation, mySpotId, isDetail) : null;

  // 사람마다 실제 위치에 세우고, 겹치는 사람만 조금씩 밀어내요
  const visible = others
    .map((person, i) => ({
      ...person,
      image: `${person.status}-${(i % variants[person.status]) + 1}`,
    }))
    .filter(({ status }) => isVisible(status, isNight, filter));
  const spots = visible.map(({ location, placeId }) =>
    getSpot(location ?? null, placeId, isDetail),
  );
  if (mySpot) spots.push(mySpot); // 나는 맨 끝이고, 밀리지 않아요
  const spread = spreadPeople(spots, gap, mySpot ? visible.length : -1);

  const characters: PlacedPerson[] = visible
    .map((person, i) => ({ ...person, ...spread[i] }))
    .sort((a, b) => a.y - b.y); // 아래쪽 사람이 앞에 오게

  // 주요 건물의 이름표. 가까이 봤을 때 사람에게 가려지면 숨겨요
  const placeLabels = places
    .filter(
      (place) =>
        !isClose || !isNameCovered(place, spread, labelScale, characterSize),
    )
    .map((place) => {
      const isMine = place.id === mySpotId;

      return (
        <PlaceLabel
          key={place.id}
          place={place}
          count={
            getVisiblePeople(others, place.id, isNight, filter).length +
            (isMine && amCounted ? 1 : 0)
          }
          selected={isMine}
          scale={labelScale}
        />
      );
    });

  return (
    <div className="campus-map">
      <svg
        ref={svgRef}
        className="campus-map-svg"
        viewBox={viewBox}
        style={{ touchAction: zoom > 1 ? "none" : "pan-y" }}
        role="group"
        aria-label="KAIST 캠퍼스 지도"
        {...handlers}
      >
        <GlowGradient />

        {/* 지도 배경: 전체 지도 위에 확대 지도를 겹쳐 두고 배율에 따라 보여 줘요 */}
        <image
          href={`/assets/map/map-${time}.webp`}
          width={width}
          height={height}
        />
        <g className="detail-map" style={{ opacity: isDetail ? 1 : 0 }}>
          <image
            href={`/assets/map-detail/ground-${time}.webp`}
            width={width}
            height={height}
          />
          <image
            href={`/assets/map-detail/buildings-${time}.svg`}
            width={width}
            height={height}
          />
        </g>

        {/* 나머지 건물 이름: 확대할수록 더 많이 보여요 */}
        {isDetail &&
          otherBuildings
            .filter(
              (building) =>
                zoom >= building.minZoom &&
                !isNameCovered(building, spread, labelScale, characterSize),
            )
            .map((building) => (
              <BuildingName
                key={building.id}
                name={building.name}
                label={building.label}
                scale={labelScale}
              />
            ))}

        {/* 사람들. key가 바뀌면 지도가 바뀔 때 미끄러지지 않고 바로 옮겨져요 */}
        <CharacterGroup
          key={isDetail ? "detail-people" : "overview-people"}
          characters={characters}
          size={characterSize}
          bubbleScale={isClose ? labelScale : null}
          isNight={isNight}
        />

        {placeLabels}

        {/* 내 캐릭터. key가 바뀌면 지도가 바뀔 때 미끄러지지 않고 바로 옮겨져요 */}
        {me && mySpot && (
          <MyCharacter
            key={isDetail ? "detail" : "overview"}
            me={me}
            status={myStatus}
            mood={myMood}
            position={mySpot}
            size={characterSize}
            bubbleScale={labelScale}
            isNight={isNight}
            showName={isClose}
          />
        )}
      </svg>

      {/* 오른쪽은 패널이 가리니까 캠퍼스가 있는 왼쪽(0.37)을 중심으로 확대해요 */}
      <div className="zoom-buttons">
        <button
          type="button"
          aria-label="확대"
          disabled={zoom >= detail.maxZoom}
          onClick={() => zoomAt(ZOOM_STEP, 0.37, 0.5)}
        >
          +
        </button>
        <button
          type="button"
          aria-label="축소"
          disabled={zoom <= 1}
          onClick={() => zoomAt(1 / ZOOM_STEP, 0.37, 0.5)}
        >
          −
        </button>
      </div>
    </div>
  );
}
