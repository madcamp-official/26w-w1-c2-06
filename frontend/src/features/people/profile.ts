export const teams = [1, 2, 3] as const; // 분반
export type Team = (typeof teams)[number];

// 지도와 모임에서 누구에게나 보이는 정보
export type PublicProfile = {
  team: Team;
  nickname: string;
};

// 로그인한 나. 실명은 나와, 성사된 모임을 같이 하는 사람만 볼 수 있어요
export type Me = PublicProfile & {
  name: string;
};
