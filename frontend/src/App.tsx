import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router";
import TopNav from "./components/TopNav";
import { getMeetings } from "./api/meetings";
import { clearSaved, preload } from "./api/serverCache";
import { getMe, logOut } from "./features/auth/authApi";
import { isSurelyOutside } from "./features/location/campusArea";
import { useMyLocation } from "./features/location/useMyLocation";
import { useCampMap } from "./features/map/useCampMap";
import { useTimeOfDay } from "./features/map/useTimeOfDay";
import MyMeetingResults from "./features/meeting/MyMeetingResults";
import type { Me } from "./features/people/profile";
import LoginPage from "./pages/LoginPage";
import MapPage from "./pages/MapPage";
import MeetingCreatePage from "./pages/MeetingCreatePage";
import MeetingDetailPage from "./pages/MeetingDetailPage";
import MeetingListPage from "./pages/MeetingListPage";
import RecordPage from "./pages/RecordPage";
import SignUpPage from "./pages/SignUpPage";

// 로그인한 사람을 원래 보던 화면으로 보내요. 보던 화면이 없으면 지도로 가요
function GoBack() {
  const { state } = useLocation();
  return <Navigate to={state?.from ?? "/"} replace />;
}

// 누가 로그인했는지 먼저 서버에 물어보고 화면을 그려요
export default function App() {
  const [me, setMe] = useState<Me | null>(); // 로그인 전이면 null, 아직 모르면 undefined

  useEffect(() => {
    getMe()
      .then(setMe)
      .catch(() => setMe(null)); // 서버에 연결이 안 되면 로그인 전 화면을 보여 줘요
  }, []);

  function changeMe(next: Me | null) {
    clearSaved(); // 앞사람이 받은 모임이 남지 않게 해요
    setMe(next);
  }

  if (me === undefined) return null;
  // key가 바뀌면 화면을 처음부터 다시 그려요. 다음 사람에게 앞 사람이 고른 것이 남지 않아요
  return <CampApp key={me?.nickname} me={me} onChangeMe={changeMe} />;
}

type Props = {
  me: Me | null;
  onChangeMe: (me: Me | null) => void;
};

function CampApp({ me, onChangeMe }: Props) {
  // 화면을 옮겨도 그대로 남아야 하는 값은 여기에 둬요
  const [logOutError, setLogOutError] = useState("");
  const time = useTimeOfDay();

  // 모임 메뉴를 누르면 바로 보이게 미리 받아 둬요
  useEffect(() => preload("meetings", getMeetings), []);
  const location = useMyLocation(me !== null);
  // 위치를 모르거나 오차 때문에 애매하면 캠퍼스 밖이라고 보지 않아요
  const isOffCampus = location !== null && isSurelyOutside(location);
  const { others, picked, pick, error } = useCampMap(
    location,
    isOffCampus,
    me?.nickname,
  );

  // 캠퍼스를 벗어나면 Day off, 돌아오면 내가 골랐던 상태로 돌아가요
  const myStatus = isOffCampus ? "off" : picked.status;

  async function handleLogOut() {
    try {
      await logOut();
      onChangeMe(null);
    } catch {
      setLogOutError("로그아웃하지 못했어요. 다시 눌러 주세요.");
    }
  }

  return (
    <BrowserRouter>
      {/* 어느 화면에 있어도 떠요 */}
      {me && <MyMeetingResults myStatus={myStatus} />}
      <Routes>
        {/* 위쪽 메뉴가 있는 화면. Outlet 자리에 아래 화면 하나가 들어가요 */}
        <Route
          element={
            <>
              <TopNav me={me} myStatus={myStatus} onLogOut={handleLogOut} />
              {(logOutError || error) && (
                <p role="alert">{logOutError || error}</p>
              )}
              <Outlet />
            </>
          }
        >
          <Route
            path="/"
            element={
              <MapPage
                others={others}
                me={me}
                myStatus={myStatus}
                onChangeStatus={(status) => pick({ status })}
                myMood={picked.mood}
                onChangeMood={(mood) => pick({ mood })}
                myPlaceId={picked.placeId}
                myLocation={location}
                time={time}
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
          <Route path="/records" element={<RecordPage />} />
        </Route>

        {/* 위쪽 메뉴가 없는 화면. 로그인되는 순간 GoBack으로 바뀌어요 */}
        <Route
          path="/login"
          element={
            me ? (
              <GoBack />
            ) : (
              <LoginPage onLogIn={onChangeMe} isNight={time === "night"} />
            )
          }
        />
        <Route
          path="/signup"
          element={me ? <GoBack /> : <SignUpPage key="own" onLogIn={onChangeMe} />}
        />
        <Route
          path="/signup/google"
          element={
            me ? (
              <GoBack />
            ) : (
              <SignUpPage key="google" isGoogle onLogIn={onChangeMe} />
            )
          }
        />

        {/* 없는 주소로 들어오면 지도로 보내요 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
