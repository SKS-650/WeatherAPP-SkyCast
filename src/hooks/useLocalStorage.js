import { useEffect, useState } from 'react';

export function useLocalStorage(key, initialValue, validate = () => true) {
  const [value, setValue] = useState(() => {
    try { const saved = localStorage.getItem(key); const parsed = saved ? JSON.parse(saved) : initialValue; return validate(parsed) ? parsed : initialValue; }
    catch { return initialValue; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be disabled */ } }, [key, value]);
  return [value, setValue];
}
