// 서버가 거절했을 때의 에러. message는 화면에 그대로 보여 줘도 돼요
export class RequestError extends Error {
  status: number; // 404면 없는 것, 409면 지금은 할 수 없는 일

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// 서버에 요청을 보내고, 답에서 data만 꺼내 돌려줘요
export async function request(method: string, path: string, body?: unknown) {
  const res = await fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const answer = await res.json().catch(() => null); // 서버가 꺼져 있으면 JSON이 아니에요
  if (!res.ok || !answer) {
    throw new RequestError(
      res.status,
      answer?.message ?? "서버에 연결하지 못했어요.",
    );
  }
  return answer.data;
}
