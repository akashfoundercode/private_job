import { useRef, useState } from 'react';
import toast from 'react-hot-toast';

export default function usePendingAction() {
  const locked = useRef(false);
  const [pending, setPending] = useState(false);

  const run = async (action, message) => {
    if (locked.current) return;
    locked.current = true;
    setPending(true);
    const notice = message && toast.loading(message);
    try {
      return await action();
    } finally {
      if (notice) toast.remove(notice);
      locked.current = false;
      setPending(false);
    }
  };

  const submit = handler => event => {
    event.preventDefault();
    return run(() => handler(event));
  };

  return { pending, run, submit };
}
