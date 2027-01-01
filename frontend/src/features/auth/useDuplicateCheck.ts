import { useState } from "react";

// 확인 전, 확인하는 중, 쓸 수 있음, 이미 있음, 형식이 틀림, 서버에 연결 안 됨
type Result = "none" | "checking" | "ok" | "taken" | "invalid" | "failed";

// 중복 확인 버튼 하나의 상태.
// 어떤 글자를 확인했는지 같이 기억해서, 글자를 고치면 저절로 "확인 전"이 돼요
export function useDuplicateCheck(
  value: string,
  findProblem: (value: string) => string | null,
  request: (value: string) => Promise<boolean>,
) {
  const [checked, setChecked] = useState({ value: "", result: "none" as Result });
  const result = checked.value === value ? checked.result : "none";

  async function check() {
    if (findProblem(value)) {
      setChecked({ value, result: "invalid" });
      return;
    }

    setChecked({ value, result: "checking" });
    let answer: Result = "failed";
    try {
      answer = (await request(value)) ? "ok" : "taken";
    } catch {
      // 서버에 연결하지 못하면 failed 그대로예요
    }
    // 답을 기다리는 사이에 다른 글자를 확인했으면 늦게 온 답은 버려요
    setChecked((now) => (now.value === value ? { value, result: answer } : now));
  }

  return { result, problem: findProblem(value), check };
}

export type DuplicateCheck = ReturnType<typeof useDuplicateCheck>;
