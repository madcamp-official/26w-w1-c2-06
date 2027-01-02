import type {
  Meeting,
  MeetingDetail,
  MeetingResultData,
  Member,
} from "../features/meeting/meeting";
import type { Team } from "../features/people/profile";
import { request } from "./request";
import { getSaved, setSaved } from "./serverCache";

// 서버는 분반을 classNo라고 부르고, 화면에서는 team이라고 불러요
type ServerMember = Omit<Member, "team"> & { classNo: Team };
type ServerDetail = Omit<MeetingDetail, "members"> & {
  members: ServerMember[];
};

function toDetail({ members, ...meeting }: ServerDetail): MeetingDetail {
  return {
    ...meeting,
    members: members.map(({ classNo, ...member }) => ({
      ...member,
      team: classNo,
    })),
  };
}

// 모임 만들기 화면에서 보내는 값
type NewMeeting = Omit<
  MeetingDetail,
  "id" | "participantCount" | "myRole" | "members"
>;

type Meetings = { open: Meeting[]; past: Meeting[] };

let creating: Promise<unknown> = Promise.resolve(); // 지금 올리는 중인 모임

// 모집 중인 모임과 지난 모임을 한 번에 받아요
export async function getMeetings(): Promise<Meetings> {
  await creating; // 방금 올린 모임이 목록에서 잠깐 사라지지 않게 기다려요
  const [open, past] = await Promise.all([
    request("GET", "/api/meetings"),
    request("GET", "/api/meetings/past"),
  ]);
  return { open, past };
}

// 모임 하나. 내용과 모인 사람까지 있어요
export async function getMeeting(id: string) {
  return toDetail(await request("GET", `/api/meetings/${id}`));
}

// 누가 모임을 만들거나 참여하면 불러 줘요. 알림은 map.ts의 watchMap이 받아서 전해 줘요.
// 돌려주는 함수를 부르면 그만 받아요
export function watchMeetings(onChange: () => void) {
  window.addEventListener("meetings-changed", onChange);
  return () => window.removeEventListener("meetings-changed", onChange);
}

// 모임 만들기. 만든 사람이 첫 번째 참여자가 돼요.
// 서버의 답이 오기 전에 목록에 먼저 넣어서, 바로 목록으로 가도 보여요
export function createMeeting(newMeeting: NewMeeting) {
  const created = request("POST", "/api/meetings", newMeeting);
  creating = created.catch(() => {});

  const meetings = getSaved<Meetings>("meetings");
  if (meetings) {
    const card: Meeting = {
      ...newMeeting,
      id: 0, // 진짜 번호는 서버가 정해요
      participantCount: 1,
      myRole: "host",
    };
    const toTime = (meeting: Meeting) => new Date(meeting.startAt).getTime();
    const open = [...meetings.open, card].sort((a, b) => toTime(a) - toTime(b));
    setSaved("meetings", { ...meetings, open });
    // 올리지 못했으면 넣어 둔 카드를 빼요
    created.catch(() => setSaved("meetings", meetings));
  }
  return created;
}

// 참여하기. 바뀐 모임을 돌려줘요
export async function joinMeeting(id: number) {
  return toDetail(await request("POST", `/api/meetings/${id}/participants`));
}

// 참여 취소. 바뀐 모임을 돌려줘요
export async function leaveMeeting(id: number) {
  return toDetail(
    await request("DELETE", `/api/meetings/${id}/participants/me`),
  );
}

// 모임 삭제. 만든 사람만 할 수 있어요
export async function deleteMeeting(id: number) {
  await request("DELETE", `/api/meetings/${id}`);

  // 목록으로 돌아갔을 때 지운 모임이 잠깐 보이지 않게 기억해 둔 것에서도 빼요
  const meetings = getSaved<Meetings>("meetings");
  if (meetings) {
    const open = meetings.open.filter((meeting) => meeting.id !== id);
    setSaved("meetings", { ...meetings, open });
  }
}

// 확정, 무산, 삭제됐는데 내가 아직 닫지 않은 모임 결과. 먼저 정해진 것부터 와요
export async function getMyResults(): Promise<MeetingResultData[]> {
  const results: (ServerDetail & Pick<MeetingResultData, "status">)[] =
    await request("GET", "/api/me/meeting-results");
  return results.map((result) => ({
    ...toDetail(result),
    status: result.status,
  }));
}

// 결과 창의 X를 눌렀을 때. 서버가 기억해서 다른 컴퓨터에서도 다시 뜨지 않아요
export async function closeMyResult(meetingId: number) {
  await request("DELETE", `/api/me/meeting-results/${meetingId}`);
}
