const fs = require('node:fs/promises');

const OVERLAY_ID = '6761337841';
const OVERLAY_URL = `https://overlay.sociabuzz.com/overlay/milestone/style2/${OVERLAY_ID}`;
const MILESTONE_URL = `https://overlay.sociabuzz.com/overlay/getmilestone/${OVERLAY_ID}?type=s2`;
const OUTPUT_PATH = 'data/sociabuzz.json';

function parseAmount(value) {
  return Number(String(value ?? '').replace(/,/g, '').trim());
}

function matchStringConstant(html, name) {
  const match = html.match(new RegExp(`const\\s+${name}\\s*=\\s*(["'])((?:\\\\.|(?!\\1).)*)\\1`));
  if (!match) return null;
  return match[2].replace(/\\(["'\\])/g, '$1').trim();
}

async function readPrevious() {
  try {
    return JSON.parse(await fs.readFile(OUTPUT_PATH, 'utf8'));
  } catch {
    return null;
  }
}

async function fetchText(url, accept) {
  const response = await fetch(url, {
    headers: { Accept: accept },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`SociaBuzz returned ${response.status}`);
  return response.text();
}

(async () => {
  const previous = await readPrevious();
  try {
    const progress = JSON.parse(await fetchText(MILESTONE_URL, 'application/json'));
    const target = parseAmount(progress.milestone);
    const amount = parseAmount(progress.total);
    if (!Number.isFinite(target) || target <= 0 || !Number.isFinite(amount) || amount < 0) {
      throw new Error('Invalid milestone amounts');
    }

    let title = previous?.title || 'Support Dev Kecil';
    let currency = previous?.currency || 'IDR';
    try {
      const html = await fetchText(OVERLAY_URL, 'text/html');
      title = matchStringConstant(html, 'milestoneTitle') || title;
      currency = matchStringConstant(html, 'currency') || currency;
    } catch (error) {
      console.warn('SociaBuzz overlay metadata fallback:', error.message);
    }

    await fs.mkdir('data', { recursive: true });
    await fs.writeFile(
      OUTPUT_PATH,
      `${JSON.stringify({ title, currency, amount, target, updatedAt: new Date().toISOString() }, null, 2)}\n`,
    );
    console.log('SociaBuzz milestone refreshed');
  } catch (error) {
    console.error('SociaBuzz refresh failed:', error.message);
    if (previous) {
      console.log('Keeping previous dated snapshot');
    } else {
      process.exitCode = 1;
    }
  }
})();
