# 지도 서버

Node.js 24 이상과 MySQL 프로그램(`mysqld`)이 필요해요.

```bash
npm install
cp .env.example .env
npm run db         # 개발용 DB 켜기. 켜 둔 채로 새 터미널을 여세요
npm run db:setup   # 처음 한 번: 표와 가짜 사용자 6명 만들기
npm run dev        # http://localhost:3000. 코드를 고치면 Ctrl+C로 끄고 다시 켜세요
npm run db:studio  # DB 안의 표를 브라우저에서 보기
npm test           # 자동 검사
```

로그인하면 서버가 쿠키를 줘서 2월 1일 밤 12시까지 유지돼요. 로그인 화면을 연결하기 전까지는 `x-dev-user: 1` 헤더(1~6)로도 누구인지 알릴 수 있어요.

| 요청 | 하는 일 | 보낼 내용 |
|---|---|---|
| `GET /api/me` | 내 분반·이름·닉네임. 로그인 안 했으면 `null` | |
| `GET /api/auth/login-id/:loginId` | 쓸 수 있는 아이디면 `true` | |
| `GET /api/auth/nickname/:nickname` | 쓸 수 있는 닉네임이면 `true` | |
| `POST /api/auth/signup` | 회원가입. 가입하면 바로 로그인돼요. 같은 분반에 같은 이름은 한 번만 가입할 수 있어요 | `{ "loginId", "password", "classNo", "name", "nickname" }` |
| `POST /api/auth/login` | 로그인 | `{ "loginId", "password" }` |
| `POST /api/auth/logout` | 이 브라우저만 로그아웃 | |
| `GET /api/map` | 나를 뺀 사람들의 분반·닉네임·건물·상태·기분(`others`)과 내 상태(`me`). 로그인 안 해도 볼 수 있어요 | |
| `GET /api/map/live` | 바뀔 때마다 알림 받기(SSE). `person`은 바뀐 한 사람, `meetings`는 모임이 바뀜, 이름 없는 `changed`는 `GET /api/map`을 다시 부르라는 뜻이에요 | |
| `PUT /api/me/status` | 상태 남기기·바꾸기. 같은 값을 다시 보내면 끝 시간 연장 | `{ "placeId": "n1", "status": "study", "mood": "hungry" }` |
| `DELETE /api/me/status` | 지도에서 지우기 (기록은 남아요) | |
| `GET /api/records` | 기록이 시작된 날(`firstDay`). 기록이 없으면 `null` | |
| `GET /api/records/:day` | `2027-01-02`처럼 적은 하루의 기록. 한 시간마다 건물과 상태별 사람 수를 24칸(`hours`)으로 보내요. 끝난 날짜만 볼 수 있어요 | |
| `GET /api/meetings` | 모집 중이거나 확정된 모임. 로그인 안 해도 볼 수 있어요 | |
| `GET /api/meetings/past` | 끝났거나 무산된 모임. 로그인 안 해도 볼 수 있어요 | |
| `GET /api/meetings/:meetingId` | 모임 하나의 내용과 모인 사람. 실명은 성사된 모임의 참여자에게만 보내요 | |
| `POST /api/meetings` | 모임 만들기. 만든 사람이 방장이자 첫 참여자가 되고, 모임 번호(`id`)만 돌려줘요 | `{ "title", "content", "location", "startAt", "confirmAt", "minPeople", "maxPeople" }` |
| `POST /api/meetings/:meetingId/participants` | 모임 참여하기. 확정 시간 전까지만 돼요 | |
| `DELETE /api/meetings/:meetingId/participants/me` | 내 참여 취소. 확정 시간 전까지만 되고, 방장은 못 해요 | |
| `DELETE /api/meetings/:meetingId` | 모임 삭제. 방장만, 확정 시간 전까지만 돼요 | |

- `mood`는 안 고르면 `null`, `placeId`는 캠퍼스 밖이면 `null`(이때 `status`는 `off`만)
- 모임 시각은 `2027-01-01T23:00:00+09:00`처럼 시간대까지 적어 보내요
- 서버가 주는 시각은 UTC(`Z`)예요. 화면에서는 `new Date(값)`으로 쓰면 한국 시간이 돼요
