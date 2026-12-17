import Script from 'next/script';

export function Analytics() {
  return (
    <Script
      id="analytics"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{ __html: 'window.ready = true;' }}
    />
  );
}
