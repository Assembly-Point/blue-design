import { describe, expect, it } from 'vitest';
// Importing a module registers its catalog: every package's catalog must be listed here.
import '../../adaptive/src/catalog';
import '../../audio/src/catalog';
import '../../commands/src/i18n';
import '../../data/src/catalog';
import '../../feedback/src/catalog';
import '../../shell/src/catalog';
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
import { parityIssues, registeredCatalogs } from './messages';

const EXPECTED = [
  'adaptive',
  'audio',
  'commands',
  'data',
  'feedback',
  'shell',
  'systems.assistant',
  'systems.automations',
  'systems.map',
  'systems.onboarding',
  'systems.onboardingFlow',
  'systems.onboardingSteps',
  'systems.profile',
  'systems.save',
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
  }
});
