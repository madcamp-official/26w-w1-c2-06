import type { Me } from "../people/profile";
import { getMeetingStatus } from "./meetingStatus";
import { koreaTime } from "./meetingTime";

// 내가 만든 사람인지, 참여한 사람인지, 아직 참여하지 않았는지
export type MyRole = "host" | "member" | null;

// 서버의 GET /api/meetings 응답과 이름을 맞췄어요
export type Meeting = {
  id: number;
  title: string;
  content?: string; // 내용. 목록에는 없고 모임 보기 화면에서 써요
  location: string;
  startAt: string; // 예: 2027-01-01T23:00:00+09:00
  confirmAt: string; // 확정 시간. 만든 사람이 정하고, startAt보다 최소 10분 전이에요
  minPeople: number; // 만든 사람 포함
  maxPeople: number;
  participantCount: number; // 지금까지 모인 사람 수
  myRole: MyRole;
};

// 서버가 생기기 전까지 쓰는 가짜 데이터.
// koreaTime(며칠 뒤, 시, 분): 0은 오늘, 1은 내일, -1은 어제
let mockMeetings: Meeting[] = [
  {
    id: 1,
    title: "야식 같이 시켜 먹을 사람!",
    content: "치킨 먹고 싶은데 혼자 시키기엔 많아서 올려요. 메뉴는 만나서 같이 정해요!\n다른 분반이어도 편하게 오세요.",
    location: "N1 1층 로비",
    startAt: koreaTime(0, 23, 0),
    confirmAt: koreaTime(0, 22, 30),
    minPeople: 3,
    maxPeople: 5,
    participantCount: 3,
    myRole: null,
  },
  {
    id: 2,
    title: "오리연못 한 바퀴 산책해요",
    content: "저녁 먹고 한 바퀴 천천히 걸어요. 오리도 보고 바람도 쐬어요.",
    location: "오리연못 앞",
    startAt: koreaTime(0, 20, 30),
    confirmAt: koreaTime(0, 20, 0),
    minPeople: 3,
    maxPeople: 4,
    participantCount: 2,
    myRole: null,
  },
  {
    id: 3,
    title: "카이마루 저녁 같이 가요",
    content: "카이마루에서 저녁 먹어요. 메뉴는 가서 각자 골라요.",
    location: "카이마루 앞",
    startAt: koreaTime(0, 18, 30),
    confirmAt: koreaTime(0, 18, 10),
    minPeople: 2,
    maxPeople: 4,
    participantCount: 4,
    myRole: null,
  },
  {
    id: 4,
    title: "운동장에서 캐치볼 하실 분",
    content: "글러브는 두 개 있어요. 처음 해 보는 분도 괜찮아요!",
    location: "E17 운동장",
    startAt: koreaTime(1, 16, 0),
    confirmAt: koreaTime(1, 15, 0),
    minPeople: 2,
    maxPeople: 4,
    participantCount: 1,
    myRole: null,
  },
  {
    id: 5,
    title: "아침 커피 마시러 가요",
    content: "아침에 커피 한 잔 마시고 같이 작업하러 가요.",
    location: "E9 학술문화관 앞",
    startAt: koreaTime(1, 9, 0),
    confirmAt: koreaTime(1, 8, 30),
    minPeople: 2,
    maxPeople: 5,
    participantCount: 3,
    myRole: "member",
  },
  {
    id: 6,
    title: "밤샘 코딩 메이트 구해요",
    content: "서로 졸지 않게 깨워 주면서 코딩해요. 간식은 제가 가져갈게요!",
    location: "E3 1층",
    startAt: koreaTime(1, 22, 0),
    confirmAt: koreaTime(1, 21, 0),
    minPeople: 3,
    maxPeople: 6,
    participantCount: 2,
    myRole: "host",
  },
  {
    id: 7,
    title: "보드게임 한 판 하실 분",
    content: "쉬는 시간에 보드게임 한 판 해요. 규칙은 알려 드릴게요.",
    location: "N1 휴게실",
    startAt: koreaTime(-1, 20, 0),
    confirmAt: koreaTime(-1, 19, 30),
    minPeople: 3,
    maxPeople: 6,
    participantCount: 5,
    myRole: "member",
  },
  {
    id: 8,
    title: "어은동 떡볶이 먹으러 가요",
    content: "어은동까지 걸어가서 떡볶이 먹고 와요.",
    location: "E1 정문",
    startAt: koreaTime(-1, 18, 0),
    confirmAt: koreaTime(-1, 17, 30),
    minPeople: 3,
    maxPeople: 5,
    participantCount: 2,
    myRole: "member",
  },
  {
    id: 9,
    title: "점심 먹고 오리연못 산책",
    content: "점심 먹고 소화시킬 겸 한 바퀴 돌아요.",
    location: "오리연못 앞",
    startAt: koreaTime(-1, 13, 0),
    confirmAt: koreaTime(-1, 12, 50),
    minPeople: 2,
    maxPeople: 4,
    participantCount: 3,
    myRole: null,
  },
  {
    id: 10,
    title: "아침 러닝 같이 뛰어요",
    content: "운동장을 천천히 다섯 바퀴 뛰어요.",
    location: "E17 운동장",
    startAt: koreaTime(-3, 7, 0),
    confirmAt: koreaTime(-3, 6, 40),
    minPeople: 2,
    maxPeople: 6,
    participantCount: 4,
    myRole: null,
  },
  {
    id: 11,
    title: "밤샘 코딩 메이트 구해요",
    content: "밤새 코딩할 분, 같이 힘내요!",
    location: "E3 1층",
    startAt: koreaTime(-3, 22, 0),
    confirmAt: koreaTime(-3, 21, 30),
    minPeople: 2,
    maxPeople: 4,
    participantCount: 2,
    myRole: "host",
  },
];

