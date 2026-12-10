// The storage helper: the only way the sites' own code reads or writes browser storage (ESLint
// forbids localStorage writes, sessionStorage, indexedDB and document.cookie elsewhere). A key is
// written only if the registry lists it as a localStorage item of the named service and that
// service may run now; strictly-necessary services always may. Anything else is refused (false).
import { isEligible, type State } from '../decision.ts';
import { readConfig } from './config.ts';

function allowed(serviceId: string, key: string): boolean {
  const config = readConfig();
  const service = config?.services[serviceId];
  if (!config || !service) return false;
  const listed = service.i.some(
    ([name, type, prefix]) =>
      type === 'localStorage' && (prefix ? key.startsWith(name) : key === name),
  );
  if (!listed) return false;
  // Before the consent manager has read the decision, only necessary services may write.
  const state: Partial<State> = window.cookieConsent?.state() ?? {};
  return isEligible(serviceId, config, state);
}

export const consentStorage = {
  /** Stores `value` under `key` for `serviceId`; false if refused or storage is blocked. */
  set(serviceId: string, key: string, value: string): boolean {
    if (!allowed(serviceId, key)) return false;
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false; // storage blocked (private mode, settings)
    }
  },
  get(serviceId: string, key: string): string | null {
    if (!allowed(serviceId, key)) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  remove(serviceId: string, key: string): void {
    if (!readConfig()?.services[serviceId]) return;
    try {
      localStorage.removeItem(key);
    } catch {
      // storage blocked: nothing stored
    }
  },
};
