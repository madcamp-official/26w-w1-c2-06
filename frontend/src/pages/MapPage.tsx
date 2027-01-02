import { useState } from "react";
import GuestCard from "../features/auth/GuestCard";
import type { LatLng } from "../features/location/campusArea";
import CampusMap from "../features/map/CampusMap";
import {
  getTotalCounts,
  type Filter,
  type PersonOnMap,
  type Status,
} from "../features/map/mockData";
import type { TimeOfDay } from "../features/map/useTimeOfDay";
import MoodPicker from "../features/mood/MoodPicker";
import type { Mood } from "../features/mood/moodList";
import type { Me } from "../features/people/profile";
import StatusFilter from "../features/status/StatusFilter";
import StatusPicker from "../features/status/StatusPicker";
import "./MapPage.css";

// 내 상태, 이모티콘, 위치는 App.tsx에서 받아요
type Props = {
  others: PersonOnMap[]; // 나를 뺀 사람들
  me: Me | null; // 로그인 전이면 null
  myStatus: Status;
  onChangeStatus: (status: Status) => void;
  myMood: Mood | null;
  onChangeMood: (mood: Mood | null) => void;
  myPlaceId: string | null;
  myLocation: LatLng | null;
  time: TimeOfDay;
  isOffCampus: boolean;
};

export default function MapPage({
  others,
  me,
  myStatus,
  onChangeStatus,
  myMood,
  onChangeMood,
  myPlaceId,
  myLocation,
  time,
  isOffCampus,
}: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  // 낮과 밤 모두 모든 상태를 골라 볼 수 있어요
  const activeFilter = filter;

  // 캠프 전체 인원에 나도 더해요. 로그인 전이거나 캠퍼스 밖이면 빼요.
  const counts = getTotalCounts(others);
  if (me && !isOffCampus && myPlaceId) counts[myStatus] += 1;

  // 위치가 잡히면 상태를 안 골라도 기본 캐릭터로 나타나요. 위치를 모를 때만 안내해요
  const hint =
    !isOffCampus && !myPlaceId
      ? "위치가 잡히면 지도에 나타나요. 계속 안 나타나면 브라우저에서 위치를 허용했는지 확인해 주세요."
      : null;

  return (
    <main className="map-page">
      <CampusMap
        others={others}
        me={me}
        myStatus={myStatus}
        myMood={myMood}
        myPlaceId={isOffCampus ? null : myPlaceId}
        myLocation={myLocation}
        time={time}
        filter={activeFilter}
      />
      <aside className="map-panel">
        {me ? (
          <>
            <StatusPicker
              value={myStatus}
              hint={hint}
              onChange={onChangeStatus}
              isOffCampus={isOffCampus}
            />
            <MoodPicker
              value={myMood}
              onChange={onChangeMood}
              isOffCampus={isOffCampus}
            />
          </>
        ) : (
          <GuestCard />
        )}
        <StatusFilter
          counts={counts}
          value={activeFilter}
          onChange={setFilter}
          isNight={time === "night"}
        />
      </aside>
      <small>© OpenStreetMap contributors</small>
    </main>
  );
}
