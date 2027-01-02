import express from "express";
import { authRouter } from "./auth/router.ts";
import { handleError, HttpError } from "./global/http.ts";
import { meetingRouter } from "./meeting/router.ts";
import { placeRouter } from "./place/router.ts";
import { recordRouter } from "./record/router.ts";
import { statusRouter } from "./status/router.ts";
import { fileURLToPath } from "node:url";

export const app = express();

// 요청은 위에서 아래로 차례대로 지나가요
app.use(express.json());
app.use(authRouter);
app.use(placeRouter);
app.use(statusRouter);
app.use(meetingRouter);
app.use(recordRouter);

// 배포할 때는 이 서버가 화면도 함께 보내요
const webFolder = fileURLToPath(
  new URL("../../frontend/dist", import.meta.url),
);
app.use(
  express.static(webFolder, {
    setHeaders(res, path) {
      // 그림을 화면마다 다시 확인하지 않고, 한 시간 동안은 받아 둔 것을 써요
      let cache = "public, max-age=3600, stale-while-revalidate=86400";
      // 이름에 글자가 붙는 파일(index-DuUd6BvQ.js)은 내용이 바뀌면 이름도 바뀌어서 계속 써도 돼요
      if (/-[\w-]{8}\.(js|css|woff2?)$/.test(path)) {
        cache = "public, max-age=31536000, immutable";
      }
      // 첫 화면은 늘 새로 확인해야 새로 배포한 것이 바로 보여요
      if (path.endsWith(".html")) cache = "no-cache";
      res.setHeader("cache-control", cache);
    },
  }),
);

// /meetings 같은 화면 주소로 바로 들어와도 열리게 해요
app.get(/^\/(?!api\/)/, (_req, res) =>
  res.sendFile("index.html", {
    root: webFolder,
    headers: { "cache-control": "no-cache" },
    cacheControl: false,
  }),
);

// 여기까지 왔으면 맞는 주소가 없었던 거예요
app.use(() => {
  throw new HttpError(404, "없는 주소입니다.");
});
app.use(handleError);
