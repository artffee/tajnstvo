(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', event => {
    const url = new URL(event.url);
    return { ...event, url: url.origin + url.pathname };
  });
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  document.head.append(script);
})();
