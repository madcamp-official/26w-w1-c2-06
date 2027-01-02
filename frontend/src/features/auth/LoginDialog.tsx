import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import "../../components/ConfirmDialog.css"; // 확인 창과 같은 모양을 써요
import "./LoginDialog.css";

type Props = {
  title: string;
  text: string;
  from: string; // 로그인한 뒤에 갈 주소
  onClose: () => void;
};

// 로그인해야 할 수 있는 일을 눌렀을 때 뜨는 창
export default function LoginDialog({ title, text, from, onClose }: Props) {
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const loginRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    loginRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog login-dialog"
      aria-labelledby="login-dialog-title"
      onClose={onClose}
    >
      <div className="confirm-dialog-seats">
        <img src="/assets/characters/study-2.svg" alt="" />
      </div>
      <h2 id="login-dialog-title">{title}</h2>
      <p>{text}</p>
      <div className="confirm-dialog-buttons">
        <button className="plain" onClick={onClose}>
          나중에 하기
        </button>
        <button
          ref={loginRef}
          onClick={() => navigate("/login", { state: { from } })}
        >
          로그인
        </button>
      </div>
      <small>
        처음이라면{" "}
        <Link to="/signup" state={{ from }}>
          회원가입
        </Link>
      </small>
    </dialog>
  );
}
