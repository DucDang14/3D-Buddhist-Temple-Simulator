import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
// Native dialog provides focus containment and Escape behavior on mobile/desktop.
export default function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = ref.current!; dialog.showModal(); return () => dialog.close(); }, []);
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close(); }}>
    <div className="modal-heading"><h2 id="dialog-title">{title}</h2><button onClick={close} aria-label="Close / Đóng">×</button></div>
    {children}
  </dialog>;
}
