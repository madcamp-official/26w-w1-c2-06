import type { Status } from "../map/mockData";

// 몰입중은 노트북 색이 다른 그림 세 가지를 돌려 써요. 다른 상태는 그림이 하나예요
const laptops = ["study-2", "study-4", "study-6"];

// 페이지를 열 때 한 번만 무작위로 뽑아요. 그래서 새로고침하기 전까지는 색이 그대로예요
function pickStart() {
  const last = sessionStorage.getItem("camp-laptop"); // 새로고침하기 전의 색
  const others = [0, 1, 2].filter((number) => String(number) !== last); // 바로 전 색은 빼요
  const next = others[Math.floor(Math.random() * others.length)];
  sessionStorage.setItem("camp-laptop", String(next));
  return next;
}
const start = pickStart();

// number로 노트북 색을 골라요. 기록 탭처럼 누구인지 모를 때는 이것을 바로 써요
export function getImage(status: Status, number: number) {
  if (status !== "study") return `${status}-1`;
  return laptops[(start + number) % laptops.length];
}

// 내 그림. 상태 고르기, 지도, 위쪽 메뉴, 모임이 모두 이것을 써서 색이 늘 같아요
export function getMyImage(status: Status) {
  return getImage(status, 0);
}

// 다른 사람의 그림. 닉네임으로 정해서, 지도를 새로 받아도 색이 깜빡이지 않아요
export function getPersonImage(status: Status, nickname: string) {
  let sum = 0;
  for (const letter of nickname) sum += letter.codePointAt(0)!;
  return getImage(status, sum);
}
