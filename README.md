# 26w-w1-c2-06

## 공통과제 I : 웹 기반 프로젝트 (2인 1팀)

**목적:** 공통 과제를 함께 수행하며 웹 개발의 전체 흐름을 빠르게 익히고 협업에 적응하기

**결과물:** 기획부터 배포까지 완료된 웹 서비스와 관련 문서 일체

---

## 팀원

| 이름 | 학교 | GitHub | 역할 |
|---|---|---|---|
| 이시은 | 이화여자대학교 | [selee6047](https://github.com/selee6047) | UX/UI, 모임 기능 구현 |
| 장지웅 | 고려대학교 | [jiwoong83](https://github.com/jiwoong83) | DB 구축, 지도 기능 구현, 위치 연동 |

---

## 기획안

- **주제:** 캠프 분위기 지도. KAIST 몰입캠프 학생들이 지금 어디서 무엇을 하는지 캐릭터로 보여주는 실시간 지도
- **목적:** 새벽에 지도를 열었을 때 "나만 깨어 있는 게 아니네"라고 느끼게 하고, 모임으로 실제로 어울리게 돕기
- **핵심 기능:**
  - **분위기 지도:** KAIST 본원 지도에서 내 위치와 가장 가까운 건물에 캐릭터가 서고, 고른 상태에 따라 캐릭터 모양이 바뀜
  - **시간에 따라 바뀌는 지도:** 낮, 노을, 밤에 따라 지도가 달라지고, 밤에는 몰입중인 사람의 발밑이 빛남
  - **모임:** 최소·최대 인원과 확정 시간을 정해 사람을 모으고, 인원이 차면 확정, 모자라면 자동으로 무산
- **예상 사용자:** 2026 겨울 KAIST 몰입캠프 학생
- **팀원별 역할:** 이시은은 UX/UI와 모임 기능 구현, 장지웅은 DB 구축과 지도 기능 구현, 위치 연동을 담당


### 개발 일정

| 날짜 | 목표 |
|---|---|
| Day 1 | 주제와 기능 기획, 화면 디자인, 기능 명세와 API 초안 작성 |
| Day 2 | 지도·모임·로그인 화면 개발, 지도 API와 모임 API, DB 설계 |
| Day 3 | 모임 화면과 서버 연결, 노을 지도, 기본 캐릭터 |
| Day 4 | 모임 만들기 서버 연결, 로그인과 회원가입 API |
| Day 5 | TiDB 연결, 배포 |
| Day 6 | 캠프 참가자들과 실제로 써 보고 고치기 |
| Day 7 | 발표와 회고, 문서 정리 |

---

## 기능 명세서

| 기능 | 설명 | 우선순위 |
|---|---|---|
| 분위기 지도 보기 | 지도를 마우스 휠과 버튼으로 확대하고 축소. 멀리서는 건물마다 모인 캐릭터와 인원을, 가까이서는 모든 건물과 사람마다 상태 말풍선, 분반, 닉네임을 표시. 로그인하지 않아도 볼 수 있음 | 필수 |
| 내 위치로 건물 정하기 | 브라우저 위치로 주요 건물 9곳 중 가장 가까운 곳에 내 캐릭터를 표시. 좌표는 서버로 보내지 않음 | 필수 |
| 캠퍼스 밖이면 자동 Day off | 캠퍼스를 벗어나면 Day off로 바뀌고 지도에서 숨김. 돌아오면 고른 상태로 복귀 | 필수 |
| 상태 고르기 | 몰입중, 자는중, 식사중, 휴식중, Day off, 운동중, 게임중, 청소중, 친목중 중 하나를 선택. 상태마다 캐릭터 모양이 다름 | 필수 |
| 기본 캐릭터로 자동 전환 | 상태를 고르지 않았거나 정해진 시간(몰입중·운동중·게임중·친목중 2시간, 자는중 8시간, 식사중·휴식중·청소중 1시간, Day off 12시간)이 지나면 글씨 없는 기본 캐릭터로 표시. 사이트를 닫아도 마지막 건물에 남음 | 필수 |
| 상태로 골라 보기 | 상태별 전체 인원을 보여주고, 고른 상태의 사람만 지도에 표시 | 필수 |
| 실시간 반영 | 다른 사람이 상태를 바꾸면 새로고침 없이 지도에 반영 | 필수 |
| 모임 목록·상세 보기 | 모집 중인 모임의 시간, 장소, 모인 인원과 빈자리를 확인. 로그인하지 않아도 볼 수 있음 | 필수 |
| 모임 만들기 | 제목, 내용, 장소, 모임 시간, 확정 시간, 최소·최대 인원(2~10명)을 입력. 화면과 API는 완성, 둘의 연결은 진행 중 | 필수 |
| 모임 참여·참여 취소·삭제 | 확정 시간 전까지 참여하거나 취소할 수 있고, 만든 사람은 모임을 삭제할 수 있음 | 필수 |
| 모임 확정·무산 | 확정 시간에 최소 인원 이상이면 확정, 모자라면 무산. 실명은 확정된 모임의 참여자끼리만 공개 | 필수 |
| 로그인·회원가입 | 아이디와 비밀번호 또는 구글 계정으로 가입하고 분반, 이름, 닉네임을 등록. 화면만 완성, 서버 연결 전 | 필수 |
| 기분 이모티콘 | 멘붕, 순항중, 하기 싫음, 졸림, 배고픔, 울고싶음, 토론 중, 재밌음 중 하나를 상태와 함께 표시 | 선택 |
| 낮·노을·밤 지도 | 오전 5~6시와 오후 6~7시는 노을, 오후 7시~오전 5시는 밤. 밤에는 자는중인 사람을 숨기고 몰입중인 사람의 발밑을 밝힘 | 선택 |
| 지난 모임 보기 | 끝난 모임과 무산된 모임을 날짜별로 확인 | 선택 |
| 기록 탭 | 날짜를 고르면 하루를 24초로 줄인 지도 타임랩스로 재생. 디자인만 완성, 개발 전 | 선택 |

---

## IA 및 화면 설계서

### 서비스 구조 (IA)

<!-- Figma 링크 또는 이미지 첨부 -->

```
캠프 분위기 지도
├─ 지도 (/)
│  ├─ 지도 확대·축소
│  ├─ 내 상태와 기분 고르기
│  └─ 상태로 골라 보기
├─ 모임
│  ├─ 모집 중 (/meetings)
│  ├─ 지난 모임 (/meetings/past)
│  ├─ 모임 만들기 (/meetings/new)
│  └─ 모임 보기 (/meetings/{meetingId})
│     ├─ 참여, 참여 취소
│     └─ 모임 삭제 (만든 사람)
├─ 로그인 (/login)
└─ 회원가입 (/signup)
   └─ 구글로 처음 온 사람 (/signup/google)
```

### 페이지별 화면 설계

| 페이지 | 주요 UI 요소 | 사용자 행동 | 비고 |
|---|---|---|---|
| 메인 (지도) | 캠퍼스 지도, 건물별 캐릭터와 인원, 확대·축소 버튼, 상태 고르기, 기분 고르기, 상태별 인원 | 상태와 기분 고르기, 지도 확대, 상태로 골라 보기 | 로그인 전에는 상태 고르기 대신 로그인 안내 표시 |
| 모임 목록 | 모집 중·지난 모임 탭, 모임 카드(제목, 시간, 장소, 인원), 모임 만들기 버튼 | 모임 고르기, 모임 만들기 | 지난 모임은 날짜별로 묶어 표시 |
| 모임 보기 | 모인 캐릭터와 빈자리, 시간, 확정 시간, 장소, 인원, 내용, 진행 안내 | 참여, 참여 취소, 모임 삭제 | 취소와 삭제는 확인 창에서 한 번 더 확인 |
| 모임 만들기 | 제목, 시간, 장소, 확정 시간, 내용, 최소·최대 인원, 모임 올리기 버튼 | 내용을 입력하고 올리기 | 로그인 필요. 확정 시간은 모임보다 10분 이상 앞 |
| 로그인 | 아이디, 비밀번호, 로그인 버튼, Google로 로그인 버튼 | 로그인, 회원가입으로 이동 | 로그인하면 보던 화면으로 돌아감 |
| 회원가입 | 아이디와 닉네임 중복 확인, 비밀번호, 분반, 이름, 닉네임, 캐릭터 미리보기 | 정보를 입력하고 가입 | 구글로 처음 온 사람은 분반, 이름, 닉네임만 입력 |

---

## DB 스키마

```mermaid
erDiagram
    User ||--o{ StatusLog : "상태를 남김"
    User ||--o{ Meeting : "모임을 만듦"
    User ||--o{ MeetingMember : "모임에 참여함"
    Meeting ||--|{ MeetingMember : "참여자가 모임"
    User {
        int id PK
        varchar loginId UK
        varchar passwordHash
        varchar googleId UK
        varchar nickname UK
        varchar name
        int classNo
        datetime createdAt
    }
    StatusLog {
        int id PK
        int userId FK
        varchar placeId
        varchar status
        varchar mood
        datetime startedAt
        datetime endedAt
    }
    Meeting {
        int id PK
        int hostId FK
        varchar title
        varchar content
        varchar location
        datetime startAt
        datetime confirmAt
        int minPeople
        int maxPeople
        datetime createdAt
    }
    MeetingMember {
        int id PK
        int meetingId FK
        int userId FK
        datetime joinedAt
    }
```

### 테이블 목록

| 테이블명 | 설명 |
|---|---|
| User | 사용자. 분반, 이름, 닉네임과 로그인 정보 |
| StatusLog | 누가 언제부터 언제까지 어디서 무엇을 했는지 남긴 상태 기록 |
| Meeting | 모임 하나의 내용, 시간, 장소, 최소·최대 인원 |
| MeetingMember | 모임마다 참여한 사람. 만든 사람도 포함 |

모임의 확정과 무산은 저장하지 않고, 확정 시간과 모인 인원으로 볼 때마다 계산합니다.

### 주요 테이블 스키마

```sql
CREATE TABLE User (
  id INT PRIMARY KEY AUTO_INCREMENT,
  loginId VARCHAR(20) NULL UNIQUE,        -- 구글로 가입하면 비어 있음
  passwordHash VARCHAR(255) NULL,
  googleId VARCHAR(191) NULL UNIQUE,      -- 구글로 가입한 사람만
  nickname VARCHAR(20) NOT NULL UNIQUE,   -- 지도와 모임에 보이는 이름
  name VARCHAR(191) NOT NULL,             -- 실명
  classNo INT NOT NULL,                   -- 분반 1, 2, 3
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE StatusLog (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  placeId VARCHAR(20) NULL,               -- 건물. 캠퍼스 밖이면 비어 있음
  status VARCHAR(10) NOT NULL,            -- study, sleep, eat, rest, off, exercise, game, clean, social, idle
  mood VARCHAR(10) NULL,                  -- 기분. 안 고르면 비어 있음
  startedAt DATETIME(3) NOT NULL,
  endedAt DATETIME(3) NOT NULL,           -- 지나면 기본 캐릭터로 보임
  INDEX (userId, endedAt),
  INDEX (endedAt),
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE Meeting (
  id INT PRIMARY KEY AUTO_INCREMENT,
  hostId INT NOT NULL,                    -- 만든 사람
  title VARCHAR(20) NOT NULL,
  content VARCHAR(500) NOT NULL,
  location VARCHAR(50) NOT NULL,
  startAt DATETIME(3) NOT NULL,           -- 모임 시간
  confirmAt DATETIME(3) NOT NULL,         -- 확정과 무산이 정해지는 시간
  minPeople INT NOT NULL,                 -- 만든 사람 포함
  maxPeople INT NOT NULL,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX (startAt),
  FOREIGN KEY (hostId) REFERENCES User(id) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE MeetingMember (
  id INT PRIMARY KEY AUTO_INCREMENT,
  meetingId INT NOT NULL,
  userId INT NOT NULL,
  joinedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE (meetingId, userId),             -- 같은 모임에 두 번 참여할 수 없음
  INDEX (userId),
  FOREIGN KEY (meetingId) REFERENCES Meeting(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (userId) REFERENCES User(id) ON DELETE RESTRICT ON UPDATE CASCADE
);
```

---

## API 문서

| Method | Endpoint | 설명 | 요청 | 응답 | 인증 |
|---|---|---|---|---|---|
| GET | `/api/map` | 지도에 보이는 사람들과 내 상태 조회 | 없음 | `others`, `me` | 선택 |
| GET | `/api/map/live` | 지도가 바뀔 때마다 알림 받기 (SSE) | 없음 | `person`(바뀐 사람), `meetings`, `data: changed` 이벤트 | 없음 |
| PUT | `/api/me/status` | 상태 남기기·바꾸기 | `placeId`, `status`, `mood` | `placeId`, `status`, `mood`, `startedAt`, `endedAt` | 필요 |
| DELETE | `/api/me/status` | 상태를 끝내고 기본 캐릭터로 바꾸기 | 없음 | 없음 | 필요 |
| GET | `/api/meetings` | 시작 전인 모집 중·확정 모임 목록 | 없음 | 모임 목록 | 선택 |
| GET | `/api/meetings/past` | 끝났거나 무산된 모임 목록 | 없음 | 모임 목록 | 선택 |
| GET | `/api/meetings/{meetingId}` | 모임 하나 보기 | 없음 | 모임 정보, `content`, `members` | 선택 |
| POST | `/api/meetings` | 모임 만들기 | `title`, `content`, `location`, `startAt`, `confirmAt`, `minPeople`, `maxPeople` | 만든 모임의 `id` | 필요 |
| POST | `/api/meetings/{meetingId}/participants` | 모임 참여 | 없음 | 바뀐 모임 | 필요 |
| DELETE | `/api/meetings/{meetingId}/participants/me` | 참여 취소 | 없음 | 바뀐 모임 | 필요 |
| DELETE | `/api/meetings/{meetingId}` | 모임 삭제 (만든 사람만) | 없음 | 없음 | 필요 |

- SSE를 뺀 모든 응답은 `status`, `message`, `data` 모양입니다. 표의 응답은 `data`에 담기는 값이고, 에러에는 `data`가 없습니다.
- 인증이 "선택"인 API는 로그인하지 않아도 쓸 수 있고, 로그인하면 내 정보가 함께 옵니다.
- 로그인 API는 아직 없습니다. 지금은 개발용으로 `x-dev-user` 헤더에 사용자 번호(1~6)를 적어 구분합니다.

---

## 배포 결과물

- **서비스 URL:**
- **시연 영상:** (선택)

### 실행 방법

Node.js 24 이상과 MySQL 8이 필요합니다. 터미널을 세 개 열고, 모두 저장소의 최상위 폴더에서 시작합니다.

```bash
# 1. 첫 번째 터미널: 의존성 설치, 환경 설정, 개발용 DB 켜기
cd backend
npm install
cp .env.example .env
npm run db            # Windows는 npm run win:db

# 2. 두 번째 터미널: 표와 확인용 데이터 만들기, 서버 실행
cd backend
npm run db:setup      # 표와 가짜 사용자 6명 (처음 한 번)
npm run db:meetings   # 가짜 모임 5개 (기존 모임은 지워짐)
npm run dev           # http://localhost:3000

# 3. 세 번째 터미널: 화면 실행
cd frontend
npm install
npm run dev           # http://localhost:5173
```

회원가입을 하면 바로 로그인됩니다. 두 사람으로 확인하려면 크롬 창 하나와 시크릿 창 하나에서 서로 다른 아이디로 로그인합니다.

### 기술 스택

| 분류 | 사용 기술 |
|---|---|
| Frontend | TypeScript, React, Vite, React Router |
| Backend | TypeScript, Node.js, Express |
| Database | MySQL, Prisma (배포할 때는 TiDB Cloud 사용 예정) |
| Deployment | Render (예정) |
| 기타 | SSE(실시간 반영), Geolocation API(내 위치), OpenStreetMap(건물 위치와 캠퍼스 경계), GitHub |

---

## 회고 문서

> [KPT 방법론 참고](https://velog.io/@habwa/%EB%8B%A8%EA%B8%B0-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%ED%9A%8C%EA%B3%A0-KPT-%EB%B0%A9%EB%B2%95%EB%A1%A0)

### Keep — 잘 된 점, 다음에도 유지할 것

-
-
-

### Problem — 아쉬웠던 점, 개선이 필요한 것

-
-
-

### Try — 다음번에 시도해볼 것

-
-
-

### 팀원별 소감

**이시은:**

> 

**장지웅:**

> 

---

## 참고 자료

- [SDD(스펙 주도 개발) 이해하기](https://news.hada.io/topic?id=21338)
- [Software Design Document Best Practices](https://www.atlassian.com/work-management/project-management/design-document)
- [IA 정보구조도 작성 방법](https://brunch.co.kr/@nyonyo/7)
- [기획자 화면설계서 작성법](https://brunch.co.kr/@soup/10)
- [Figma 와이어프레임 가이드](https://www.figma.com/ko-kr/resource-library/what-is-wireframing/)
- [무료 Figma 와이어프레임 키트](https://www.figma.com/ko-kr/templates/wireframe-kits/)
- [와이어프레임 실전](https://www.elancer.co.kr/blog/view?seq=164)
- [ERD/DB 설계 총정리](https://inpa.tistory.com/entry/DB-%F0%9F%93%9A-%EB%8D%B0%EC%9D%B4%ED%84%B0-%EB%AA%A8%EB%8D%B8%EB%A7%81-%EA%B0%9C%EB%85%90-ERD-%EB%8B%A4%EC%9D%B4%EC%96%B4%EA%B7%B8%EB%9E%A8)
- [API 명세서 작성 가이드라인](https://velog.io/@sebinChu/BackEnd-API-%EB%AA%85%EC%84%B8%EC%84%9C-%EC%9E%91%EC%84%B1-%EA%B0%80%EC%9D%B4%EB%93%9C-%EB%9D%BC%EC%9D%B8)
- [좋은 README 작성하는 방법](https://velog.io/@sabo/good-readme)
- [단기 프로젝트 회고 KPT 방법론](https://velog.io/@habwa/%EB%8B%A8%EA%B8%B0-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%ED%9A%8C%EA%B3%A0-KPT-%EB%B0%A9%EB%B2%95%EB%A1%A0)
