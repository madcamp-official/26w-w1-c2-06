import { useState } from "react";
import { closeMyResult, getMyResults } from "../../api/meetings";
import { useServerData } from "../../api/useServerData";
import type { Status } from "../map/mockData";
import MeetingResult from "./MeetingResult";

// 아직 닫지 않은 내 모임 결과를 하나씩 띄워요. 로그인했을 때만 그려요
export default function MyMeetingResults({ myStatus }: { myStatus: Status }) {
  const { data } = useServerData("my-results", getMyResults); // 10초마다 새로 받아요
  const [closedIds, setClosedIds] = useState<number[]>([]);
  const results = (data ?? []).filter(({ id }) => !closedIds.includes(id));
  const first = results.at(0);

  function handleClose(id: number) {
    setClosedIds((ids) => [...ids, id]); // 서버의 답을 기다리지 않고 바로 닫아요
    closeMyResult(id).catch(() => {}); // 저장하지 못했으면 다음에 들어왔을 때 다시 떠요
  }

  if (!first) return null;
  // key가 바뀌면 다음 결과 창을 새로 열어요
  return (
    <MeetingResult
      key={first.id}
      meeting={first}
      restCount={results.length - 1}
      myStatus={myStatus}
      onClose={() => handleClose(first.id)}
    />
  );
}
