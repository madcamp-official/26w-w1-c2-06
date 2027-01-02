import { useCallback, useEffect, useRef, useState } from "react";

const REFRESH_TIME = 10_000; // 다른 사람이 바꾼 것도 보이게 10초마다 다시 받아요

// 화면을 열 때 서버에서 받아 오고, 열어 둔 동안 계속 새로 받아요.
// load는 렌더링마다 새로 만들어지지 않는 함수여야 해요
export function useServerData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null); // 아직 못 받았으면 null
  const [error, setError] = useState<unknown>(null);
  const lastTurn = useRef(0); // 몇 번째 요청인지

  // 지금까지 보낸 요청의 답이 나중에 와도 버리게 해요
  const ignoreOld = useCallback(() => {
    lastTurn.current++;
  }, []);

  const refresh = useCallback(() => {
    const turn = ++lastTurn.current;
    load().then(
      (newData) => {
        if (turn !== lastTurn.current) return; // 늦게 온 옛 답은 버려요
        setData(newData);
        setError(null);
      },
      (newError) => {
        if (turn === lastTurn.current) setError(newError);
      },
    );
  }, [load]);

  // 참여하기처럼 서버가 바뀐 것을 바로 돌려줬을 때 써요
  const replace = useCallback(
    (newData: T) => {
      ignoreOld();
      setData(newData);
      setError(null);
    },
    [ignoreOld],
  );

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_TIME);
    return () => {
      clearInterval(timer);
      ignoreOld();
    };
  }, [refresh, ignoreOld]);

  return { data, error, refresh, replace };
}
