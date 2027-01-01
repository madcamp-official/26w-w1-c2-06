import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import TopNav from "./components/TopNav";
import { useIsOffCampus } from "./features/location/useIsOffCampus";
import type { Status } from "./features/map/mockData";
import { useIsNight } from "./features/map/useIsNight";
import type { Mood } from "./features/mood/moodList";
import MapPage from "./pages/MapPage";
import MeetingCreatePage from "./pages/MeetingCreatePage";
import MeetingListPage from "./pages/MeetingListPage";

export default function App() {
  // 화면을 옮겨도 그대로 남아야 하는 값은 여기에 둬요
  const [pickedStatus, setPickedStatus] = useState<Status>("study");
  const [myMood, setMyMood] = useState<Mood | null>(null);
  const [myPlaceId, setMyPlaceId] = useState("n1");
  const isNight = useIsNight();
  const isOffCampus = useIsOffCampus();

  // 캠퍼스를 벗어나면 Day off, 돌아오면 내가 골랐던 상태로 돌아가요
  const myStatus = isOffCampus ? "off" : pickedStatus;

  return (
    <BrowserRouter>
      <TopNav myStatus={myStatus} />
      <Routes>
        <Route
          path="/"
          element={
            <MapPage
              myStatus={myStatus}
              onChangeStatus={setPickedStatus}
              myMood={myMood}
              onChangeMood={setMyMood}
              myPlaceId={myPlaceId}
              onSelectPlace={setMyPlaceId}
              isNight={isNight}
              isOffCampus={isOffCampus}
            />
          }
        />
        <Route path="/meetings" element={<MeetingListPage tab="open" />} />
        <Route
          path="/meetings/past"
          element={<MeetingListPage tab="closed" />}
        />
        <Route
          path="/meetings/new"
          element={<MeetingCreatePage myStatus={myStatus} />}
        />

        {/* 아직 안 만든 화면이에요. 다음 단계에서 진짜 화면으로 바꿔요 */}
        <Route
          path="/meetings/:meetingId"
          element={<p>모임 보기 화면은 곧 만들어요.</p>}
        />

        {/* 없는 주소로 들어오면 지도로 보내요 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
