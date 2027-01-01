import { mockCrowds, type Status } from "../map/mockData";
import type { Me, PublicProfile, Team } from "./profile";

// 서버가 생기기 전까지 쓰는 가짜 사람 60명. 닉네임과 실명은 모두 지어낸 것이에요
const nicknames = [
  "라면러버 새벽코딩 콩떡 버그사냥꾼 민트초코 커밋장인 감자튀김 두부 졸린판다 오리집사",
  "초코송이 디버깅왕 모카 산책러 구름빵 배고픈곰 햄찌 세미콜론 단팥빵 야식대장",
  "노을 젤리곰 카페인중독 딸기우유 밤양갱 펭귄 치즈볼 말랑이 복숭아 고구마",
  "별사탕 낮잠왕 토끼굴 푸딩 호떡 레몬 탕후루 꿀벌 기린 만두",
  "라떼 수달 바나나킥 옥수수 참새 코코아 망고 쿼카 붕어빵 도토리",
  "식빵 해파리 멜론소다 유자차 다람쥐 군밤 크루아상 여우비 솜사탕 자몽",
]
  .join(" ")
  .split(" ");

const familyNames = [..."박이최정강조윤장임한"];
const givenNames = ["하늘", "바다", "나무", "이슬", "가람", "노을"];

const mockPeople: Me[] = nicknames.map((nickname, i) => ({
  team: (((i * 7 + 2) % 3) + 1) as Team,
  nickname,
  name: familyNames[i % 10] + givenNames[(i + Math.floor(i / 10)) % 6],
}));

// 번호가 사람 수를 넘으면 처음부터 다시 세요
export function getMockPerson(index: number): Me {
  return mockPeople[index % mockPeople.length];
}

export function isMockNickname(nickname: string) {
  return nicknames.includes(nickname);
}

// 한 건물에서 어떤 상태인 index번째 사람이 전체에서 몇 번째 사람인지.
// 골라 보기나 밤낮이 바뀌어도 같은 사람은 늘 같은 번호예요
function getPersonNumber(placeId: string, status: Status, index: number) {
  let number = 0;
  for (const [id, counts] of Object.entries(mockCrowds)) {
    for (const key of Object.keys(counts) as Status[]) {
      if (id === placeId && key === status) return number + index;
      number += counts[key] ?? 0;
    }
  }
  return number + index;
}

// 지도에 있는 사람. 지도에서는 실명을 쓰지 않으니 빼고 줘요
export function getPersonOnMap(
  placeId: string,
  status: Status,
  index: number,
): PublicProfile {
  const { team, nickname } = getMockPerson(
    getPersonNumber(placeId, status, index),
  );
  return { team, nickname };
}
