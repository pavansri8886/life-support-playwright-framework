import type { Locator, Page } from '@playwright/test';
import type { Machine } from '../data/machines';

export class StartPage {
  readonly heading: Locator;
  readonly anesthesia: Locator;
  readonly icu: Locator;
  readonly highflow: Locator;
  readonly icuInvasive: Locator;
  readonly icuNiv: Locator;
  readonly startTour: Locator;
  readonly tourCard: Locator;
  readonly tourProgress: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Open Vent Sim' });
    this.anesthesia = page.getByTestId('mode-anesthesia');
    this.icu = page.getByTestId('mode-icu');
    this.highflow = page.getByTestId('mode-highflow');
    this.icuInvasive = page.getByTestId('icu-invasive');
    this.icuNiv = page.getByTestId('icu-niv');
    this.startTour = page.getByTestId('start-tour');
    this.tourCard = page.getByTestId('tour-card');
    this.tourProgress = page.getByTestId('tour-progress');
  }

  async goto() {
    await this.page.goto('./');
  }

  language(code: 'it' | 'en'): Locator {
    return this.page.getByTestId(`lang-${code}`);
  }

  async choose(machine: Machine) {
    switch (machine) {
      case 'anesthesia':
        return this.anesthesia.click();
      case 'highflow':
        return this.highflow.click();
      case 'invasive':
        await this.icu.click();
        return this.icuInvasive.click();
      case 'niv':
        await this.icu.click();
        return this.icuNiv.click();
    }
  }
}
