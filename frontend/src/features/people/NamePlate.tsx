import { textWidth } from "../map/textWidth";
import type { PublicProfile } from "./profile";
import "./NamePlate.css";

type Props = {
  person: PublicProfile;
  scale: number; // 확대해도 글자 크기가 그대로이게 하는 배율
  isMine?: boolean;
};

// 지도를 확대했을 때 발밑에 보이는 "2분반 / 닉네임". 발밑 가운데가 (0, 0)이에요
export default function NamePlate({ person, scale, isMine = false }: Props) {
  const width = Math.max(48, textWidth(person.nickname) + 14);

  return (
    <g
      className={isMine ? "name-plate mine" : "name-plate"}
      transform={`scale(${scale})`}
    >
      <rect x={-width / 2} y={3} width={width} height={37} rx={9} />
      <text className="name-plate-team" y={16}>
        {person.team}분반
      </text>
      <text y={32.5}>{person.nickname}</text>
    </g>
  );
}
