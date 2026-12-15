import { Injectable } from '@nestjs/common';
import { EnvService } from '../env';
import type { FeatureFlag } from './feature-flag.constants';

@Injectable()
export class FeatureFlagsService {
  private readonly enabled: ReadonlySet<string>;

  constructor(env: EnvService) {
    this.enabled = new Set(env.env.enabledFeatureFlags);
  }

  isEnabled(flag: FeatureFlag): boolean {
    return this.enabled.has(flag);
  }

  snapshot(): Readonly<Record<FeatureFlag, boolean>> {
    return Object.freeze({
      social_feed: this.isEnabled('social_feed'),
      marketplace: this.isEnabled('marketplace'),
      messaging: this.isEnabled('messaging'),
      ai_assistant: this.isEnabled('ai_assistant'),
      notifications: this.isEnabled('notifications'),
      localization: this.isEnabled('localization'),
    });
  }
}
