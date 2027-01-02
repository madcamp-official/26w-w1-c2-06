import type { Me, PublicProfile } from "../people/profile";

// 내가 만든 사람인지, 참여한 사람인지, 아직 참여하지 않았는지
export type MyRole = "host" | "member" | null;

// 서버의 GET /api/meetings가 보내 주는 모임 하나
export type Meeting = {
  id: number;
  title: string;
  location: string;
  startAt: string; // 예: 2027-01-01T14:00:00.000Z
  confirmAt: string; // 확정 시간. 만든 사람이 정하고, startAt보다 최소 10분 전이에요
  minPeople: number; // 만든 사람 포함
  maxPeople: number;
  participantCount: number; // 지금까지 모인 사람 수
  myRole: MyRole;
};

// 모임에 모인 사람. 실명은 성사된 모임을 같이 하는 사람에게만 오고, 그 밖에는 null이에요
export type Member = PublicProfile & { name: string | null; isMe: boolean };

// 모임 보기에서만 더 받는 것
export type MeetingDetail = Meeting & {
  content: string;
  members: Member[]; // 먼저 온 사람부터. 만든 사람이 첫 번째예요
};

// 로그아웃하면 내가 만들거나 참여한 모임도 남의 모임처럼 보여요.
// 지금은 서버가 로그아웃을 몰라서 화면에서 가려요. 로그인을 서버에 연결하면 지울 거예요
export function seenBy<T extends Meeting>(me: Me | null, meeting: T): T {
  return me ? meeting : { ...meeting, myRole: null };
}
