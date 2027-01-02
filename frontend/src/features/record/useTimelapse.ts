import { useEffect, useState } from "react";

// 하루를 재생해요. 1초에 한 시간씩, 24초면 끝나요.
// isReady: 그날 기록을 다 받았는지. 받기 전에는 0시에서 기다려요
export function useTimelapse(isReady: boolean) {
  const [time, setTime] = useState(0); // 0~24
  const [isOn, setIsOn] = useState(false);
  const isPlaying = isOn && isReady && time < 24;

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function next(now) {
      // 다른 탭에 다녀와도 갑자기 건너뛰지 않게 한 번에 0.1초까지만 가요
      const passed = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      setTime((time) => Math.min(24, time + passed));
      frame = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  return {
    time,
    isPlaying,
    isWaiting: isOn && !isReady,
    playFromStart() {
      setTime(0);
      setIsOn(true);
    },
    toggle() {
      if (time >= 24) setTime(0);
      setIsOn(!isPlaying);
    },
    // 재생 막대를 움직이면 그 시각에서 멈춰요
    seek(newTime: number) {
      setTime(Math.min(24, Math.max(0, newTime)));
      setIsOn(false);
    },
  };
}
