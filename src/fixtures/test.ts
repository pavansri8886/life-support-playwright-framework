import { test as base, expect } from '@playwright/test';
import type { Machine } from '../data/machines';
import { PatientSetupPage, type Patient } from '../pages/PatientSetupPage';
import { StartPage } from '../pages/StartPage';
import { VentilatorPage } from '../pages/VentilatorPage';
import { takeScreenshot } from '../utils/screenshot';

interface Fixtures {
  startPage: StartPage;
  patientSetup: PatientSetupPage;
  ventilator: VentilatorPage;
  // Turns a machine on, in standby
  powerOn: (machine: Machine, patient?: Patient) => Promise<VentilatorPage>;
  capture: (name: string) => Promise<void>;
  // Fails the test if the page has a JavaScript error
  noPageErrors: void;
}

export const test = base.extend<Fixtures>({
  startPage: async ({ page }, use) => use(new StartPage(page)),
  patientSetup: async ({ page }, use) => use(new PatientSetupPage(page)),
  ventilator: async ({ page }, use) => use(new VentilatorPage(page)),

  powerOn: async ({ startPage, patientSetup, ventilator }, use) => {
    await use(async (machine, patient = {}) => {
      await startPage.goto();
      await startPage.choose(machine);
      await patientSetup.fill(patient);
      await patientSetup.confirm.click();
      await expect(ventilator.root).toBeVisible();
      return ventilator;
    });
  },

  capture: async ({ page }, use) => use((name) => takeScreenshot(page, name)),

  noPageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use();
      expect(errors, 'uncaught errors in the page').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
