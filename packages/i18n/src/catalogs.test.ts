import { describe, expect, it } from 'vitest';
// Importing a module registers its catalog: every package's catalog must be listed here.
import '../../../apps/builder/src/catalog';
import '../../../apps/site/src/demo/catalog.showcase';
import '../../../apps/site/src/demo/catalog.app';
import '../../../apps/site/src/demo/catalog.demos';
import '../../../apps/site/src/demos/catalog.comparisons';
import '../../../apps/site/src/i18n';
import '../../../apps/site/src/catalog.live';
import '../../../apps/site/src/catalog.landing';
import '../../../apps/site/src/catalog.pages';
import '../../../apps/site/src/catalog.handbook';
import '../../../apps/site/src/catalog.wiki';
import '../../adaptive/src/catalog';
import '../../audio/src/catalog';
import '../../charts/src/catalog';
import '../../commands/src/i18n';
import '../../data/src/catalog';
import '../../feedback/src/catalog';
import '../../shell/src/catalog';
import '../../three/src/catalog';
import '../../systems/src/assistant/AssistantUI';
import '../../systems/src/automations/AutomationsUI';
import '../../systems/src/map/MapShell';
import '../../systems/src/onboarding/Onboarding';
import '../../systems/src/onboarding/OnboardingFlow';
import '../../systems/src/onboarding/steps';
import '../../systems/src/profile/Profile';
import '../../systems/src/save/status';
import '../../tokens/src/catalog';
import '../../ui/src/catalog';
import { keyIssues, parityIssues, registeredCatalogs } from './messages';

// The root namespace each catalog's keys start with (README, "The standard").
const ROOTS: Record<string, string | string[]> = {
  adaptive: 'Adaptive',
  audio: 'Audio',
  builder: 'Builder',
  charts: 'Charts',
  commands: 'Commands',
  data: 'Data',
  'demo.app': 'Demo',
  'demo.demos': 'Demo',
  'demo.showcase': 'Demo',
  feedback: 'Feedback',
  shell: ['Menu', 'Shell'],
  site: 'Site',
  'site.comparisonDemos': 'Site',
  three: 'Three',
  'site.live': 'Site',
  'site.landing': 'Site',
  'site.pages': 'Site',
  'site.handbook': 'Site',
  'site.wiki': 'Site',
  'systems.assistant': 'Assistant',
  'systems.automations': 'Automations',
  'systems.map': 'Map',
  'systems.onboarding': 'Onboarding',
  'systems.onboardingFlow': 'Onboarding',
  'systems.onboardingSteps': 'Onboarding',
  'systems.profile': 'Profile',
  'systems.save': 'Save',
  tokens: 'Tokens',
  ui: 'Ui',
};

// Catalogs whose keys are not yet PascalCase paths. Rename the keys, then delete the name here:
// the second test below fails for a catalog listed here that already follows the standard.
const PENDING_KEY_RENAME = new Set<string>();

const EXPECTED = [
  'adaptive',
  'audio',
  'builder',
  'charts',
  'commands',
  'data',
  'demo.app',
  'demo.demos',
  'demo.showcase',
  'feedback',
  'shell',
  'site',
  'site.comparisonDemos',
  'site.handbook',
  'site.landing',
  'site.live',
  'site.pages',
  'site.wiki',
  'systems.assistant',
  'systems.automations',
  'systems.map',
  'systems.onboarding',
  'systems.onboardingFlow',
  'systems.onboardingSteps',
  'systems.profile',
  'systems.save',
  'three',
  'tokens',
  'ui',
];

describe('registered catalogs', () => {
  it('has every package catalog registered', () => {
    expect([...registeredCatalogs().keys()].sort()).toEqual(EXPECTED);
  });

  for (const name of EXPECTED) {
    it(`${name}: French and English have the same keys and placeholders`, () => {
      const catalog = registeredCatalogs().get(name);
      expect(catalog).toBeDefined();
      if (catalog) expect(parityIssues(catalog)).toEqual([]);
    });

    it(`${name}: keys follow the naming standard (or are still pending)`, () => {
      const catalog = registeredCatalogs().get(name);
      if (!catalog) throw new Error(`catalog ${name} is not registered`);
      const issues = keyIssues(catalog, ROOTS[name]);
      if (PENDING_KEY_RENAME.has(name)) {
        // Ratchet: once a catalog is clean, it must leave the pending list.
        expect(
          issues.length,
          `${name} is clean: remove it from PENDING_KEY_RENAME`,
        ).toBeGreaterThan(0);
      } else {
        expect(issues).toEqual([]);
      }
    });
  }

  it('every catalog has a root namespace', () => {
    expect(Object.keys(ROOTS).sort()).toEqual(EXPECTED);
  });
});
