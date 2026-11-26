// =========================================================================
// SHARED TRADE LOG — persists every settled trade to localStorage.
// Simulated-account trades go to a SEPARATE log, so they never mix with
// live/demo results, and each record carries an `account` column.
// Per-browser/per-device storage (not a synced backend).
// =========================================================================

import { getAccountType } from '/src/core/state/accountPreference.js';
import { showSimBadge } from '/src/core/sim/simBadge.js';

const LIVE_KEY = 'pipstrades_trade_log_v1';
const SIM_KEY = 'pipstrades_trade_log_sim_v1';
const MAX_ENTRIES = 5000; // oldest entries drop once this cap is hit

const isSim = () => getAccountType() === 'simulated';
const storageKey = () => (isSim() ? SIM_KEY : LIVE_KEY);

// Viewing/recording simulated data on any page shows the SIMULATED tag.
if (isSim()) showSimBadge();

function readLog() {
  try {
    const raw = localStorage.getItem(storageKey());
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Trade log read failed:', err);
    return [];
  }
}

function writeLog(entries) {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(entries));
    return true;
  } catch (err) {
    console.error('Trade log write failed:', err);
    return false;
  }
}

export function logTrade(record) {
  const entries = readLog();
  entries.push({
    timestamp: new Date().toISOString(),
    account: isSim() ? 'simulated' : 'live',
    bot: record.bot || 'unknown',
    market: record.market || 'unknown',
    direction: record.direction || 'unknown',
    barrier: record.barrier !== undefined ? record.barrier : null,
    stake: Number(record.stake) || 0,
    profit: Number(record.profit) || 0,
    win: !!record.win,
    contractId: record.contractId || null,
    strategyLabel: record.strategyLabel || ''
  });
  const trimmed = entries.length > MAX_ENTRIES ? entries.slice(entries.length - MAX_ENTRIES) : entries;
  writeLog(trimmed);
}

export function getAllTrades() {
  return readLog();
}

export function clearLog() {
  try {
    localStorage.removeItem(storageKey());
    return true;
  } catch (err) {
    console.error('Trade log clear failed:', err);
    return false;
  }
}

export function exportCsv() {
  const entries = readLog();
  const header = ['timestamp', 'account', 'bot', 'market', 'direction', 'barrier', 'stake', 'profit', 'win', 'contractId', 'strategyLabel'];
  const rows = entries.map((e) => [
    e.timestamp, e.account || 'live', e.bot, e.market, e.direction, e.barrier, e.stake, e.profit, e.win, e.contractId, e.strategyLabel
  ].map((v) => {
    const str = v === null || v === undefined ? '' : String(v);
    return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
  }).join(','));
  return [header.join(','), ...rows].join('\n');
}
