import { useState } from "react";
import { useIsOffCampus } from "../features/location/useIsOffCampus";
import CampusMap from "../features/map/CampusMap";
import {
  getTotalCounts,
  type Filter,
  type Status,
} from "../features/map/mockData";
import { useIsNight } from "../features/map/useIsNight";
import MoodPicker from "../features/mood/MoodPicker";
import type { Mood } from "../features/mood/moodList";
import StatusFilter from "../features/status/StatusFilter";
import StatusPicker from "../features/status/StatusPicker";
import "./MapPage.css";

export default function MapPage() {
  const [pickedStatus, setPickedStatus] = useState<Status>("study");
  const [myMood, setMyMood] = useState<Mood | null>(null);
  const [myPlaceId, setMyPlaceId] = useState("n1");
  const [filter, setFilter] = useState<Filter>("all");
  const isNight = useIsNight();
  const isOffCampus = useIsOffCampus();

  // 캠퍼스를 벗어나면 Day off, 돌아오면 내가 골랐던 상태로 돌아가요
  const myStatus = isOffCampus ? "off" : pickedStatus;

  //낮과 밤 모두 모든 상태를 골라 볼 수 있어요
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
        onSelectPlace={setMyPlaceId}
        isNight={isNight}
        filter={activeFilter}
      />
      <aside className="map-panel">
        <StatusPicker
          value={myStatus}
          onChange={setPickedStatus}
          isOffCampus={isOffCampus}
        />
        <MoodPicker
          value={myMood}
          onChange={setMyMood}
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
