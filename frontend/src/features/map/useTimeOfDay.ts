import { useEffect, useState } from "react";

// 하늘은 셋 중 하나예요. 이미지 파일 이름과 CSS에도 이 글자를 그대로 써요.
export type TimeOfDay = "day" | "dusk" | "night";

// 확인용: 주소 뒤에 ?time=day, ?time=dusk, ?time=night를 붙이면 시간과 상관없이 바뀌어요.
// 처음 열 때 한 번만 읽어서, 메뉴를 눌러 주소가 바뀌어도 그대로예요.
const forced = new URLSearchParams(window.location.search).get("time");

export function getTimeOfDay(): TimeOfDay {
  if (forced === "day" || forced === "dusk" || forced === "night")
    return forced;

  const koreaHour = (new Date().getUTCHours() + 9) % 24;
  if (koreaHour === 5) return "dusk"; // 오전 5~6시
  if (koreaHour === 17 || koreaHour === 18) return "dusk"; // 오후 5~7시
  if (koreaHour < 5 || koreaHour >= 19) return "night";
  return "day";
}

export function useTimeOfDay() {
  const [time, setTime] = useState(getTimeOfDay);

  // 화면을 켜 둔 채로 시간이 지나도 바뀌도록 1분마다 확인해요
  useEffect(() => {
    const timer = setInterval(() => setTime(getTimeOfDay()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // CSS가 시간에 맞는 색을 쓰도록 html 태그에 표시해요
  useEffect(() => {
    document.documentElement.dataset.theme = time;
  }, [time]);

  return time;
}
