import { useEffect, useRef, type ReactNode } from "react";
import "./ConfirmDialog.css"; // 확인 창과 같은 모양을 써요
import "./NoticeDialog.css";

type Props = {
  title: string;
  image: string; // 위에 보여 줄 그림
  children: ReactNode; // 설명
  onClose: () => void;
};

// 알려 주기만 하는 창. 버튼은 닫는 것 하나예요
export default function NoticeDialog({ title, image, children, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="notice-dialog-title"
      onClose={onClose}
    >
      <div className="confirm-dialog-seats">
        <img src={image} alt="" />
      </div>
      <h2 id="notice-dialog-title">{title}</h2>
      <p>{children}</p>
      <button className="notice-dialog-button" onClick={onClose}>
        확인
      </button>
    </dialog>
  );
}
