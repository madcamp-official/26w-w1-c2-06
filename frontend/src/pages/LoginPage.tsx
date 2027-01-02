import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { RequestError } from "../api/request";
import { logIn, logInWithGoogle } from "../features/auth/authApi";
import GoogleLogo from "../features/auth/GoogleLogo";
import PasswordInput from "../features/auth/PasswordInput";
import type { Me } from "../features/people/profile";
import "./MeetingCreatePage.css"; // 입력 칸 모양(form-box)을 같이 써요
import "./LoginPage.css";

type Props = {
  onLogIn: (me: Me) => void;
  isNight: boolean;
};

// 잔디 위의 사람들. x는 화면 가운데에서, y는 화면 아래에서 떨어진 거리
const crowd = [
  { image: "sleep-1", text: "자는중", x: -592, y: 200 },
  { image: "eat-1", text: "식사중", x: -398, y: 176 },
  { image: "study-2", text: "몰입중", x: -200, y: 196 },
  { image: "rest-1", text: "휴식중", x: 0, y: 162 },
  { image: "study-4", text: "몰입중", x: 198, y: 196 },
  { image: "off-1", text: "Day off", x: 398, y: 174 },
  { image: "eat-1", text: "식사중", x: 592, y: 200 },
];

// 서버가 거절했으면 서버가 알려 준 이유를, 아예 연결이 안 됐으면 안내를 보여 줘요
function getReason(reason: unknown) {
  return reason instanceof RequestError
    ? reason.message
    : "연결하지 못했어요. 잠시 뒤에 다시 해 주세요.";
}

export default function LoginPage({ onLogIn, isNight }: Props) {
  const navigate = useNavigate();
  const { state } = useLocation(); // 로그인한 뒤에 돌아갈 주소가 들어 있어요
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  // 로그인되면 App.tsx가 원래 보던 화면으로 보내 줘요
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (loginId.trim() === "" || password === "") {
      setError("아이디와 비밀번호를 모두 써 주세요.");
      return;
    }

    setIsSending(true);
    setError("");
    try {
      onLogIn(await logIn(loginId.trim(), password));
    } catch (reason) {
      setError(getReason(reason));
    }
    setIsSending(false);
  }

  async function handleGoogle() {
    setIsSending(true);
    setError("");
    try {
      const me = await logInWithGoogle();
      if (me) onLogIn(me);
      else navigate("/signup/google", { state }); // 처음 온 사람
    } catch (reason) {
      setError(getReason(reason));
    }
    setIsSending(false);
  }

  return (
    <main className="login-page">
      <Link to={state?.from ?? "/"} className="login-back">
        <img className="icon" src="/assets/icons/back.svg" alt="" />
        {state?.from ? "돌아가기" : "지도로 돌아가기"}
      </Link>

      <h1>캠프 분위기 지도</h1>
      <p className="login-intro">지금 캠프 사람들은 어디서 뭐 하고 있을까요?</p>

      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <input
          className="form-box"
          placeholder="아이디"
          aria-label="아이디"
          autoComplete="username"
          autoCapitalize="none"
          value={loginId}
          onChange={(event) => setLoginId(event.target.value)}
        />
        <PasswordInput
          label="비밀번호"
          placeholder="비밀번호"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
        />
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <button className="login-submit" disabled={isSending}>
          로그인
        </button>
        <div className="login-or">또는</div>
        <button type="button" disabled={isSending} onClick={handleGoogle}>
          <GoogleLogo />
          Google로 로그인
        </button>
        <Link to="/signup" state={state} className="login-sign-up">
          회원가입
        </Link>
      </form>

      <div className="login-crowd" aria-hidden="true">
        {crowd.map(({ image, text, x, y }) => {
          const isGlowing = isNight && image.startsWith("study");
          const isAsleep = isNight && image.startsWith("sleep");

          return (
            <div
              key={x}
              className={isGlowing ? "glowing" : ""}
              style={{ left: `calc(50% + ${x}px)`, top: `calc(100% - ${y}px)` }}
            >
              <span>{text}</span>
              <img
                src={`/assets/characters/${image}.svg`}
                alt=""
                style={{ opacity: isAsleep ? 0.6 : 1 }}
              />
            </div>
          );
        })}
      </div>
    </main>
  );
}
