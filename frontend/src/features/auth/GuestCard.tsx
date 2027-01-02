import { Link } from "react-router";
import "./GuestCard.css";

// 로그인하기 전에 상태와 기분 고르기 대신 보여 주는 카드
export default function GuestCard() {
  return (
    <section className="guest-card">
      <div>
        <img src="/assets/characters/study-2.svg" alt="" />
        <img src="/assets/characters/eat-1.svg" alt="" />
        <img src="/assets/characters/sleep-1.svg" alt="" />
      </div>
      <h2>나는 지금 뭐 하고 있을까요?</h2>
      <p>
        로그인하면 내 상태와 기분을
        <br />
        지도에 보여 줄 수 있어요.
      </p>
      <Link to="/login" className="guest-card-login">
        로그인
      </Link>
      <small>
        처음이라면 <Link to="/signup">회원가입</Link>
      </small>
    </section>
  );
}
