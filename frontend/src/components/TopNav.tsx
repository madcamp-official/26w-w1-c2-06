import { Link, NavLink, useLocation } from "react-router";
import type { Status } from "../features/map/mockData";
import type { Me } from "../features/people/profile";
import { getMyImage } from "../features/status/characterImage";
import { statusLabels } from "../features/status/statusList";
import "./TopNav.css";

type Props = {
  me: Me | null; // 로그인 전이면 null
  myStatus: Status;
  onLogOut: () => void;
};

export default function TopNav({ me, myStatus, onLogOut }: Props) {
  const { pathname } = useLocation(); // 로그인하면 보던 화면으로 돌아와요

  return (
    <header className="top-nav">
      <Link to="/" className="top-nav-logo">
        캠프 분위기 지도
      </Link>

      {/* NavLink는 지금 보고 있는 메뉴에 active 클래스를 붙여 줘요 */}
      <nav className="top-nav-menu">
        <NavLink to="/" end>
          <img className="icon" src="/assets/icons/tab-map.svg" alt="" />
          지도
        </NavLink>
        <NavLink to="/meetings">
          <img className="icon" src="/assets/icons/tab-moim.svg" alt="" />
          모임
        </NavLink>
        <NavLink to="/records">
          <img className="icon" src="/assets/icons/tab-record.svg" alt="" />
          기록
        </NavLink>
      </nav>

      {me ? (
        <div className="top-nav-me">
          <img src={`/assets/characters/${getMyImage(myStatus)}.svg`} alt="" />
          <span>
            {me.nickname}
            {statusLabels[myStatus] && ` · ${statusLabels[myStatus]}`}
          </span>
          <button onClick={onLogOut}>로그아웃</button>
        </div>
      ) : (
        <Link to="/login" state={{ from: pathname }} className="top-nav-login">
          로그인
        </Link>
      )}
    </header>
  );
}
