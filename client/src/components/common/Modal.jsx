import { useEffect, useRef } from 'react';
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="m-auto w-[min(28rem,92vw)] rounded-xl bg-white p-5 text-inherit backdrop:bg-black/50 dark:bg-slate-900">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {children}
    </dialog>
  );
}
