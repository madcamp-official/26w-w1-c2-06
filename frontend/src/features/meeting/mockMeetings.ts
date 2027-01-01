import { getMeetingStatus } from "./meetingStatus";
import { koreaTime } from "./meetingTime";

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
};

// 서버가 생기기 전까지 쓰는 가짜 데이터.
// koreaTime(며칠 뒤, 시, 분): 0은 오늘, 1은 내일, -1은 어제
const mockMeetings: Meeting[] = [
  {
    id: 1,
    title: "야식 같이 시켜 먹을 사람!",
    location: "N1 1층 로비",
    startAt: koreaTime(0, 23, 0),
    confirmAt: koreaTime(0, 22, 30),
    minPeople: 3,
    maxPeople: 5,
    participantCount: 3,
  },
  {
    id: 2,
    title: "오리연못 한 바퀴 산책해요",
    location: "오리연못 앞",
    startAt: koreaTime(0, 20, 30),
    confirmAt: koreaTime(0, 20, 0),
    minPeople: 3,
    maxPeople: 4,
    participantCount: 2,
  },
  {
    id: 3,
    title: "카이마루 저녁 같이 가요",
    location: "카이마루 앞",
    startAt: koreaTime(0, 18, 30),
    confirmAt: koreaTime(0, 18, 10),
    minPeople: 2,
    maxPeople: 4,
    participantCount: 4,
  },
  {
    id: 4,
    title: "운동장에서 캐치볼 하실 분",
    location: "E17 운동장",
    startAt: koreaTime(1, 16, 0),
    confirmAt: koreaTime(1, 15, 0),
    minPeople: 2,
    maxPeople: 4,
    participantCount: 1,
  },
  {
    id: 5,
    title: "아침 커피 마시러 가요",
    location: "E9 학술문화관 앞",
    startAt: koreaTime(1, 9, 0),
    confirmAt: koreaTime(1, 8, 30),
    minPeople: 2,
    maxPeople: 5,
    participantCount: 3,
  },
  {
    id: 6,
    title: "밤샘 코딩 메이트 구해요",
    location: "E3 1층",
    startAt: koreaTime(1, 22, 0),
    confirmAt: koreaTime(1, 21, 0),
    minPeople: 3,
    maxPeople: 6,
    participantCount: 2,
  },
  {
    id: 7,
    title: "보드게임 한 판 하실 분",
    location: "N1 휴게실",
    startAt: koreaTime(-1, 20, 0),
    confirmAt: koreaTime(-1, 19, 30),
    minPeople: 3,
    maxPeople: 6,
    participantCount: 5,
  },
  {
    id: 8,
    title: "어은동 떡볶이 먹으러 가요",
    location: "E1 정문",
    startAt: koreaTime(-1, 18, 0),
    confirmAt: koreaTime(-1, 17, 30),
    minPeople: 3,
    maxPeople: 5,
    participantCount: 2,
  },
  {
    id: 9,
    title: "점심 먹고 오리연못 산책",
    location: "오리연못 앞",
    startAt: koreaTime(-1, 13, 0),
    confirmAt: koreaTime(-1, 12, 50),
    minPeople: 2,
    maxPeople: 4,
    participantCount: 3,
  },
  {
    id: 10,
    title: "아침 러닝 같이 뛰어요",
    location: "E17 운동장",
    startAt: koreaTime(-3, 7, 0),
    confirmAt: koreaTime(-3, 6, 40),
    minPeople: 2,
    maxPeople: 6,
    participantCount: 4,
  },
  {
    id: 11,
    title: "밤샘 코딩 메이트 구해요",
    location: "E3 1층",
    startAt: koreaTime(-3, 22, 0),
    confirmAt: koreaTime(-3, 21, 30),
    minPeople: 2,
    maxPeople: 4,
    participantCount: 2,
  },
];

const startTime = (meeting: Meeting) => new Date(meeting.startAt).getTime();

// 끝난 모임: 시작 시간이 지났거나, 확정 시간에 인원이 모자라 무산된 모임
function isPast(meeting: Meeting) {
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
export type NewMeeting = Omit<Meeting, "id" | "participantCount"> & {
  content: string;
};

// 새 모임을 목록에 넣어요. 만든 사람이 첫 번째 참여자예요.
// 가짜 데이터라서 새로고침하면 사라져요
export function addMeeting(newMeeting: NewMeeting) {
  const id = Math.max(...mockMeetings.map((meeting) => meeting.id)) + 1;
  mockMeetings.push({ ...newMeeting, id, participantCount: 1 });
}
