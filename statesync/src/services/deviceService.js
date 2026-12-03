import { STORES, deleteById, getAll, getById, putItem } from './indexedDbService';

const DEVICE_ID_KEY = 'statesync_current_device_id';

function detectEnvironment() {
  const ua = navigator.userAgent || '';
  let browser = 'Web Browser';
  if (ua.includes('Edg/')) browser = 'Microsoft Edge';
  else if (ua.includes('Chrome/')) browser = 'Google Chrome';
  else if (ua.includes('Firefox/')) browser = 'Mozilla Firefox';
  else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Apple Safari';

  let os = 'Unknown OS';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

  const width = window.innerWidth || 1280;
  let deviceType = 'desktop';
  if (width < 640) deviceType = 'mobile';
  else if (width < 1024) deviceType = 'tablet';

  return { browser, os, deviceType };
}

export function getCurrentDeviceId() {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = `dev_${crypto.randomUUID().slice(0, 8)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export async function ensureCurrentDevice(extra = {}) {
  const id = getCurrentDeviceId();
  const existing = await getById(STORES.DEVICES, id);
  const env = detectEnvironment();

  const device = {
    id,
    name: existing?.name || `${env.os} · ${env.browser}`,
    os: env.os,
    browser: env.browser,
    deviceType: env.deviceType,
    isCurrent: true,
    status: extra.status || 'online',
    lastActiveProjectId: extra.lastActiveProjectId ?? existing?.lastActiveProjectId ?? null,
    lastActiveRoute: extra.lastActiveRoute ?? existing?.lastActiveRoute ?? 'dashboard',
    lastSeenAt: new Date().toISOString(),
    createdAt: existing?.createdAt || new Date().toISOString(),
    viewport: `${window.innerWidth}×${window.innerHeight}`,
  };

  await putItem(STORES.DEVICES, device);
  return device;
}

export async function getAllDevices() {
  const currentId = getCurrentDeviceId();
  const devices = await getAll(STORES.DEVICES);
  return devices
    .map((d) => ({ ...d, isCurrent: d.id === currentId }))
    .sort((a, b) => {
      if (a.isCurrent) return -1;
      if (b.isCurrent) return 1;
      return new Date(b.lastSeenAt) - new Date(a.lastSeenAt);
    });
}

export async function renameDevice(deviceId, newName) {
  const device = await getById(STORES.DEVICES, deviceId);
  if (!device) return null;
  const updated = { ...device, name: newName.trim() || device.name };
  await putItem(STORES.DEVICES, updated);
  return updated;
}

export async function registerSimulatedDevice({ name, os, browser, deviceType, lastActiveProjectId, lastActiveRoute }) {
  const device = {
    id: `dev_${crypto.randomUUID().slice(0, 8)}`,
    name,
    os,
    browser,
    deviceType: deviceType || 'desktop',
    isCurrent: false,
    status: 'standby',
    lastActiveProjectId: lastActiveProjectId || null,
    lastActiveRoute: lastActiveRoute || 'editor',
    lastSeenAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    viewport: deviceType === 'mobile' ? '390×844' : '1440×900',
  };
  await putItem(STORES.DEVICES, device);
  return device;
}

export async function removeDevice(deviceId) {
  if (deviceId === getCurrentDeviceId()) {
    throw new Error('Cannot revoke the active current device.');
  }
  await deleteById(STORES.DEVICES, deviceId);
}
