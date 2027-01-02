import type { Mood } from "../mood/moodList";
import type { Me } from "../people/profile";
import BuildingName from "./BuildingName";
import CharacterGroup from "./CharacterGroup";
import { GlowGradient } from "./Glow";
import MyCharacter from "./MyCharacter";
import PlaceLabel from "./PlaceLabel";
import detail from "./detail-layout.json";
import layout from "./map-layout.json";
import {
  getCloseCharacter,
  getCloseSpacing,
  isNameCovered,
} from "./closeLayout";
import {
  closePlaces,
  detailPlaces,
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
import { useMapView } from "./useMapView";
import type { TimeOfDay } from "./useTimeOfDay";
import "./CampusMap.css";

type Props = {
  others: PersonOnMap[]; // 나를 뺀 사람들
  me: Me | null; // 로그인 전이면 null
  myStatus: Status | null; // 안 골랐으면 null이고, 내 캐릭터를 그리지 않아요
  myMood: Mood | null;
  myPlaceId: string | null; // 캠퍼스 밖이면 null이고, 내 캐릭터를 그리지 않아요
  onSelectPlace: (placeId: string) => void;
  time: TimeOfDay;
  filter: Filter;
};

const ZOOM_STEP = 1.6; // +, - 버튼을 한 번 누를 때의 배율

export default function CampusMap({
  others,
  me,
  myStatus,
  myMood,
  myPlaceId,
  onSelectPlace,
  time,
  filter,
}: Props) {
  const { width, height } = layout.map;
  const { svgRef, zoom, viewBox, zoomAt, handlers } = useMapView();

  const isNight = time === "night"; // 노을일 때 사람은 낮처럼 보여요
  const amCounted = myStatus && isVisible(myStatus, isNight, filter); // 안 보이는 상태면 인원수에서 빠져요
  const showMe = filter === "all" || filter === myStatus; // 밤에 자는 나는 흐리게라도 보여요

  // 배율 1.6부터 모든 건물이 있는 지도, 3부터 사람마다 말풍선과 이름표
  const isDetail = zoom >= detail.detailFromZoom;
  const isClose = zoom >= detail.closeFromZoom;

  let places = overviewPlaces;
  if (isDetail) places = detailPlaces;
  if (isClose) places = closePlaces;

  // 로그인 전에는 내 캐릭터가 없어요
  const mySpotId = me ? myPlaceId : null;
  const myPlace = places.find((place) => place.id === mySpotId);
  let characterSize = layout.character;
  if (isDetail) characterSize = detail.character;
  if (isClose) characterSize = getCloseCharacter(zoom);
  const labelScale = (isDetail ? 0.87 : 1) / zoom;

  let spacing = { x: 1, y: 1 };
  if (isDetail) spacing = detail.crowdSlotScale;
  if (isClose) spacing = getCloseSpacing(zoom);

  // 가까이 보면 사람에게 가려지는 건물 이름은 숨겨요
  const people = isClose
    ? places.flatMap(({ id, crowd }) =>
        layout.crowdSlots
          .slice(0, getVisiblePeople(others, id, isNight, filter).length)
          .map((slot) => ({
            x: crowd.x + slot.x * spacing.x,
            y: crowd.y + slot.y * spacing.y,
          })),
      )
    : [];
  if (isClose && showMe && myStatus && myPlace) people.push(myPlace.me);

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
                !isNameCovered(building, people, labelScale, characterSize),
            )
            .map((building) => (
              <BuildingName
                key={building.id}
                name={building.name}
                label={building.label}
                scale={labelScale}
              />
            ))}

        {/* 건물 주변 캐릭터 */}
        {places.map((place) => (
          <CharacterGroup
            key={place.id}
            others={others}
            placeId={place.id}
            crowd={place.crowd}
            size={characterSize}
            spacing={spacing}
            bubbleScale={isClose ? labelScale : null}
            isNight={isNight}
            filter={filter}
          />
        ))}

        {/* 주요 건물의 클릭 영역과 이름표 */}
        {places.map((place) => {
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
              onSelect={me ? () => onSelectPlace(place.id) : null}
            />
          );
        })}

        {/* 내 캐릭터. key가 바뀌면 지도가 바뀔 때 미끄러지지 않고 바로 옮겨져요 */}
        {me && showMe && myStatus && myPlace && (
          <MyCharacter
            key={isDetail ? "detail" : "overview"}
            me={me}
            status={myStatus}
            mood={myMood}
            position={myPlace.me}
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
