// "Simulated account settings" on the Portfolio page — only mounted while
// the simulated account is active. Win rate (blank = fair odds) and the
// simulated balance. The SIMULATED tag is not part of these settings.

import { getWinOverride, setWinOverride } from '/src/core/sim/simSettings.js';

const STYLE = `
#simPanelWrap { margin-top: 36px; }
#simToggle { background: none; border: none; padding: 0; color: #b4b4c2; font: 500 12px 'Inter', sans-serif; cursor: pointer; }
#simToggle:hover { color: #6e6e82; }
#simPanel { margin-top: 14px; max-width: 420px; background: #ffffff; border: 1px solid #e6e6ec; border-radius: 14px; padding: 20px; font-family: 'Inter', sans-serif; color: #1a1a2e; }
#simPanel .sim-title { font-size: 14px; font-weight: 700; margin-bottom: 14px; }
#simPanel .sim-row { margin-bottom: 16px; }
#simPanel .sim-row:last-child { margin-bottom: 0; }
#simPanel label { display: block; font-size: 12px; color: #6e6e82; margin-bottom: 6px; }
#simPanel .sim-inputs { display: flex; gap: 8px; }
#simPanel input { flex: 1; min-width: 0; border: 1px solid #e6e6ec; border-radius: 8px; padding: 9px 12px; font: 500 14px 'Inter', sans-serif; color: #1a1a2e; }
#simPanel button { background: #ff444f; color: #ffffff; border: none; border-radius: 100px; padding: 9px 18px; font: 600 13px 'Inter', sans-serif; cursor: pointer; white-space: nowrap; }
#simPanel .sim-status { font-size: 12px; margin-top: 6px; min-height: 14px; }
#simPanel .sim-note { font-size: 11px; color: #9a9aae; margin-top: 4px; }
`;

export function mountPortfolioPanel({ getBalance, setBalance }) {
  if (typeof document === 'undefined') return;
  if (!/portfolio/i.test(window.location.pathname)) return;

  const build = () => {
    if (document.getElementById('simPanelWrap')) return;

    const style = document.createElement('style');
    style.textContent = STYLE;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'simPanelWrap';
    wrap.innerHTML = `
      <button type="button" id="simToggle">⚙ Simulated account settings</button>
      <div id="simPanel" hidden>
        <div class="sim-title">Simulated account settings</div>
        <div class="sim-row">
          <label for="simWinRate">Win rate override (%)</label>
          <div class="sim-inputs">
            <input id="simWinRate" type="number" min="0" max="100" step="1" placeholder="Fair odds">
            <button type="button" id="simWinRateSave">Save</button>
          </div>
          <div class="sim-note">Leave blank for fair odds: each contract wins with its own real probability.</div>
          <div class="sim-status" id="simWinRateStatus"></div>
        </div>
        <div class="sim-row">
          <label for="simBalance">Simulated balance (USD)</label>
          <div class="sim-inputs">
            <input id="simBalance" type="number" min="0" step="0.01">
            <button type="button" id="simBalanceSave">Set balance</button>
          </div>
          <div class="sim-status" id="simBalanceStatus"></div>
        </div>
      </div>
    `;

    const host = document.querySelector('main.main') || document.querySelector('main') || document.body;
    host.appendChild(wrap);

    const panel = wrap.querySelector('#simPanel');
    const winInput = wrap.querySelector('#simWinRate');
    const balInput = wrap.querySelector('#simBalance');

    const flash = (id, text, ok) => {
      const el = wrap.querySelector(id);
      el.textContent = text;
      el.style.color = ok ? '#17b884' : '#e6323d';
      setTimeout(() => { el.textContent = ''; }, 2500);
    };

    const refresh = () => {
      const o = getWinOverride();
      winInput.value = o === null ? '' : o;
      balInput.value = Number(getBalance()).toFixed(2);
    };

    wrap.querySelector('#simToggle').addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) refresh();
    });

    wrap.querySelector('#simWinRateSave').addEventListener('click', () => {
      const raw = winInput.value.trim();
      if (raw === '') {
        setWinOverride(null);
        flash('#simWinRateStatus', 'Saved — using fair odds.', true);
        return;
      }
      const v = parseFloat(raw);
      if (isNaN(v) || v < 0 || v > 100) {
        flash('#simWinRateStatus', 'Enter a number from 0 to 100, or leave blank.', false);
        return;
      }
      setWinOverride(v);
      flash('#simWinRateStatus', `Saved — trades now resolve at ${v}%.`, true);
    });

    wrap.querySelector('#simBalanceSave').addEventListener('click', () => {
      const v = parseFloat(balInput.value);
      if (isNaN(v) || v < 0 || v > 100000000) {
        flash('#simBalanceStatus', 'Enter an amount of 0 or more.', false);
        return;
      }
      setBalance(v);
      flash('#simBalanceStatus', `Simulated balance set to $${v.toFixed(2)}.`, true);
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
}
