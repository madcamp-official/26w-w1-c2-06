# 지도 DB 설명

## DB 구조 (ERD)

```mermaid
erDiagram
    User ||--o{ StatusLog : "한 사람이 기록을 여러 개 가짐"
    User {
        int id PK "사용자 번호"
        varchar googleId UK "구글 로그인용, 아직 비어 있음"
        varchar name "이름"
        int classNo "분반 1, 2, 3"
        datetime createdAt "가입 시각"
    }
    StatusLog {
        int id PK "기록 번호"
        int userId FK "누가"
        varchar placeId "어디서"
        varchar status "무엇을"
        varchar mood "기분"
        datetime startedAt "시작"
        datetime endedAt "끝"
    }
```

## User: 사용자

| 칸 | 자료형 | 설명 |
|---|---|---|
| id | INT | 사용자 번호 (PK) |
| googleId | VARCHAR | 구글 로그인용. 로그인을 만들기 전이라 비어 있음 |
| name | VARCHAR | 이름. 지도에는 보내지 않음 |
| classNo | INT | 분반 (1, 2, 3) |
| createdAt | DATETIME | 가입 시각 |

## StatusLog: 상태 기록

한 줄이 "누가 언제부터 언제까지 어디서 무엇을 했는지"입니다.

| 칸 | 자료형 | 설명 |
|---|---|---|
| id | INT | 기록 번호 (PK) |
| userId | INT | 누구의 기록인지. User의 id (FK) |
| placeId | VARCHAR | 건물. 캠퍼스 밖이면 비어 있음 |
| status | VARCHAR | study, sleep, eat, rest, off |
| mood | VARCHAR | panic, cruise, lazy, sleepy, hungry, cry, debate, fun. 안 고르면 비어 있음 |
| startedAt | DATETIME | 시작 시각 |
| endedAt | DATETIME | 끝 시각. 처음에는 예정 시각을 적고, 상태를 바꾸면 그때로 고침 |

## 기록 예시

| userId | placeId | status | mood | startedAt | endedAt |
|---|---|---|---|---|---|
| 2 | n1 | study | panic | 14:00 | 15:00 |
| 2 | kaimaru | eat | hungry | 15:00 | 16:00 (예정) |

- 지금 지도에 보이는 것: endedAt이 아직 안 지난 기록
- 마이페이지 공부 시간: study 기록의 시작부터 끝까지를 모두 더한 값

## 상태별 끝 시간

다시 누르지 않으면 이 시간 뒤에 지도에서 사라집니다.

| 공부중 | 자는중 | 식사중 | 휴식중 | Day off |
|---|---|---|---|---|
| 2시간 | 8시간 | 1시간 | 1시간 | 12시간 |
