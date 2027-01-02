import { HttpError } from '../global/http.ts'

// 프론트의 features/auth/signUpRules.ts와 같은 규칙이에요. 한쪽을 고치면 다른 쪽도 고쳐 주세요.
const PASSWORD_MIN = 8
const PASSWORD_MAX = 64
const NAME_MAX = 20
const NICKNAME_MAX = 8

// 회원가입 화면에서 보내는 값
export type SignUp = {
  loginId: string
  password: string
  classNo: number
  name: string
  nickname: string
}

// 대문자와 소문자만 다른 아이디는 같은 아이디로 봐요. 그래서 소문자로 바꿔서 저장하고 찾아요
export function toLoginId(value: unknown) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

// 앞뒤 빈칸을 뺀 글. 비었거나 너무 길면 거절해요
function checkText(value: unknown, name: string, max: number) {
  const text = typeof value === 'string' ? value.normalize('NFC').trim() : ''
  if (text === '') throw new HttpError(400, `${name}을 써 주세요.`)
  if (text.length > max) throw new HttpError(400, `${name}은 ${max}자까지 쓸 수 있습니다.`)
  return text
}

export function checkSignUp(body: unknown): SignUp {
  const input = (body ?? {}) as Record<string, unknown>

  const loginId = toLoginId(input.loginId)
  if (!/^[a-z0-9_]{4,20}$/.test(loginId)) {
    throw new HttpError(400, '아이디는 영어, 숫자, 밑줄(_)로 4~20자여야 합니다.')
  }

  const { password, classNo } = input
  if (
    typeof password !== 'string' ||
    password.length < PASSWORD_MIN ||
    password.length > PASSWORD_MAX
  ) {
    throw new HttpError(400, `비밀번호는 ${PASSWORD_MIN}~${PASSWORD_MAX}자여야 합니다.`)
  }
  if (classNo !== 1 && classNo !== 2 && classNo !== 3) {
    throw new HttpError(400, '분반을 골라 주세요.')
  }

  const name = checkText(input.name, '이름', NAME_MAX)
  const nickname = checkText(input.nickname, '닉네임', NICKNAME_MAX)
  return { loginId, password, classNo, name, nickname }
}
