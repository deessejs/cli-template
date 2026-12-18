import { useEffect, useState } from 'react';

export function Ticker() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setCount(count + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span>{count}</span>;
}
