import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { RequestError } from "../api/request";
import {
  checkLoginId,
  checkNickname,
  signUp,
  signUpWithGoogle,
} from "../features/auth/authApi";
import CheckedField from "../features/auth/CheckedField";
import PasswordInput from "../features/auth/PasswordInput";
import {
  LOGIN_ID_MAX,
  NAME_MAX,
  NICKNAME_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  findLoginIdProblem,
  findNicknameProblem,
  findPasswordProblem,
} from "../features/auth/signUpRules";
import { useDuplicateCheck } from "../features/auth/useDuplicateCheck";
import { teams, type Me, type Team } from "../features/people/profile";
import "./MeetingListPage.css"; // meeting-page, meeting-wrap을 같이 써요
import "./MeetingCreatePage.css"; // 입력 칸 모양을 같이 써요
import "./SignUpPage.css";

type Props = {
  isGoogle?: boolean; // 구글로 처음 온 사람은 아이디와 비밀번호가 필요 없어요
  onLogIn: (me: Me) => void;
};

const REQUIRED = "모든 칸을 꼭 써야 해요";

export default function SignUpPage({ isGoogle = false, onLogIn }: Props) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");
  const [team, setTeam] = useState<Team | null>(null);
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");

  // 다 쓰고 칸을 떠난 뒤에만 틀린 곳을 알려 줘요
  const [hasLeftPassword, setHasLeftPassword] = useState(false);
  const [hasLeftAgain, setHasLeftAgain] = useState(false);

  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const idCheck = useDuplicateCheck(loginId, findLoginIdProblem, checkLoginId);
  const nicknameCheck = useDuplicateCheck(
    nickname.trim(),
    findNicknameProblem,
    checkNickname,
  );

  const passwordProblem = findPasswordProblem(password);
  const isSame = password === passwordAgain;
  const showPasswordProblem =
    hasLeftPassword && password !== "" && passwordProblem !== null;
  const showDifferent = hasLeftAgain && passwordAgain !== "" && !isSame;

  const isAccountReady =
    isGoogle ||
    (idCheck.result === "ok" && passwordProblem === null && isSame);
  const isReady =
    isAccountReady &&
    team !== null &&
    name.trim() !== "" &&
    nicknameCheck.result === "ok";

  // 가입되면 App.tsx가 원래 보던 화면으로 보내 줘요
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isReady || isSending) return;

    const profile = { team, name: name.trim(), nickname: nickname.trim() };
    setIsSending(true);
    setError("");
    try {
      const me = isGoogle
        ? await signUpWithGoogle()
        : await signUp({ loginId, password, ...profile });
      onLogIn(me);
    } catch (reason) {
      setError(
        reason instanceof RequestError
          ? reason.message // 이미 가입한 이름이라는 안내도 서버가 보내 줘요
          : "연결하지 못했어요. 잠시 뒤에 다시 해 주세요.",
      );
    }
    setIsSending(false);
  }

  return (
    <>
      <header className="top-nav">
        <Link to="/" className="top-nav-logo">
          캠프 분위기 지도
        </Link>
      </header>

      <main className="meeting-page">
        <div className="create-header">
          <div className="meeting-wrap">
            <h1>{isGoogle ? "만나서 반가워요!" : "회원가입"}</h1>
          </div>
        </div>

        <form
          className="meeting-wrap create-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="create-left">
            {!isGoogle && (
              <>
                <CheckedField
                  label="아이디"
                  note={REQUIRED}
                  okText="쓸 수 있는 아이디예요."
                  takenText="이미 있는 아이디예요. 다른 아이디를 써 주세요."
                  value={loginId}
                  placeholder="영어와 숫자 4~20자"
                  maxLength={LOGIN_ID_MAX}
                  autoComplete="username"
                  isWide
                  onChange={(value) => setLoginId(value.trim())}
                  duplicate={idCheck}
                />

                <label className="form-field">
                  <span className="form-label">비밀번호</span>
                  <PasswordInput
                    label="비밀번호"
                    placeholder={`${PASSWORD_MIN}자 이상`}
                    maxLength={PASSWORD_MAX}
                    autoComplete="new-password"
                    isWrong={showPasswordProblem}
                    value={password}
                    onChange={setPassword}
                    onBlur={() => setHasLeftPassword(true)}
                  />
                  {showPasswordProblem && (
                    <span className="profile-hint wrong">{passwordProblem}</span>
                  )}
                </label>

                <label className="form-field">
                  <span className="form-label">비밀번호 확인</span>
                  <PasswordInput
                    label="비밀번호 확인"
                    placeholder="한 번 더 써 주세요"
                    maxLength={PASSWORD_MAX}
                    autoComplete="new-password"
                    isWrong={showDifferent}
                    value={passwordAgain}
                    onChange={setPasswordAgain}
                    onBlur={() => setHasLeftAgain(true)}
                  />
                  {showDifferent && (
                    <span className="profile-hint wrong">
                      비밀번호가 서로 달라요.
                    </span>
                  )}
                </label>
              </>
            )}

            <div className="form-field wide" role="group" aria-label="분반">
              <div className="form-label">
                분반
                {isGoogle && <small>{REQUIRED}</small>}
              </div>
              <div className="team-picker">
                {teams.map((number) => (
                  <button
                    key={number}
                    type="button"
                    aria-pressed={number === team}
                    onClick={() => setTeam(number)}
                  >
                    {number}분반
                  </button>
                ))}
              </div>
            </div>

            <label className="form-field">
              <span className="form-label">
                이름
                <small>실명</small>
              </span>
              <input
                className="form-box"
                placeholder="예: 김몰입"
                maxLength={NAME_MAX}
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <span className="profile-hint">
                모임이 성사됐을 때, 같이 하는 사람에게만 보여요.
              </span>
            </label>

            <CheckedField
              label="닉네임"
              note={`${nickname.length}/${NICKNAME_MAX}`}
              hint="지도와 모임에서 이 닉네임으로 보여요."
              okText="쓸 수 있는 닉네임이에요."
              takenText="이미 있는 닉네임이에요."
              value={nickname}
              placeholder="예: 밤샘요정"
              maxLength={NICKNAME_MAX}
              autoComplete="off"
              onChange={setNickname}
              duplicate={nicknameCheck}
            />
          </div>

          <div>
            <div className="form-label">다른 사람에게 이렇게 보여요</div>
            <div className="profile-preview">
              <img src="/assets/characters/study-2.svg" alt="" />
              <div className={nickname ? "profile-plate" : "profile-plate blank"}>
                <small>{team ? `${team}분반` : "분반"}</small>
                <strong>{nickname || "닉네임"}</strong>
              </div>
            </div>

            {error && (
              <p className="create-rule" role="alert">
                {error}
              </p>
            )}
            <button className="create-submit" disabled={!isReady || isSending}>
              {isGoogle ? "지도로 들어가기" : "가입하고 지도로 들어가기"}
            </button>
          </div>
        </form>
      </main>
    </>
  );
}
