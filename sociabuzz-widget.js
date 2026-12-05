(async () => {
  const root = document.querySelector('.sociabuzz-widget');
  if (!root) return;
  try {
    const response = await fetch('data/sociabuzz.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Unavailable');
    const data = await response.json();
    const amount = Number(data.amount);
    const target = Number(data.target);
    if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(target) || target <= 0) {
      throw new Error('Invalid data');
    }
    const format = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: data.currency || 'IDR',
      maximumFractionDigits: 0,
    });
    root.querySelector('.milestone-title').textContent = data.title || 'Target dukungan';
    root.querySelector('.milestone-amount').textContent = format.format(amount);
    root.querySelector('.milestone-target').textContent = `dari ${format.format(target)}`;
    const bar = root.querySelector('progress');
    bar.max = target;
    bar.value = amount;
    root.querySelector('.milestone-percent').textContent = `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format((amount / target) * 100)}%`;
    root.querySelector('.milestone-updated').textContent = `Data SociaBuzz · ${new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(data.updatedAt))} WIB`;
    root.querySelector('.milestone-details').hidden = false;
    root.querySelector('.milestone-updated').hidden = false;
  } catch {
    root.querySelector('.milestone-title').textContent = 'Target dukungan';
    root.querySelector('.milestone-error').hidden = false;
  }
})();
