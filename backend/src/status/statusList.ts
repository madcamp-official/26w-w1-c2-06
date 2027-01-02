// 고를 수 있는 값들. 프론트의 이름과 똑같아야 해요.

// 프론트의 features/map/map-layout.json
export const placeIds = [
  "dorm-north", // 북측 기숙사
  "n1", // N1 IT융합빌딩
  "kaimaru", // N11 카이마루
  "gym", // N3 스포츠컴플렉스
  "library", // E9 학술문화관
  "e3", // E3 정보전자공학동
  "field", // E17 운동장
  "dorm-west", // W4 서측 기숙사
  "pond", // 오리연못
];

// 프론트의 features/status/statusList.ts
export const statusList = [
  "study", // 몰입중
  "sleep", // 자는중
  "eat", // 식사중
  "rest", // 휴식중
  "off", // Day off
  "exercise", // 운동중
  "game", // 게임중
  "clean", // 청소중
  "social", // 친목중
  "idle", // 상태를 안 고른 기본 캐릭터
] as const;
export type Status = (typeof statusList)[number];

// 프론트의 features/mood/moodList.ts
export const moodList = [
  "panic", // 멘붕
  "cruise", // 순항중
  "lazy", // 하기 싫음
  "sleepy", // 졸림
  "hungry", // 배고픔
  "cry", // 울고싶음
  "debate", // 토론 중
  "fun", // 재밌음
];
