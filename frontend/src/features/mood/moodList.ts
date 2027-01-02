// 기분 이모티콘. 상태(몰입중, 식사중...)와는 따로 골라요.
export type Mood = 'panic' | 'cruise' | 'lazy' | 'sleepy' | 'hungry' | 'cry' | 'debate' | 'fun'

// 이모티콘 아래에 보여줄 이름. 그림 파일은 public/assets/moods/에 같은 이름으로 있어요.
export const moodLabels: Record<Mood, string> = {
  panic: '멘붕',
  cruise: '순항중',
  lazy: '하기 싫음',
  sleepy: '졸림',
  hungry: '배고픔',
  cry: '울고싶음',
  debate: '토론 중',
  fun: '재밌음',
}

export const moodList = Object.keys(moodLabels) as Mood[]
