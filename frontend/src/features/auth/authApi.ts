import { isMockNickname } from "../people/mockPeople";
import type { Me } from "../people/profile";

// 로그인과 회원가입에서 서버와 주고받는 일은 모두 이 파일에 있어요.
// 지금은 가짜로 움직이고, 서버가 생기면 각 함수의 안쪽만 fetch로 바꾸면 돼요.

export type SignUpForm = Me & {
  loginId: string;
  password: string;
};

type Account = {
  loginId: string;
  password: string;
  me: Me;
};

// 가짜 회원 목록. 새로고침하면 새로 가입한 사람은 사라져요.
// 비밀번호는 브라우저 저장소에 남기지 않아요
const accounts: Account[] = [
  {
    loginId: "camp",
    password: "camp1234",
    me: { team: 2, nickname: "밤샘요정", name: "김몰입" },
  },
];
let googleMe: Me | null = null; // 구글로 가입한 사람

// 서버의 답을 기다리는 시간을 흉내 내요
const wait = () => new Promise((resolve) => setTimeout(resolve, 300));

function isLoginIdTaken(loginId: string) {
  // 대문자와 소문자만 다른 아이디는 같은 아이디로 봐요
  return accounts.some(
    (account) => account.loginId.toLowerCase() === loginId.toLowerCase(),
  );
}

function isNicknameTaken(nickname: string) {
  return (
    isMockNickname(nickname) ||
    googleMe?.nickname === nickname ||
    accounts.some((account) => account.me.nickname === nickname)
  );
}

// 아이디 중복 확인. 쓸 수 있으면 true
export async function checkLoginId(loginId: string) {
  await wait();
  return !isLoginIdTaken(loginId);
}

// 닉네임 중복 확인. 쓸 수 있으면 true
export async function checkNickname(nickname: string) {
  await wait();
  return !isNicknameTaken(nickname);
}

// 로그인. 아이디나 비밀번호가 틀리면 null
export async function logIn(loginId: string, password: string) {
  await wait();
  const account = accounts.find(
    (account) =>
      account.loginId.toLowerCase() === loginId.toLowerCase() &&
      account.password === password,
  );
  return account?.me ?? null;
}

// 회원가입. 확인한 뒤에 다른 사람이 먼저 쓴 아이디나 닉네임이면 null
export async function signUp({ loginId, password, ...me }: SignUpForm) {
  await wait();
  if (isLoginIdTaken(loginId) || isNicknameTaken(me.nickname)) return null;
  accounts.push({ loginId, password, me });
  return me;
}

// 구글 로그인. 처음 온 사람이면 null이고, 분반과 이름, 닉네임을 더 받아야 해요.
// 지금은 구글 창을 띄우지 않고 바로 넘어가요
export async function logInWithGoogle() {
  await wait();
  return googleMe;
}

// 구글로 처음 온 사람의 정보 저장. 닉네임이 그사이 쓰였으면 null
export async function signUpWithGoogle(me: Me) {
  await wait();
  if (isNicknameTaken(me.nickname)) return null;
  googleMe = me;
  return me;
}

// 새로고침해도 로그인이 풀리지 않게 내 정보만 이 탭에 잠깐 적어 둬요.
// 서버가 생기면 로그인 쿠키와 "내 정보 조회" API가 대신해요
const SAVED_ME = "camp-me";

export function getSavedMe(): Me | null {
  const saved = sessionStorage.getItem(SAVED_ME);
  return saved ? JSON.parse(saved) : null;
}

export function saveMe(me: Me | null) {
  if (me) sessionStorage.setItem(SAVED_ME, JSON.stringify(me));
  else sessionStorage.removeItem(SAVED_ME);
}
