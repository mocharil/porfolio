import { useEffect, useRef } from 'react';

// Keeps a native <dialog> in step with React state and locks page scroll while it is open.
export default function useDialog(open) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    if (!open) return undefined;
    document.documentElement.classList.add('locked');
    return () => document.documentElement.classList.remove('locked');
  }, [open]);
  return ref;
}
