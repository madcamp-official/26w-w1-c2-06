import { HttpError } from '../global/http.ts'
import { moodList, placeIds, statusList, type Status } from './statusList.ts'

// 사용자가 화면에서 고른 것
export type Choice = {
  placeId: string | null // 캠퍼스 밖이면 null
  status: Status
  mood: string | null // 안 골랐으면 null
}

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return list.includes(value as T)
}

// 화면에서 온 값이 우리가 아는 값인지 하나씩 확인해요.
// 주소만 알면 누구나 아무 값이나 보낼 수 있어서 서버에서 꼭 확인해야 해요.
export function checkChoice(body: unknown): Choice {
  const { placeId, status, mood = null } = (body ?? {}) as Record<string, unknown>

  if (!isOneOf(statusList, status)) {
    throw new HttpError(400, '올바르지 않은 상태입니다.')
  }
  if (mood !== null && !isOneOf(moodList, mood)) {
    throw new HttpError(400, '올바르지 않은 기분입니다.')
  }

  // 캠퍼스 밖이면 장소가 없어요. 이때는 Day off만 돼요.
  if (placeId === null && status === 'off') return { placeId, status, mood }

  if (!isOneOf(placeIds, placeId)) {
    throw new HttpError(404, '존재하지 않는 장소입니다.')
  }
  return { placeId, status, mood }
}
