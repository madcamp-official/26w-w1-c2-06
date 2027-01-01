import type { Status } from "../map/mockData";
import type { Meeting } from "./mockMeetings";
import { getSeatImages } from "./seatImages";

const MAX_SEATS = 6; // 카드 한 줄에 들어가는 자리 수

type Props = {
  meeting: Meeting;
  seatCount: number; // 사람과 빈자리를 합친 자리 수
  myStatus: Status;
};

export default function MeetingSeats({ meeting, seatCount, myStatus }: Props) {
  const hiddenCount = seatCount - MAX_SEATS;
  const seats = getSeatImages(
    meeting,
    Math.min(seatCount, MAX_SEATS),
    myStatus,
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
