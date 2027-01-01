import { useState } from "react";
import "./PasswordInput.css";

type Props = {
  label: string; // 화면을 읽어 주는 프로그램이 부를 이름
  value: string;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  maxLength?: number;
  isWrong?: boolean; // true면 빨간 테두리
  onChange: (value: string) => void;
  onBlur?: () => void;
};

// 오른쪽의 눈을 누르면 쓴 비밀번호가 보이는 입력 칸
export default function PasswordInput({
  label,
  value,
  placeholder,
  autoComplete,
  maxLength,
  isWrong = false,
  onChange,
  onBlur,
}: Props) {
  const [isShown, setIsShown] = useState(false);

  return (
    <div className={isWrong ? "form-box wrong" : "form-box"}>
      <input
        type={isShown ? "text" : "password"}
        aria-label={label}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoCapitalize="none"
        spellCheck={false}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />
      <button
        type="button" // 없으면 눌렀을 때 로그인이 돼 버려요
        className="password-eye"
        aria-label={`${label} 보기`}
        aria-pressed={isShown}
        onMouseDown={(event) => event.preventDefault()} // 눌러도 입력 칸에 커서가 남아요
        onClick={() => setIsShown(!isShown)}
      >
        <img
          className="icon"
          src={isShown ? "/assets/icons/eye-off.svg" : "/assets/icons/eye.svg"}
          alt=""
        />
      </button>
    </div>
  );
}
