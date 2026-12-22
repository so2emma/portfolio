import { X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";

interface WorkspacePanelProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function WorkspacePanel({ title, onClose, children }: WorkspacePanelProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const sheet = dialog.current!;
    sheet.showModal();
    return () => sheet.close();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="panel-title" onCancel={event => {
      event.preventDefault();
      onClose();
    }} onClick={event => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className="sheet">
        <header>
          <h2 id="panel-title">{title}</h2>
          <button aria-label="Close panel" onClick={onClose}><X /></button>
        </header>
        <div className="details">{children}</div>
      </div>
    </dialog>
  );
}
