import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  const notify = useCallback((text, bad = false) => setToast({ text, bad }), []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && <div role="status" className={`fixed bottom-[1.2rem] left-1/2 z-40 w-max max-w-[92vw] -translate-x-1/2 rounded-full px-[1.3rem] py-[.7rem] text-white shadow-[0_10px_30px_rgba(0,0,0,.25)] ${toast.bad ? 'bg-[#a3321b]' : 'bg-ink'}`}>{toast.text}</div>}
    </ToastContext.Provider>
  );
}
