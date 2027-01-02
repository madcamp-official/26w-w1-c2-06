import { useEffect, useState } from "react";

const REFRESH_TIME = 10_000; // 다른 사람이 바꾼 것도 보이게 10초마다 다시 받아요

// 화면을 열 때 서버에서 받아 오고, 열어 둔 동안 계속 새로 받아요.
// load는 렌더링마다 새로 만들어지지 않는 함수여야 해요
export function useServerData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null); // 아직 못 받았으면 null
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    let hasLeft = false; // 화면을 떠났는지

    async function refresh() {
      try {
        const newData = await load();
        if (hasLeft) return; // 화면을 떠난 뒤에 온 답은 버려요
        setData(newData);
        setError(null);
      } catch (newError) {
        if (!hasLeft) setError(newError);
      }
    }

    refresh();
    const timer = setInterval(refresh, REFRESH_TIME);
    return () => {
      hasLeft = true;
      clearInterval(timer);
    };
  }, [load]);

  return { data, error };
}
