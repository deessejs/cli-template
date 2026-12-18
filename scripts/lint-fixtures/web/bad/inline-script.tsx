import Script from 'next/script';

export function Analytics() {
  return <Script dangerouslySetInnerHTML={{ __html: 'window.ready = true;' }} />;
}
