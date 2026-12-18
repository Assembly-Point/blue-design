/**
 * storage-keys.ts: declares what the systems modules keep in the browser
 *
 * The profile, onboarding and save modules take an injected key-value store, so they never touch
 * localStorage themselves. The keys are still registered here, so "export all my data" and "delete
 * all my data" cover them once an app wires those modules to the shared storage adapter.
 */
import { registerKey } from '@blue-design/core/storage';
import { ONBOARDING_DONE_KEY, ONBOARDING_SESSION_KEY } from './onboarding/coldStart';
import { PROFILE_KEY } from './profile/model';

registerKey({
  key: PROFILE_KEY,
  version: 1,
  label: 'Profile and preferences',
  fallback: null,
  format: 'json',
});
registerKey({
  key: 'apds:save:',
  version: 1,
  label: 'Documents saved on this device',
  fallback: null,
  format: 'json',
  prefix: true,
});
registerKey({
  key: ONBOARDING_DONE_KEY,
  version: 1,
  label: 'Onboarding finished',
  fallback: '',
  format: 'string',
});
registerKey({
  key: 'apds.onboarding.step',
  version: 1,
  label: 'Onboarding step reached',
  fallback: '',
  format: 'string',
});
registerKey({
  key: ONBOARDING_SESSION_KEY,
  version: 1,
  label: 'Onboarding opened this session',
  fallback: '',
  format: 'string',
  area: 'session',
  exportable: false,
});
