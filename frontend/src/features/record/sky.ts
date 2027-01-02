// 하루의 시각(0~24)에 맞는 하늘과 글자 판의 색을 정해요

export function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

// 0에서 1까지 천천히 시작해서 천천히 끝나요
export function ease(value: number) {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
}

export function between(from: number, to: number, ratio: number) {
  return from + (to - from) * ratio;
}

// from시부터 to시까지 0에서 1로 바뀌어요
function change(time: number, from: number, to: number) {
  return ease((time - from) / (to - from));
}

// 밤의 정도: 0은 낮, 0.5는 노을, 1은 밤.
// 5시대와 18시대는 지도 탭처럼 노을이고, 그 앞뒤로 서서히 이어져요
export function getNight(time: number) {
  if (time < 12) {
    return 1 - 0.5 * change(time, 4.3, 5.1) - 0.5 * change(time, 5.9, 6.7);
  }
  return 0.5 * change(time, 17.3, 18.1) + 0.5 * change(time, 18.9, 19.7);
}

// 글자 판은 중간 색이면 읽기 어려워서 짧게 바꿔요. 노을일 때는 낮 색이에요
export function getPanelNight(time: number) {
  if (time < 12) return 1 - change(time, 4.65, 4.95);
  return change(time, 19.1, 19.4);
}

// index.css에 있는 [낮 색, 밤 색]. 노을은 지도 바탕에만 써요
const colors = {
  page: ["#fffefb", "#151b3d"],
  text: ["#2b2a26", "#f3f1e4"],
  panel: ["#ffffff", "#1f274f"],
  line: ["#2b2a26", "#59639a"],
  button: ["#f3f2ec", "#39447a"],
  "button-hover": ["#eae8de", "#47538f"],
  label: ["#ffffff", "#232b57"],
  count: ["#4d7a1f", "#ffe27a"],
  picked: ["#2b2a26", "#ffe27a"],
  "picked-text": ["#ffffff", "#2b2a26"],
  muted: ["#5c5a52", "#c5cae6"],
  bar: ["#a9cf63", "#ffe27a"], // 상태별 인원 막대
};
// 지도 그림의 바탕색과 같아야 경계가 안 보여요
export const DAY_SKY = "#fffdfc";
const DUSK_SKY = "#ecb18f";
export const NIGHT_SKY = "#151b3d";

function mix(from: string, to: string, ratio: number) {
  const parts = [1, 3, 5].map((i) => {
    const a = parseInt(from.slice(i, i + 2), 16);
    const b = parseInt(to.slice(i, i + 2), 16);
    return Math.round(between(a, b, ratio));
  });
  return `rgb(${parts.join(" ")})`;
}

// CSS 변수의 이름과 값
export function getColors(panelNight: number) {
  return Object.entries(colors).map(([name, [day, night]]) => [
    `--${name}`,
    mix(day, night, panelNight),
  ]);
}

// 좁은 창에서 지도 아래까지 이어지는 바탕. 낮에서 노을, 노을에서 밤으로 이어져요
export function getSky(night: number) {
  if (night < 0.5) return mix(DAY_SKY, DUSK_SKY, night * 2);
  return mix(DUSK_SKY, NIGHT_SKY, night * 2 - 1);
}

// 새벽 3시, 낮 12시, 밤 11시
export function formatHour(hour: number) {
  if (hour === 0) return "자정";
  if (hour < 6) return `새벽 ${hour}시`;
  if (hour < 12) return `아침 ${hour}시`;
  if (hour === 12) return "낮 12시";
  if (hour < 18) return `오후 ${hour - 12}시`;
  if (hour < 21) return `저녁 ${hour - 12}시`;
  return `밤 ${hour - 12}시`;
}
