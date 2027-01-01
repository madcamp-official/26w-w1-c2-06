export const LOGIN_ID_MAX = 20;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;
export const NAME_MAX = 20;
export const NICKNAME_MAX = 8;

// 아래 함수들은 고칠 점이 있으면 글을, 없으면 null을 돌려줘요

export function findLoginIdProblem(loginId: string) {
  return /^[A-Za-z0-9_]{4,20}$/.test(loginId)
    ? null
    : "영어, 숫자, 밑줄(_)로 4~20자를 써 주세요.";
}

export function findNicknameProblem(nickname: string) {
  return nickname === "" ? "닉네임을 써 주세요." : null;
}

export function findPasswordProblem(password: string) {
  return password.length < PASSWORD_MIN
    ? `비밀번호는 ${PASSWORD_MIN}자 이상 써 주세요.`
    : null;
}
