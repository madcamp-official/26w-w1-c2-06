import type { Status } from "../features/map/mockData";
import { request } from "./request";

// 한 시간 동안 한 건물에서 같은 상태였던 사람 수
export type Count = { placeId: string; status: Status; count: number };

// 기록이 시작된 날. 예: "2027-01-01". 아직 기록이 없으면 null이에요
export async function getFirstDay(): Promise<string | null> {
  return (await request("GET", "/api/records")).firstDay;
}

// 하루의 기록. 0시부터 23시까지 24칸이에요
export async function getRecord(day: string): Promise<Count[][]> {
  return (await request("GET", `/api/records/${day}`)).hours;
}
