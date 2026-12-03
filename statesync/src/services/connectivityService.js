const SIMULATED_OFFLINE_KEY = 'statesync_simulated_offline';

let simulatedOffline = localStorage.getItem(SIMULATED_OFFLINE_KEY) === 'true';
const listeners = new Set();

function notifyListeners() {
  const status = getConnectivityState();
  listeners.forEach((listener) => listener(status));
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', notifyListeners);
  window.addEventListener('offline', notifyListeners);
}

export function getConnectivityState() {
  const browserOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  return {
    browserOnline,
    simulatedOffline,
    isOnline: browserOnline && !simulatedOffline,
    checkedAt: new Date().toISOString(),
  };
}

export function isAppOnline() {
  return getConnectivityState().isOnline;
}

export function setSimulatedOffline(enabled) {
  simulatedOffline = Boolean(enabled);
  localStorage.setItem(SIMULATED_OFFLINE_KEY, String(simulatedOffline));
  notifyListeners();
  return getConnectivityState();
}

export function subscribeConnectivity(listener) {
  listeners.add(listener);
  listener(getConnectivityState());
  return () => listeners.delete(listener);
}
