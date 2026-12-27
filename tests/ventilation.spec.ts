import { expect, test } from '../src/fixtures/test';

test.describe('Invasive ventilation', () => {
  test('returns to standby and stops measuring', async ({ powerOn }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.startVentilation();
    await expect(ventilator.measure('P peak')).toHaveText(/\d/);
    await ventilator.goToStandby();
    await expect(ventilator.measure('P peak')).toHaveText('––');
  });

  test('self-test runs and is recorded as passed', async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive');
    const drawer = await ventilator.openDrawer('ventilation');
    await expect(drawer).toContainText('Never run since power-on');
    await drawer.getByRole('button', { name: 'Run self-test' }).click();
    await expect(ventilator.startStop).toBeDisabled();
    await expect(drawer).toContainText(/Last self-test: .+ passed/);
    await capture('self-test passed');
    await expect(ventilator.startStop).toBeEnabled();
  });

  test('changing mode swaps the settings on offer', async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.selectMode('PC');
    await expect(ventilator.mode).toHaveText('PC');
    await expect(ventilator.setting('pressureTarget')).toBeVisible();
    await expect(ventilator.setting('volume')).toHaveCount(0);
    await capture('pressure control settings');
  });

  test('neural assist is unavailable without the EAdi catheter', async ({ powerOn }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.openDrawer('mode');
    await expect(ventilator.modeOption('NEURO')).toBeDisabled();
    await expect(ventilator.modeOption('NEURO')).toContainText('needs the EAdi catheter');
  });

  test('leaving the machine returns to the start screen', async ({ powerOn, startPage }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.exit.click();
    await expect(startPage.icu).toBeVisible();
  });
});

test.describe('Changing a setting', () => {
  test('applies only after confirmation', { tag: '@smoke' }, async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.proposeSetting('peep', 3);
    await capture('peep waiting for confirmation');
    await ventilator.confirmSetting.click();
    await expect(ventilator.tape).toBeHidden();
    await expect(ventilator.settingValue('peep')).toHaveText('8');
    await capture('peep confirmed');
  });

  test('is discarded with Escape', async ({ page, powerOn }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.proposeSetting('peep', 3);
    await expect(ventilator.settingValue('peep')).toHaveText('8');
    await page.keyboard.press('Escape');
    await expect(ventilator.settingValue('peep')).toHaveText('5');
  });

  test('is discarded when left unconfirmed for six seconds', async ({ powerOn }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.proposeSetting('peep', 3);
    await expect(ventilator.settingValue('peep')).toHaveText('8');
    await expect(ventilator.tape).toBeHidden({ timeout: 10_000 });
    await expect(ventilator.settingValue('peep')).toHaveText('5');
  });
});

test.describe('Physiology', () => {
  test('readings agree with each other in volume control', async ({ powerOn }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.startVentilation();
    await ventilator.expectMeasure('VT expired', 500, 10);
    await ventilator.expectMeasure('Measured rate', 12, 0);
    // Minute volume = tidal volume × rate
    await ventilator.expectMeasure('Minute volume', 6, 0.2);
    // Volume per kilo = tidal volume / weight
    await ventilator.expectMeasure('Volume per kilo', 7.1, 0.2);
    // Plateau = PEEP + tidal volume / compliance
    const compliance = await ventilator.readMeasure('Compliance');
    await ventilator.expectMeasure('P plateau', 5 + 500 / compliance, 0.5);
  });

  test('raising PEEP raises the plateau pressure by the same amount', async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.startVentilation();
    await ventilator.expectMeasure('P plateau', 13.3, 0.5);
    await capture('peep 5');
    await ventilator.changeSetting('peep', 5);
    await ventilator.expectMeasure('P plateau', 18.3, 1);
    await capture('peep 10');
  });

  test('raising the rate raises the minute volume', async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.startVentilation();
    await ventilator.changeSetting('frequency', 4);
    await ventilator.expectMeasure('Measured rate', 16, 0);
    await ventilator.expectMeasure('Minute volume', 8, 0.3);
    await capture('rate 16');
  });

  test('an inspiratory hold reports the driving pressure', async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.startVentilation();
    const drawer = await ventilator.openDrawer('manoeuvres');
    await ventilator.manoeuvre('inspiratoryHold').click();
    await expect(drawer).toContainText('Measuring…');
    // The hold takes 5 seconds
    await expect(drawer).toContainText('Driving pressure', { timeout: 15_000 });
    await capture('inspiratory hold result');
  });

  test('an ARDS lung is stiffer than a normal one', async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive', { lung: 'ards' });
    await ventilator.startVentilation();
    await expect(ventilator.measure('Compliance')).toHaveText(/\d/);
    // Normal lung: compliance 60, plateau 13
    expect(await ventilator.readMeasure('Compliance')).toBeLessThan(45);
    expect(await ventilator.readMeasure('P plateau')).toBeGreaterThan(16);
    await capture('ards readings');
  });
});
