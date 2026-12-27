import { expect, test } from '../src/fixtures/test';

test.describe('Start screen', () => {
  test.beforeEach(async ({ startPage }) => startPage.goto());

  test('offers the three operating modes', { tag: '@smoke' }, async ({ startPage, capture }) => {
    await expect(startPage.heading).toBeVisible();
    await expect(startPage.anesthesia).toHaveText('Anesthesia Machine');
    await expect(startPage.icu).toHaveText('Ventilator');
    await expect(startPage.highflow).toHaveText('High Flow Oxygenator');
    await capture('start screen');
  });

  test('remembers the chosen language after a reload', async ({ page, startPage, capture }) => {
    await startPage.language('it').click();
    await expect(startPage.icu).toHaveText('Ventilatore');
    await page.reload();
    await expect(startPage.language('it')).toHaveAttribute('aria-pressed', 'true');
    await expect(startPage.icu).toHaveText('Ventilatore');
    await capture('italian after reload');
  });

  test('guided tour opens, advances and closes', async ({ page, startPage, capture }) => {
    await startPage.startTour.click();
    await expect(startPage.tourProgress).toHaveText(/^1\/\d+$/);
    await page.getByTestId('tour-next').click();
    await expect(startPage.tourProgress).toHaveText(/^2\/\d+$/);
    await capture('tour step 2');
    await page.getByTestId('tour-exit').click();
    await expect(startPage.tourCard).toBeHidden();
  });
});

test.describe('Patient form', () => {
  test.beforeEach(async ({ startPage }) => {
    await startPage.goto();
    await startPage.choose('invasive');
  });

  test('starts from a 70 kg, 50 year old patient', async ({ patientSetup }) => {
    await expect(patientSetup.weight).toHaveValue('70');
    await expect(patientSetup.age).toHaveValue('50');
  });

  test('keeps weight and age within the allowed range', async ({ patientSetup, capture }) => {
    await patientSetup.fill({ weight: 999, age: 999 });
    await expect(patientSetup.weight).toHaveValue('250');
    await expect(patientSetup.age).toHaveValue('110');
    await capture('patient at maximum values');
    await patientSetup.fill({ weight: 1 });
    await expect(patientSetup.weight).toHaveValue('3');
  });

  test('back returns to the start screen', async ({ patientSetup, startPage }) => {
    await patientSetup.back.click();
    await expect(startPage.icu).toBeVisible();
  });
});
