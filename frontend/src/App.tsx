import { useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router";
import TopNav from "./components/TopNav";
import { getSavedMe, saveMe } from "./features/auth/authApi";
import { useIsOffCampus } from "./features/location/useIsOffCampus";
import type { Status } from "./features/map/mockData";
import { useIsNight } from "./features/map/useIsNight";
import type { Mood } from "./features/mood/moodList";
import type { Me } from "./features/people/profile";
import LoginPage from "./pages/LoginPage";
import MapPage from "./pages/MapPage";
import MeetingCreatePage from "./pages/MeetingCreatePage";
import MeetingDetailPage from "./pages/MeetingDetailPage";
import MeetingListPage from "./pages/MeetingListPage";
import SignUpPage from "./pages/SignUpPage";

// 로그인한 사람을 원래 보던 화면으로 보내요. 보던 화면이 없으면 지도로 가요
function GoBack() {
  const { state } = useLocation();
  return <Navigate to={state?.from ?? "/"} replace />;
}

export default function App() {
  // 화면을 옮겨도 그대로 남아야 하는 값은 여기에 둬요
  const [me, setMe] = useState<Me | null>(getSavedMe); // 로그인 전이면 null
  const [pickedStatus, setPickedStatus] = useState<Status>("study");
  const [myMood, setMyMood] = useState<Mood | null>(null);
  const [myPlaceId, setMyPlaceId] = useState("n1");
  const isNight = useIsNight();
  const isOffCampus = useIsOffCampus();

  // 캠퍼스를 벗어나면 Day off, 돌아오면 내가 골랐던 상태로 돌아가요
  const myStatus = isOffCampus ? "off" : pickedStatus;

  function handleLogIn(newMe: Me) {
    setMe(newMe);
    saveMe(newMe);
  }

  // 다음에 로그인하는 사람에게 내가 고른 것이 남지 않게 처음으로 돌려요
  function handleLogOut() {
    setMe(null);
    saveMe(null);
    setPickedStatus("study");
    setMyMood(null);
    setMyPlaceId("n1");
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* 위쪽 메뉴가 있는 화면. Outlet 자리에 아래 화면 하나가 들어가요 */}
        <Route
          element={
            <>
              <TopNav me={me} myStatus={myStatus} onLogOut={handleLogOut} />
              <Outlet />
            </>
          }
        >
          <Route
            path="/"
            element={
              <MapPage
                me={me}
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
          <Route
            path="/meetings"
            element={
              <MeetingListPage tab="open" me={me} myStatus={myStatus} />
            }
          />
          <Route
            path="/meetings/past"
            element={
              <MeetingListPage tab="closed" me={me} myStatus={myStatus} />
            }
          />
          <Route
            path="/meetings/new"
            element={
              me ? (
                <MeetingCreatePage myStatus={myStatus} />
              ) : (
                <Navigate to="/login" state={{ from: "/meetings/new" }} replace />
              )
            }
          />
          <Route
            path="/meetings/:meetingId"
            element={<MeetingDetailPage me={me} myStatus={myStatus} />}
          />
        </Route>

        {/* 위쪽 메뉴가 없는 화면. 로그인되는 순간 GoBack으로 바뀌어요 */}
        <Route
          path="/login"
          element={
            me ? (
              <GoBack />
            ) : (
              <LoginPage onLogIn={handleLogIn} isNight={isNight} />
            )
          }
        />
        <Route
          path="/signup"
          element={me ? <GoBack /> : <SignUpPage key="own" onLogIn={handleLogIn} />}
        />
        <Route
          path="/signup/google"
          element={
            me ? (
              <GoBack />
            ) : (
              <SignUpPage key="google" isGoogle onLogIn={handleLogIn} />
            )
          }
        />

        {/* 없는 주소로 들어오면 지도로 보내요 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
