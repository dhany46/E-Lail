const UPDATE_INTERVAL_MS = 15 * 60 * 1000;
const UPDATE_TARGET_KEY = 'pwa_update_target';

export async function fetchDeploymentVersion({
  fetchFn = globalThis.fetch,
  url = '/version.json',
} = {}) {
  if (typeof fetchFn !== 'function') return null;

  try {
    const response = await fetchFn(url, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: {
        'Cache-Control': 'no-cache',
      },
    });

    if (!response.ok) return null;

    const metadata = await response.json();
    if (!metadata || typeof metadata.buildId !== 'string' || !metadata.buildId.trim()) {
      return null;
    }

    return metadata;
  } catch (error) {
    console.warn('[PWA] Failed to check deployment version:', error);
    return null;
  }
}

export function createClientUpdateManager({
  registration,
  currentBuildId,
  fetchVersion = () => fetchDeploymentVersion(),
  documentRef = globalThis.document,
  windowRef = globalThis.window,
  sessionStorageRef = globalThis.sessionStorage,
  setIntervalFn = globalThis.setInterval?.bind(globalThis),
  clearIntervalFn = globalThis.clearInterval?.bind(globalThis),
  intervalMs = UPDATE_INTERVAL_MS,
}) {
  let started = false;
  let intervalId;
  let inFlightCheck = null;

  const readUpdateTarget = () => {
    try {
      return sessionStorageRef?.getItem(UPDATE_TARGET_KEY);
    } catch {
      return null;
    }
  };

  const writeUpdateTarget = (buildId) => {
    try {
      sessionStorageRef?.setItem(UPDATE_TARGET_KEY, buildId);
    } catch {
      // Storage can be unavailable in private/restricted browser contexts.
    }
  };

  const clearUpdateTarget = () => {
    try {
      sessionStorageRef?.removeItem(UPDATE_TARGET_KEY);
    } catch {
      // Storage can be unavailable in private/restricted browser contexts.
    }
  };

  const checkForUpdate = () => {
    if (inFlightCheck) return inFlightCheck;

    inFlightCheck = (async () => {
      if (windowRef?.navigator?.onLine === false) return false;

      const metadata = await fetchVersion();
      const nextBuildId = metadata?.buildId?.trim();

      if (!nextBuildId || nextBuildId === currentBuildId) {
        if (nextBuildId === currentBuildId) clearUpdateTarget();
        return false;
      }

      if (readUpdateTarget() === nextBuildId) return false;

      writeUpdateTarget(nextBuildId);

      try {
        await registration.update();
        return true;
      } catch (error) {
        clearUpdateTarget();
        console.warn('[PWA] Failed to request service worker update:', error);
        return false;
      }
    })().catch((error) => {
      console.warn('[PWA] Update check failed:', error);
      return false;
    }).finally(() => {
      inFlightCheck = null;
    });

    return inFlightCheck;
  };

  const handleVisibilityChange = () => {
    if (documentRef?.visibilityState === 'visible') {
      void checkForUpdate();
    }
  };

  const handleOnline = () => {
    void checkForUpdate();
  };

  const start = () => {
    if (started) return;
    started = true;

    documentRef?.addEventListener('visibilitychange', handleVisibilityChange);
    windowRef?.addEventListener('online', handleOnline);

    if (typeof setIntervalFn === 'function') {
      intervalId = setIntervalFn(() => {
        void checkForUpdate();
      }, intervalMs);
    }

    void checkForUpdate();
  };

  const stop = () => {
    if (!started) return;
    started = false;

    documentRef?.removeEventListener('visibilitychange', handleVisibilityChange);
    windowRef?.removeEventListener('online', handleOnline);

    if (intervalId !== undefined && typeof clearIntervalFn === 'function') {
      clearIntervalFn(intervalId);
      intervalId = undefined;
    }
  };

  return { checkForUpdate, start, stop };
}
