import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import type { Status } from "../features/map/mockData";
import DateTimeField from "../features/meeting/DateTimeField";
import {
  CONTENT_MAX,
  LOCATION_MAX,
  TITLE_MAX,
  createEmptyForm,
  describeTime,
  findProblem,
  getConfirmHint,
  suggestConfirm,
  type MeetingForm,
} from "../features/meeting/meetingForm";
import { toStartAt, type DayAndClock } from "../features/meeting/meetingTime";
import { addMeeting } from "../features/meeting/mockMeetings";
import PeoplePicker from "../features/meeting/PeoplePicker";
import "./MeetingListPage.css"; // meeting-page, meeting-wrap을 같이 써요
import "./MeetingCreatePage.css";

type Props = {
  myStatus: Status;
};

export default function MeetingCreatePage({ myStatus }: Props) {
  const navigate = useNavigate();
  const [now, setNow] = useState(() => Date.now());
  const [form, setForm] = useState(() => createEmptyForm(now));
  const [hasPickedConfirm, setHasPickedConfirm] = useState(false);

  // 화면을 켜 둔 사이에 고른 시간이 지나가는지 10초마다 확인해요
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(timer);
  }, []);

  const problem = findProblem(form, now);
  const [hint1, hint2] = getConfirmHint(form, problem, now);

  // 바뀐 칸만 넘기면 나머지는 그대로 둬요
  function change(changed: Partial<MeetingForm>) {
    setForm({ ...form, ...changed });
  }

  function changeStart(start: DayAndClock) {
    // 확정 시간을 직접 고르기 전에는 모임 시간을 따라 움직여요
    const confirm =
      start.clock && !hasPickedConfirm
        ? suggestConfirm(start, Date.now())
        : form.confirm;
    change({ start, confirm });
  }

  function changeConfirm(confirm: DayAndClock) {
    setHasPickedConfirm(true);
    change({ confirm });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault(); // 새로고침을 막아요

    // 누르는 순간의 시각으로 한 번 더 확인해요
    const current = Date.now();
    setNow(current);
    if (findProblem(form, current)) return;

    // 나중에 서버의 POST /api/meetings 호출로 바꿀 곳이에요
    addMeeting({
      title: form.title.trim(),
      content: form.content.trim(),
      location: form.location.trim(),
      startAt: toStartAt(form.start),
      confirmAt: toStartAt(form.confirm),
      minPeople: form.minPeople,
      maxPeople: form.maxPeople,
    });
    navigate("/meetings");
  }

  return (
    <main className="meeting-page">
      <div className="create-header">
        <div className="meeting-wrap">
          <h1>모임 만들기</h1>
        </div>
      </div>

      <form
        className="meeting-wrap create-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="create-left">
          <label className="form-field wide">
            <span className="form-label">
              제목
              <small>
                {form.title.length}/{TITLE_MAX}
              </small>
            </span>
            <input
              className="form-box"
              maxLength={TITLE_MAX}
              placeholder="예: 야식 같이 시켜 먹을 사람!"
              value={form.title}
              onChange={(event) => change({ title: event.target.value })}
            />
          </label>

          <DateTimeField
            label="시간"
            icon="/assets/icons/clock.svg"
            value={form.start}
            onChange={changeStart}
            now={now}
            isWrong={problem?.field === "start"}
          />

          <label className="form-field">
            <span className="form-label">장소</span>
            <span className="form-box">
              <img className="icon" src="/assets/icons/pin.svg" alt="" />
              <input
                maxLength={LOCATION_MAX}
                placeholder="예: N1 1층 로비"
                value={form.location}
                onChange={(event) => change({ location: event.target.value })}
              />
            </span>
          </label>

          <DateTimeField
            label="확정 시간"
            icon="/assets/icons/confirm.svg"
            value={form.confirm}
            onChange={changeConfirm}
            now={now}
            isWrong={problem?.field === "confirm"}
          />

          <p
            className={
              problem?.field === "confirm" ? "create-hint wrong" : "create-hint"
            }
          >
            <span>{hint1}</span>
            <span>{hint2}</span>
          </p>

          <label className="form-field wide">
            <span className="form-label">내용</span>
            <textarea
              className="form-box"
              maxLength={CONTENT_MAX}
              placeholder="무엇을 함께 하고 싶은지 편하게 적어 주세요."
              value={form.content}
              onChange={(event) => change({ content: event.target.value })}
            />
          </label>
        </div>

        <div>
          <div className="form-label">
            인원
            <small>나를 포함한 인원이에요</small>
          </div>
          <PeoplePicker
            minPeople={form.minPeople}
            maxPeople={form.maxPeople}
            onChange={(minPeople, maxPeople) =>
              change({ minPeople, maxPeople })
            }
            myStatus={myStatus}
          />

          {/* 아직 덜 쓴 것은 회색, 고쳐야 하는 것과 무산 안내는 빨간색 */}
          <p
            className={
              problem?.field === "text" ? "create-rule empty" : "create-rule"
            }
          >
            {problem
              ? problem.message
              : `${describeTime(form.confirm)}까지 ${form.minPeople}명이 안 모이면 모임은 자동으로 무산돼요.`}
          </p>
          <button className="create-submit" disabled={problem !== null}>
            모임 올리기
          </button>
        </div>
      </form>
    </main>
  );
}
