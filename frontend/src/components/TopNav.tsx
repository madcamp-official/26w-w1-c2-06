import { Link, NavLink } from "react-router";
import type { Status } from "../features/map/mockData";
import { statusLabels } from "../features/status/statusList";
import "./TopNav.css";

type Props = {
  myStatus: Status;
};

export default function TopNav({ myStatus }: Props) {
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
      </nav>

      <div className="top-nav-me">
        <img src={`/assets/characters/${myStatus}-1.svg`} alt="" />
        <span>나 · {statusLabels[myStatus]}</span>
      </div>
    </header>
  );
}
