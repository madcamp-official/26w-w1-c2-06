import type { Meeting } from "./mockMeetings";

// 참여한 사람에게 차례로 보여 줄 캐릭터
const characters = [
  "eat-1",
  "study-2",
  "off-1",
  "rest-2",
  "study-1",
  "eat-3",
  "off-3",
  "rest-1",
];
const MAX_SEATS = 6; // 카드 한 줄에 들어가는 자리 수

type Props = {
  meeting: Meeting;
  seatCount: number; // 사람과 빈자리를 합친 자리 수
};

export default function MeetingSeats({ meeting, seatCount }: Props) {
  const hiddenCount = seatCount - MAX_SEATS;

  const seats = Array.from(
    { length: Math.min(seatCount, MAX_SEATS) },
    (_, i) => {
      if (i < meeting.participantCount)
        return characters[(meeting.id * 3 + i) % characters.length];
      return i < meeting.minPeople ? "seat-needed" : "seat-optional"; // 진한 점선은 최소 인원까지
    },
  );

  return (
    <div className="meeting-seats">
      {seats.map((image, i) => (
        <img key={i} src={`/assets/characters/${image}.svg`} alt="" />
      ))}
      {hiddenCount > 0 && <span>+{hiddenCount}</span>}
    </div>
  );
}
