import type { Status } from '../map/mockData'

// 화면에 보여줄 상태 이름. 버튼과 말풍선이 같이 써요.
export const statusLabels: Record<Status, string> = {
  study: '몰입중',
  sleep: '자는중',
  eat: '식사중',
  rest: '휴식중',
  off: 'Day off',
  exercise: '운동중',
  game: '게임중',
  clean: '청소중',
  social: '친목중',
  idle: '', // 기본 캐릭터는 글씨가 없어요
}

export const statusList = Object.keys(statusLabels) as Status[]

// 사람이 직접 고를 수 있는 상태. 기본 캐릭터는 빼요
export const pickableStatuses = statusList.filter((status) => status !== 'idle')
