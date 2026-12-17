import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function Clock() {
  const [now, setNow] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setNow((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <main>
      <Image src="/hero.png" alt="Hero" width={1} height={1} />
      <Link href="/about">About</Link>
      <span>{now}</span>
    </main>
  );
}

export default Clock;
