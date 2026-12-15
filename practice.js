(() => {
  const save = document.querySelector('#savePlan');
  if (save) {
    const bg = document.documentElement.lang === 'bg';
    try { localStorage.setItem('tajnstvo:lang', bg ? 'bg' : 'en'); } catch {}
    save.addEventListener('click', () => {
      const lines = [document.querySelector('h1').textContent, new Date().toLocaleDateString(bg ? 'bg-BG' : 'en-US')];
      for (const section of document.querySelectorAll('.prompt')) {
        const note = section.querySelector('textarea').value.trim();
        lines.push(section.querySelector('h2').textContent, note || section.querySelector('label').textContent);
      }
      lines.push(document.querySelector('footer h2').textContent, document.querySelector('footer p').textContent);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([lines.join('\n\n')], {type:'text/plain;charset=utf-8'}));
      link.download = bg ? 'plan-bg.txt' : 'plan-en.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
    return;
  }
  const enTitle = document.title;
  const enDesc = document.querySelector('meta[name=description]').content;
  function localize() {
    const bg = document.documentElement.lang === 'bg';
    document.querySelectorAll('[data-lesson]').forEach(a => a.href = bg ? '/promeni-realnostta-si' : '/change-your-reality');
    document.title = bg ? 'Безплатна натална карта, PDF доклад и звездна карта | Тайнството' : enTitle;
    const desc = bg ? 'Открий своя слънчев знак, лунен знак и асцендент. Изтегли безплатен PDF доклад на български или английски и звездна карта на английски.' : enDesc;
    document.querySelectorAll('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]').forEach(m => m.content = desc);
    document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(m => m.content = document.title);
    document.querySelector('meta[property="og:locale"]').content = bg ? 'bg_BG' : 'en_US';
  }
  localize();
  document.addEventListener('tajnstvo:language',localize);
})();