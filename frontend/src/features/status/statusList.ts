import type { Status } from '../map/mockData'

// 화면에 보여줄 상태 이름. 버튼과 말풍선이 같이 써요.
export const statusLabels: Record<Status, string> = {
  study: '공부중',
  sleep: '자는중',
  eat: '식사중',
  rest: '휴식중',
  off: 'Day off',
  idle: '', // 기본 캐릭터는 글씨가 없어요
}

export const statusList = Object.keys(statusLabels) as Status[]
