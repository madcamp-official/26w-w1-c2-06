import { useState } from "react";
import CampusMap from "../features/map/CampusMap";
import {
  getTotalCounts,
  type Filter,
  type Status,
} from "../features/map/mockData";
import MoodPicker from "../features/mood/MoodPicker";
import type { Mood } from "../features/mood/moodList";
import StatusFilter from "../features/status/StatusFilter";
import StatusPicker from "../features/status/StatusPicker";
import "./MapPage.css";

// 내 상태, 이모티콘, 위치는 App.tsx에서 받아요
type Props = {
  myStatus: Status;
  onChangeStatus: (status: Status) => void;
  myMood: Mood | null;
  onChangeMood: (mood: Mood | null) => void;
  myPlaceId: string;
  onSelectPlace: (placeId: string) => void;
  isNight: boolean;
  isOffCampus: boolean;
};

export default function MapPage({
  myStatus,
  onChangeStatus,
  myMood,
  onChangeMood,
  myPlaceId,
  onSelectPlace,
  isNight,
  isOffCampus,
}: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  // 낮과 밤 모두 모든 상태를 골라 볼 수 있어요
  const activeFilter = filter;

  // 캠프 전체 인원에 나도 더해요. 캠퍼스 밖이면 빼요.
  const counts = getTotalCounts();
  if (!isOffCampus) counts[myStatus] += 1;

  return (
    <main className="map-page">
      <CampusMap
        myStatus={myStatus}
        myMood={myMood}
        myPlaceId={isOffCampus ? null : myPlaceId}
        onSelectPlace={onSelectPlace}
        isNight={isNight}
        filter={activeFilter}
      />
      <aside className="map-panel">
        <StatusPicker
          value={myStatus}
          onChange={onChangeStatus}
          isOffCampus={isOffCampus}
        />
        <MoodPicker
          value={myMood}
          onChange={onChangeMood}
          isOffCampus={isOffCampus}
        />
        <StatusFilter
          counts={counts}
          value={activeFilter}
          onChange={setFilter}
          isNight={isNight}
        />
      </aside>
      <small>© OpenStreetMap contributors</small>
    </main>
  );
}
