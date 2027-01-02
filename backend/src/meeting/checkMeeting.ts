import { HttpError } from '../global/http.ts'

// 프론트의 features/meeting/meetingForm.ts와 같은 규칙이에요. 한쪽을 고치면 다른 쪽도 고쳐 주세요.
const TITLE_MAX = 20
const LOCATION_MAX = 50
const CONTENT_MAX = 500
const PEOPLE_MIN = 2
const PEOPLE_MAX = 10
const CONFIRM_GAP = 10 // 확정 시간은 모임보다 최소 10분 전
const DAY_COUNT = 14 // 모임 날짜는 오늘부터 2주 안

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// 모임 만들기 화면에서 보내는 값
export type NewMeeting = {
  title: string
  content: string
  location: string
  startAt: Date
  confirmAt: Date
  minPeople: number
  maxPeople: number
}

// 앞뒤 빈칸을 뺀 글. 비었거나 너무 길면 거절해요
function checkText(value: unknown, name: string, max: number): string {
  const text = typeof value === 'string' ? value.trim() : ''
  if (text === '') throw new HttpError(400, `${name}을(를) 써 주세요.`)
  if (text.length > max) {
    throw new HttpError(400, `${name}은(는) ${max}자까지 쓸 수 있습니다.`)
  }
  return text
}

// "2027-01-01T23:00:00+09:00"처럼 시간대까지 적힌 글만 받아요.
// 시간대(+09:00이나 Z)가 없으면 서버가 어디에 있는지에 따라 다른 시각이 돼요
function checkTime(value: unknown, name: string): Date {
  const pattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/
  const time = new Date(typeof value === 'string' && pattern.test(value) ? value : NaN)
  if (Number.isNaN(time.getTime())) {
    throw new HttpError(400, `${name}이 올바르지 않습니다.`)
  }
  return time
}

function checkPeople(value: unknown, name: string): number {
  const isOk = Number.isInteger(value) && Number(value) >= PEOPLE_MIN && Number(value) <= PEOPLE_MAX
  if (!isOk) {
    throw new HttpError(400, `${name}은 ${PEOPLE_MIN}~${PEOPLE_MAX}명이어야 합니다.`)
  }
  return Number(value)
}

// 1970년부터 한국 날짜로 며칠째인지
function koreaDay(time: Date) {
  return Math.floor((time.getTime() + 9 * HOUR) / DAY)
}

// 화면에서 온 값을 하나씩 확인해요. 화면을 거치지 않고 보낼 수도 있어서 서버에서도 꼭 확인해요
export function checkMeeting(body: unknown, now: Date): NewMeeting {
  const input = (body ?? {}) as Record<string, unknown>

  const title = checkText(input.title, '제목', TITLE_MAX)
  const content = checkText(input.content, '내용', CONTENT_MAX)
  const location = checkText(input.location, '장소', LOCATION_MAX)
  const startAt = checkTime(input.startAt, '모임 시간')
  const confirmAt = checkTime(input.confirmAt, '확정 시간')
  const minPeople = checkPeople(input.minPeople, '최소 인원')
  const maxPeople = checkPeople(input.maxPeople, '최대 인원')

  if (minPeople > maxPeople) {
    throw new HttpError(400, '최대 인원은 최소 인원보다 적을 수 없습니다.')
  }
  if (koreaDay(startAt) - koreaDay(now) >= DAY_COUNT) {
    throw new HttpError(400, '모임은 오늘부터 2주 안으로만 만들 수 있습니다.')
  }
  if (confirmAt <= now) {
    throw new HttpError(400, '확정 시간은 지금보다 뒤여야 합니다.')
  }
  if (startAt.getTime() - confirmAt.getTime() < CONFIRM_GAP * MINUTE) {
    throw new HttpError(400, `확정 시간은 모임보다 최소 ${CONFIRM_GAP}분 전이어야 합니다.`)
  }

  return { title, content, location, startAt, confirmAt, minPeople, maxPeople }
}
