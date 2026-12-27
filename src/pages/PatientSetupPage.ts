import type { Locator, Page } from '@playwright/test';
import { LUNG_PRESETS, type LungPreset } from './appHooks';

export interface Patient {
  weight?: number;
  age?: number;
  lung?: LungPreset;
}

export class PatientSetupPage {
  readonly form: Locator;
  readonly weight: Locator;
  readonly age: Locator;
  readonly confirm: Locator;
  readonly back: Locator;

  constructor(private readonly page: Page) {
    this.form = page.getByTestId('patient-setup');
    this.weight = page.getByTestId('patient-weight');
    this.age = page.getByTestId('patient-age');
    this.confirm = page.getByTestId('patient-confirm');
    this.back = page.getByRole('button', { name: '← Back' });
  }

  async fill({ weight, age, lung }: Patient) {
    if (weight !== undefined) await this.weight.fill(String(weight));
    if (age !== undefined) await this.age.fill(String(age));
    if (lung) await this.page.getByTestId(`patient-preset-${LUNG_PRESETS[lung]}`).click();
  }
}
