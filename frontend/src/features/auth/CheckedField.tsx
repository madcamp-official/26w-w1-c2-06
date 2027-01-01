import { useId } from "react";
import type { DuplicateCheck } from "./useDuplicateCheck";

type Props = {
  label: string; // 아이디, 닉네임
  note: string; // 이름 오른쪽의 작은 글
  hint?: string; // 확인하기 전에 아래에 보여 줄 글
  okText: string;
  takenText: string;
  value: string;
  placeholder: string;
  maxLength: number;
  autoComplete: string;
  isWide?: boolean;
  onChange: (value: string) => void;
  duplicate: DuplicateCheck;
};

// 오른쪽에 중복 확인 버튼이 있는 입력 칸
export default function CheckedField({
  label,
  note,
  hint,
  okText,
  takenText,
  value,
  placeholder,
  maxLength,
  autoComplete,
  isWide = false,
  onChange,
  duplicate,
}: Props) {
  const id = useId();
  const { result, problem, check } = duplicate;
  const isOk = result === "ok";
  const isWrong =
    result === "taken" || result === "invalid" || result === "failed";

  let message = hint;
  if (isOk) message = okText;
  if (result === "taken") message = takenText;
  if (result === "invalid") message = problem ?? "";
  if (result === "failed") message = "확인하지 못했어요. 다시 눌러 주세요.";

  let tone = "";
  if (isOk) tone = " good";
  if (isWrong) tone = " wrong";

  return (
    <div className={isWide ? "form-field wide" : "form-field"}>
      <label className="form-label" htmlFor={id}>
        {label}
        <small>{note}</small>
      </label>
      <div className={isWrong ? "form-box wrong" : "form-box"}>
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={isWrong}
          aria-describedby={`${id}-hint`}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className={isOk ? "check-button done" : "check-button"}
          disabled={value.trim() === "" || result === "checking" || isOk}
          onClick={check}
        >
          {isOk ? "확인 완료" : "중복 확인"}
        </button>
      </div>
      <p id={`${id}-hint`} className={`profile-hint${tone}`} aria-live="polite">
        {message}
      </p>
    </div>
  );
}
