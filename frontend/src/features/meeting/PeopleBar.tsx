import "./PeopleBar.css";

type Props = {
  minPeople: number;
  maxPeople: number;
};

// 캐릭터 줄 아래의 "최소 3명 / 최대 5명" 막대
export default function PeopleBar({ minPeople, maxPeople }: Props) {
  const optionalCount = maxPeople - minPeople;

  return (
    <div className="people-bar">
      <span style={{ flexGrow: minPeople }}>최소 {minPeople}명</span>
      {optionalCount > 0 && (
        <span className="optional" style={{ flexGrow: optionalCount }}>
          최대 {maxPeople}명
        </span>
      )}
    </div>
  );
}
