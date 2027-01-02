import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { createMeeting } from "../api/meetings";
import { RequestError } from "../api/request";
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
  const [isSaving, setIsSaving] = useState(false); // 서버의 답을 기다리는 중인지
  const [saveError, setSaveError] = useState(""); // 모임을 올리지 못한 이유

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
    setSaveError("");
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

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // 새로고침을 막아요

    // 누르는 순간의 시각으로 한 번 더 확인해요
    const current = Date.now();
    setNow(current);
    if (isSaving || findProblem(form, current)) return;

    setIsSaving(true); // 두 번 눌러서 모임이 두 개 생기지 않게 버튼을 잠가요
    setSaveError("");
    try {
      await createMeeting({
        title: form.title.trim(),
        content: form.content.trim(),
        location: form.location.trim(),
        startAt: toStartAt(form.start),
        confirmAt: toStartAt(form.confirm),
        minPeople: form.minPeople,
        maxPeople: form.maxPeople,
      });
      navigate("/meetings");
    } catch (reason) {
      // 쓴 글이 사라지지 않게 이 화면에 남아서 이유를 보여 줘요
      setSaveError(
        reason instanceof RequestError
          ? reason.message
          : "서버에 연결하지 못했어요.",
      );
      setIsSaving(false);
    }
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
            aria-live="polite"
          >
            {problem
              ? problem.message
              : saveError ||
                `${describeTime(form.confirm)}까지 ${form.minPeople}명이 안 모이면 모임은 자동으로 무산돼요.`}
          </p>
          <button className="create-submit" disabled={problem !== null || isSaving}>
            {isSaving ? "올리는 중이에요" : "모임 올리기"}
          </button>
        </div>
      </form>
    </main>
  );
}
