// =========================================================================
// CONNECTION SWITCH. Every page keeps importing from this file, exactly as
// before. It hands each call to the real Deriv client (realWsClient.js —
// the original file, renamed) or, only for an allow-listed user who picked
// the Simulated account, to the local simulation. Real accounts never touch
// the simulation code path.
// =========================================================================

import * as real from '/src/core/connection/realWsClient.js';
import * as sim from '/src/core/sim/simWsClient.js';
import { getAccountType } from '/src/core/state/accountPreference.js';
import { showSimBadge } from '/src/core/sim/simBadge.js';

let active = real;

// Show the SIMULATED tag immediately on page load when it's the active account.
if (getAccountType() === 'simulated') showSimBadge();

export function connect(token, accountType) {
  const requested = accountType || getAccountType();
  // Double-check: 'simulated' only counts if the server-confirmed flag agrees.
  const useSim = requested === 'simulated' && getAccountType() === 'simulated';
  active = useSim ? sim : real;
  const type = useSim ? 'simulated' : (requested === 'simulated' ? 'demo' : requested);
  return active.connect(token, type);
}

export function disconnect() {
  return active.disconnect();
}

export function send(payload) {
  return active.send(payload);
}

export function sendRequest(payload) {
  return active.sendRequest(payload);
}

export function subscribeTicks(symbol) {
  if (typeof active.subscribeTicks === 'function') return active.subscribeTicks(symbol);
  return active.send({ ticks: symbol, subscribe: 1 });
}

export function isConnected() {
  return typeof active.isConnected === 'function' ? active.isConnected() : false;
}

export function getCurrentAccountId() {
  return typeof active.getCurrentAccountId === 'function' ? active.getCurrentAccountId() : null;
}
