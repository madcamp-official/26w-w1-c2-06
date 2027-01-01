import { useEffect, useRef, type ReactNode } from "react";
import "./ConfirmDialog.css";

type Props = {
  title: string;
  seatCount: number; // 위에 보여 줄 빈자리 수
  children: ReactNode; // 설명
  confirmText: string; // 왼쪽 빨간 버튼
  cancelText: string; // 오른쪽 노란 버튼
  onConfirm: () => void;
  onClose: () => void;
};

// 되돌리기 어려운 일을 하기 전에 한 번 더 물어보는 창
export default function ConfirmDialog({
  title,
  seatCount,
  children,
  confirmText,
  cancelText,
  onConfirm,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  // showModal로 열면 뒤 화면을 누를 수 없고, Esc 키로 닫을 수 있어요
  useEffect(() => {
    dialogRef.current?.showModal();
    cancelRef.current?.focus(); // Enter를 눌러도 실수로 지워지지 않게
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-dialog-title"
      onClose={onClose}
    >
      <div className="confirm-dialog-seats">
        {Array.from({ length: seatCount }, (_, i) => (
          <img key={i} src="/assets/characters/seat-needed.svg" alt="" />
        ))}
      </div>
      <h2 id="confirm-dialog-title">{title}</h2>
      <p>{children}</p>
      <div className="confirm-dialog-buttons">
        <button className="danger" onClick={onConfirm}>
          {confirmText}
        </button>
        <button ref={cancelRef} onClick={onClose}>
          {cancelText}
        </button>
      </div>
    </dialog>
  );
}
