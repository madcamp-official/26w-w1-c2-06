# 모임 DB 설명

모임에 필요한 표는 두 개입니다. 회원은 지도 DB의 User 표를 함께 씁니다.

- **Meeting**: 모임 하나가 한 줄 (모임 만들기 화면에서 쓴 내용)
- **MeetingMember**: 누가 어느 모임에 참여했는지 한 명이 한 줄

## DB 구조 (ERD)

```mermaid
erDiagram
    User ||--o{ Meeting : "한 사람이 모임을 여러 개 만듦"
    User ||--o{ MeetingMember : "한 사람이 여러 모임에 참여함"
    Meeting ||--|{ MeetingMember : "한 모임에 여러 명이 모임"
    User {
        int id PK "사용자 번호"
        varchar name "이름(실명)"
        int classNo "분반 1, 2, 3"
    }
    Meeting {
        int id PK "모임 번호"
        int hostId FK "방장"
        varchar title "제목"
        varchar content "내용"
        varchar location "장소"
        datetime startAt "모임 시간"
        datetime confirmAt "확정 시간"
        int minPeople "최소 인원"
        int maxPeople "최대 인원"
        datetime createdAt "올린 시각"
    }
    MeetingMember {
        int id PK "참여 번호"
        int meetingId FK "어느 모임에"
        int userId FK "누가"
        datetime joinedAt "참여한 시각"
    }
```

User는 모임과 관계있는 칸만 그렸습니다. 전체는 [DB.md](DB.md)에 있습니다.

## Meeting: 모임

| 칸 | 자료형 | 설명 |
|---|---|---|
| id | INT | 모임 번호 (PK). 주소 `/meetings/3`의 3 |
| hostId | INT | 방장. User의 id (FK). 모임 삭제는 이 사람만 할 수 있음 |
| title | VARCHAR(20) | 제목 |
| content | VARCHAR(500) | 내용 |
| location | VARCHAR(50) | 장소. "N1 1층 로비"처럼 직접 쓴 글이라 지도의 placeId와 다름 |
| startAt | DATETIME | 모임 시간. 지나면 지난 모임으로 감 |
| confirmAt | DATETIME | 확정 시간. 이때 모인 인원으로 확정과 무산이 갈림 |
| minPeople | INT | 최소 인원 (방장 포함) |
| maxPeople | INT | 최대 인원 (방장 포함) |
| createdAt | DATETIME | 올린 시각 |

글자 수는 모임 만들기 화면의 제한과 같습니다.

## MeetingMember: 모임 참여자

한 줄이 "누가 어느 모임에 참여했는지"입니다. 참여하면 한 줄이 생기고, 참여를 취소하면 그 줄을 지웁니다.

| 칸 | 자료형 | 설명 |
|---|---|---|
| id | INT | 참여 번호 (PK) |
| meetingId | INT | 어느 모임인지. Meeting의 id (FK) |
| userId | INT | 누구인지. User의 id (FK) |
| joinedAt | DATETIME | 참여한 시각. 먼저 온 사람부터 자리에 앉힘 |

- 방장도 모임을 만들 때 첫 번째 참여자로 넣습니다. 그래서 이 표의 줄 수가 곧 모인 인원입니다.
- meetingId와 userId가 둘 다 같은 줄은 두 개 생길 수 없습니다(UNIQUE). 참여 버튼을 빠르게 두 번 눌러도 한 번만 참여됩니다.

참여자를 Meeting 안에 적지 않고 표를 나눈 이유: 모임마다 인원이 2명에서 10명까지 달라서 칸 수를 미리 정할 수 없기 때문입니다.

## 예시

이해하기 쉽게 한국 시간으로 적었습니다. DB에는 지도와 똑같이 UTC(한국 시간에서 9시간을 뺀 값)로 들어갑니다.

Meeting (content, createdAt은 생략)

| id | hostId | title | location | startAt | confirmAt | minPeople | maxPeople |
|---|---|---|---|---|---|---|---|
| 1 | 2 | 야식 같이 시켜 먹을 사람! | N1 1층 로비 | 23:00 | 22:30 | 3 | 5 |
| 2 | 3 | 오리연못 한 바퀴 산책해요 | 오리연못 앞 | 20:30 | 20:00 | 3 | 4 |

MeetingMember

