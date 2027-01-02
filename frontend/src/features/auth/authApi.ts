import { request, RequestError } from "../../api/request";
import type { Me, Team } from "../people/profile";

// 로그인과 회원가입에서 서버와 주고받는 일은 모두 이 파일에 있어요.
// 로그인하면 서버가 쿠키를 줘요. 그 뒤로는 브라우저가 요청마다 쿠키를 알아서 같이 보내요

export type SignUpForm = Me & {
  loginId: string;
  password: string;
};

// 서버는 분반을 classNo라고 부르고, 화면에서는 team이라고 불러요
type ServerMe = Omit<Me, "team"> & { classNo: Team };

function toMe({ classNo, ...me }: ServerMe): Me {
  return { ...me, team: classNo };
}

// 지금 로그인한 나. 로그인 전이면 null. 새로고침해도 쿠키가 남아 있어서 내가 와요
export async function getMe() {
  const me: ServerMe | null = await request("GET", "/api/me");
  return me && toMe(me);
}

// 아이디 중복 확인. 쓸 수 있으면 true
export async function checkLoginId(loginId: string): Promise<boolean> {
  return request("GET", `/api/auth/login-id/${encodeURIComponent(loginId)}`);
}

// 닉네임 중복 확인. 쓸 수 있으면 true
export async function checkNickname(nickname: string): Promise<boolean> {
  return request("GET", `/api/auth/nickname/${encodeURIComponent(nickname)}`);
}

// 로그인. 아이디나 비밀번호가 틀리면 서버가 이유를 RequestError로 알려 줘요
export async function logIn(loginId: string, password: string) {
  return toMe(await request("POST", "/api/auth/login", { loginId, password }));
}

// 회원가입. 이름이나 아이디, 닉네임이 이미 있으면 이유를 RequestError로 알려 줘요
export async function signUp({ team, ...form }: SignUpForm) {
  const body = { ...form, classNo: team };
  return toMe(await request("POST", "/api/auth/signup", body));
}

export async function logOut() {
  await request("POST", "/api/auth/logout");
}

// 구글 로그인은 아직 서버에 없어요. 만들면 아래 두 함수의 안쪽만 바꾸면 돼요
const GOOGLE_NOT_READY =
  "구글 로그인은 아직 준비하고 있어요. 아이디로 로그인해 주세요.";

// 구글 로그인. 처음 온 사람이면 null이고, 분반과 이름, 닉네임을 더 받아야 해요
export async function logInWithGoogle(): Promise<Me | null> {
  throw new RequestError(501, GOOGLE_NOT_READY);
}

// 구글로 처음 온 사람의 정보 저장
export async function signUpWithGoogle(): Promise<Me> {
  throw new RequestError(501, GOOGLE_NOT_READY);
}
