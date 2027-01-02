import { useCallback, useEffect, useRef, useState } from "react";
import { watchMeetings } from "./meetings";
import { getLoading, getSaved, setSaved } from "./serverCache";

const REFRESH_TIME = 10_000; // 알림을 놓쳐도 바뀐 것이 보이게 10초마다 다시 받아요

// 화면을 열면 전에 받은 것을 먼저 보여 주고, 열어 둔 동안 계속 새로 받아요.
// key는 무엇을 받았는지 구별하는 이름이에요. 예: "meetings", "meeting-1"
// load는 렌더링마다 새로 만들어지지 않는 함수여야 해요
export function useServerData<T>(key: string, load: () => Promise<T>) {
  const [data, setData] = useState(() => getSaved<T>(key)); // 아직 못 받았으면 null
  const [error, setError] = useState<unknown>(null);
  const lastTurn = useRef(0); // 몇 번째 요청인지

  // 지금까지 보낸 요청의 답이 나중에 와도 버리게 해요
  const ignoreOld = useCallback(() => {
    lastTurn.current++;
  }, []);

  const refresh = useCallback(() => {
    const turn = ++lastTurn.current;
    // 미리 받는 중이면 새로 묻지 않고 그 답을 써요
    (getLoading<T>(key) ?? load()).then(
      (newData) => {
        if (turn !== lastTurn.current) return; // 늦게 온 옛 답은 버려요
        setSaved(key, newData);
        setData(newData);
        setError(null);
      },
      (newError) => {
        if (turn === lastTurn.current) setError(newError);
      },
    );
  }, [key, load]);

  // 참여하기처럼 서버가 바뀐 것을 바로 돌려줬을 때 써요
  const replace = useCallback(
    (newData: T) => {
      ignoreOld();
      setSaved(key, newData);
      setData(newData);
      setError(null);
    },
    [key, ignoreOld],
  );

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_TIME);
    const stopWatching = watchMeetings(refresh); // 누가 바꾸면 바로 다시 받아요
    return () => {
      stopWatching();
      clearInterval(timer);
      ignoreOld();
    };
  }, [refresh, ignoreOld]);

  return { data, error, refresh, replace };
}