| id | meetingId | userId | joinedAt | 뜻 |
|---|---|---|---|---|
| 1 | 1 | 2 | 19:00 | 2번이 야식 모임을 만듦 (방장) |
| 2 | 2 | 3 | 19:10 | 3번이 산책 모임을 만듦 (방장) |
| 3 | 1 | 5 | 19:20 | 5번이 야식 모임에 참여 |
| 4 | 2 | 6 | 19:30 | 6번이 산책 모임에 참여 |
| 5 | 1 | 1 | 19:40 | 1번이 야식 모임에 참여 |

- 야식 모임: 줄이 3개라 3명. 최소 3명을 채웠으니 22:30에 **확정**
- 산책 모임: 줄이 2개라 2명. 최소 3명에 모자라니 20:00에 **무산**

## 확정과 무산은 저장하지 않고 계산합니다

| 지금 시각 | 모인 인원 | 상태 |
|---|---|---|
| confirmAt 전 | 상관없음 | 모집 중 |
| confirmAt부터 | minPeople 이상 | 확정 |
| confirmAt부터 | minPeople보다 적음 | 무산 |

- "상태" 칸을 두면 확정 시간에 서버가 켜져 있다가 값을 바꿔야 합니다. 무료 서버는 꺼져 있을 수 있어서, 화면에 보여 줄 때마다 위 표대로 계산합니다. 프론트의 `meetingStatus.ts`와 같은 규칙입니다.
- 이 방식이 맞으려면 **confirmAt이 지난 뒤에는 인원이 바뀌면 안 됩니다.** 그래서 그 뒤에는 참여, 참여 취소, 모임 삭제를 모두 막습니다.
- 지난 모임: startAt이 지났거나 무산된 모임입니다. 줄을 지우지 않으니 따로 보관하는 표가 필요 없습니다.

## 지울 때

| 지우는 것 | 어떻게 되는지 |
|---|---|
| 참여 취소 | MeetingMember에서 내 줄만 지움 |
| 방장이 모집 중인 모임을 삭제 | Meeting 줄을 지우면 그 모임의 참여자 줄도 함께 지워짐. 지난 모임에도 남지 않음 |
| 모임을 만들었거나 참여한 회원을 삭제 | DB가 막음. 지워지면 지난 모임의 인원이 줄어 확정이 무산으로 바뀔 수 있기 때문 |

## 서버 코드에서 지킬 것

DB 표만으로는 막을 수 없어서 API를 만들 때 넣습니다.

- 모임 만들기: minPeople은 2 이상, maxPeople은 minPeople 이상 10 이하, confirmAt은 지금보다 뒤이고 startAt보다 10분 이상 앞. Meeting과 방장의 MeetingMember를 한 번에 저장
- 참여하기: 마지막 한 자리에 두 명이 동시에 눌러도 한 명만 들어가야 함. 그 모임 줄을 잠그고(`FOR UPDATE`) 인원을 센 다음 넣음. 잠근 뒤에 센 인원이 최신이 되도록 격리 수준은 ReadCommitted로 함
- 참여 취소, 모임 삭제: 똑같이 모임 줄을 잠그고 confirmAt 전인지 확인
- 실명(User.name): 확정된 모임의 참여자가 볼 때만 보내고, 그 밖에는 아예 보내지 않음

## 팀원과 맞출 점

User 표는 팀원이 만든 것이라 이 설계에서 칸을 바꾸지 않았습니다.

| 추가할 칸 | 왜 필요한지 | 언제까지 |
|---|---|---|
| nickname VARCHAR(8), UNIQUE | 모임 참여자를 닉네임으로 보여 줌. 지도를 확대했을 때의 이름표에도 쓰임 | 모임 API를 만들기 전 |
| loginId VARCHAR(20), UNIQUE, 비울 수 있음 | 자체 회원가입 아이디. 구글로 가입한 사람은 비어 있음 | 로그인 API를 만들기 전 |
| passwordHash VARCHAR(255), 비울 수 있음 | 비밀번호를 알아볼 수 없게 바꾼 값. 비밀번호를 그대로 저장하면 안 됨 | 로그인 API를 만들기 전 |

이미 가짜 사용자가 들어 있는 DB에는 꼭 채워야 하는 칸(nickname)을 바로 추가할 수 없습니다. 개발용 DB를 비우고 다시 만들고, `seed.ts`에도 닉네임을 넣어야 합니다.