const startTime = (meeting: Meeting) => new Date(meeting.startAt).getTime();

// 끝난 모임: 시작 시간이 지났거나, 확정 시간에 인원이 모자라 무산된 모임
export function isPast(meeting: Meeting) {
  return (
    startTime(meeting) <= Date.now() || getMeetingStatus(meeting) === "canceled"
  );
}

// 모집 중이거나 확정되어 시작을 기다리는 모임: 곧 시작하는 것부터
export function getOpenMeetings() {
  return mockMeetings
    .filter((meeting) => !isPast(meeting))
    .sort((a, b) => startTime(a) - startTime(b));
}

// 지난 모임: 최근 것부터
export function getPastMeetings() {
  return mockMeetings
    .filter((meeting) => isPast(meeting))
    .sort((a, b) => startTime(b) - startTime(a));
}

// 모임 만들기 화면에서 보내는 값
export type NewMeeting = Omit<Meeting, "id" | "participantCount" | "myRole"> & {
  content: string;
};

// 새 모임을 목록에 넣어요. 만든 사람이 첫 번째 참여자예요.
// 가짜 데이터라서 새로고침하면 사라져요
export function addMeeting(newMeeting: NewMeeting) {
  const id = Math.max(...mockMeetings.map((meeting) => meeting.id)) + 1;
  mockMeetings.push({ ...newMeeting, id, participantCount: 1, myRole: "host" });
}

export function findMeeting(id: number) {
  return mockMeetings.find((meeting) => meeting.id === id);
}

// 로그인 전이면 내가 만들거나 참여한 모임도 남의 모임처럼 보여요
export function seenBy(me: Me | null, meeting: Meeting): Meeting {
  return me ? meeting : { ...meeting, myRole: null };
}

// 모임 하나를 바꾼 것으로 갈아 끼워요
function replaceMeeting(changed: Meeting) {
  mockMeetings = mockMeetings.map((meeting) =>
    meeting.id === changed.id ? changed : meeting,
  );
  return changed;
}

// 아래 셋은 나중에 서버 호출로 바꿀 곳이에요.
// 확정 시간이 지나면 참여, 취소, 삭제를 할 수 없어서 원래 모임을 그대로 돌려줘요

// 참여하기
export function joinMeeting(meeting: Meeting) {
  const canJoin =
    getMeetingStatus(meeting) === "recruiting" &&
    meeting.myRole === null &&
    meeting.participantCount < meeting.maxPeople;
  if (!canJoin) return meeting;

  return replaceMeeting({
    ...meeting,
    participantCount: meeting.participantCount + 1,
    myRole: "member",
  });
}

// 참여 취소
export function leaveMeeting(meeting: Meeting) {
  const canLeave =
    getMeetingStatus(meeting) === "recruiting" && meeting.myRole === "member";
  if (!canLeave) return meeting;

  return replaceMeeting({
    ...meeting,
    participantCount: meeting.participantCount - 1,
    myRole: null,
  });
}

// 모임 삭제. 만든 사람만 할 수 있고, 지웠으면 true를 돌려줘요
export function deleteMeeting(meeting: Meeting) {
  const canDelete =
    getMeetingStatus(meeting) === "recruiting" && meeting.myRole === "host";
  if (canDelete)
    mockMeetings = mockMeetings.filter(({ id }) => id !== meeting.id);
  return canDelete;
}
