import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

const rootEl = document.getElementById('root');

function showFatalStartupError(err: unknown) {
  if (!rootEl || rootEl.childElementCount > 0) return;
  const message = err instanceof Error ? err.message : String(err);
  rootEl.textContent = '';
  const wrapper = document.createElement('div');
  wrapper.style.cssText =
    'min-height:100vh;background:#09090b;color:#f4f4f5;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,-apple-system,sans-serif;';
  const card = document.createElement('div');
  card.style.cssText =
    'max-width:560px;width:100%;border:1px solid #27272a;background:#111114;padding:28px;';
  const heading = document.createElement('h1');
  heading.textContent = 'App failed to start';
  heading.style.cssText = 'font-size:20px;font-weight:600;margin:0 0 10px;';
  const detail = document.createElement('p');
  detail.textContent = message;
  detail.style.cssText = 'font-size:13px;color:#d4d4d8;line-height:1.6;margin:0;word-break:break-word;';
  card.append(heading, detail);
  wrapper.append(card);
  rootEl.append(wrapper);
}

try {
  if (!rootEl) {
    throw new Error('Root element #root is missing from index.html.');
  }
  createRoot(rootEl).render(<App />);
} catch (err) {
  showFatalStartupError(err);
}
