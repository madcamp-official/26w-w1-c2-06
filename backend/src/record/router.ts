import { Router } from "express";
import { sendOk } from "../global/http.ts";
import { getFirstDay, getRecord } from "./readRecord.ts";

export const recordRouter = Router();

// 며칠부터 기록이 있는지. 달력에서 누를 수 있는 날짜를 정할 때 써요
recordRouter.get("/api/records", async (_req, res) => {
  sendOk(res, "기록이 시작된 날을 조회했습니다.", {
    firstDay: await getFirstDay(),
  });
});

// 하루의 기록. 로그인하지 않아도 볼 수 있어요
recordRouter.get("/api/records/:day", async (req, res) => {
  sendOk(res, "하루의 기록을 조회했습니다.", {
    hours: await getRecord(req.params.day),
  });
});
