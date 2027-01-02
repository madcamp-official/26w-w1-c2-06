# 지도 DB 설명

## DB 구조 (ERD)

```mermaid
erDiagram
    User ||--o{ StatusLog : "한 사람이 기록을 여러 개 가짐"
    User ||--o{ Session : "한 사람이 여러 기기에서 로그인함"
    User {
        int id PK "사용자 번호"
        varchar loginId UK "로그인 아이디"
        varchar passwordHash "알아볼 수 없게 바꾼 비밀번호"
        varchar googleId UK "구글로 가입한 사람만"
        varchar nickname UK "지도에 보이는 이름"
        varchar name "이름"
        int classNo "분반 1, 2, 3"
        datetime createdAt "가입 시각"
    }
    Session {
        char id PK "알아볼 수 없게 바꾼 쿠키 번호"
        int userId FK "누구의 로그인인지"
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
| loginId | VARCHAR | 로그인 아이디. 구글로 가입하면 비어 있음 |
| passwordHash | VARCHAR | 비밀번호를 알아볼 수 없게 바꾼 글자. 구글로 가입하면 비어 있음 |
| googleId | VARCHAR | 구글로 가입한 사람만 있음 |
| nickname | VARCHAR | 지도에서 모두에게 보이는 이름. 겹칠 수 없음 |
| name | VARCHAR | 이름. 지도에는 보내지 않음 |
| classNo | INT | 분반 (1, 2, 3). 같은 분반에 같은 이름은 한 명만 가입할 수 있음 |
| createdAt | DATETIME | 가입 시각 |

## Session: 로그인한 기기

한 줄이 로그인한 브라우저 하나입니다. 로그아웃하면 그 줄을 지웁니다.

| 칸 | 자료형 | 설명 |
|---|---|---|
| id | CHAR(64) | 쿠키 번호를 알아볼 수 없게 바꾼 글자 (PK) |
| userId | INT | 누구의 로그인인지. User의 id (FK) |

## StatusLog: 상태 기록

한 줄이 "누가 언제부터 언제까지 어디서 무엇을 했는지"입니다.

| 칸 | 자료형 | 설명 |
|---|---|---|
| id | INT | 기록 번호 (PK) |
| userId | INT | 누구의 기록인지. User의 id (FK) |
| placeId | VARCHAR | 건물. 캠퍼스 밖이면 비어 있음 |
| status | VARCHAR | study, sleep, eat, rest, off, exercise, game, clean, social, idle |
| mood | VARCHAR | panic, cruise, lazy, sleepy, hungry, cry, debate, fun. 안 고르면 비어 있음 |
| startedAt | DATETIME | 시작 시각 |
| endedAt | DATETIME | 끝 시각. 처음에는 예정 시각을 적고, 상태를 바꾸면 그때로 고침 |

## 기록 예시

| userId | placeId | status | mood | startedAt | endedAt |
|---|---|---|---|---|---|
| 2 | n1 | study | panic | 14:00 | 15:00 |
| 2 | kaimaru | eat | hungry | 15:00 | 16:00 (예정) |

- 지금 지도에 보이는 것: endedAt이 아직 안 지난 기록
- 마이페이지 몰입 시간: study 기록의 시작부터 끝까지를 모두 더한 값

## 상태별 끝 시간

다시 누르지 않으면 이 시간 뒤에 기본 캐릭터로 보입니다.

| 몰입중 | 자는중 | 식사중 | 휴식중 | Day off | 운동중 | 게임중 | 청소중 | 친목중 |
|---|---|---|---|---|---|---|---|---|
| 2시간 | 8시간 | 1시간 | 1시간 | 12시간 | 2시간 | 2시간 | 1시간 | 2시간 |
