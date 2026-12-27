import { expect, test } from '../src/fixtures/test';

test.describe('Alarms', () => {
  test('a normal patient raises no alarm', async ({ powerOn }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.startVentilation();
    await ventilator.expectMeasure('Measured rate', 12, 0);
    await expect(ventilator.alarmBanner).toBeHidden();
  });

  test('peak pressure alarm appears past its limit and clears on reset', { tag: '@smoke' }, async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.startVentilation();
    await ventilator.expectMeasure('P peak', 16, 1);

    await ventilator.openDrawer('alarms');
    await expect(ventilator.alarmLimit('pPeak', 'redHigh')).toHaveAttribute('aria-valuenow', '40');
    await ventilator.moveAlarmLimit('pPeak', 'redHigh', -28);
    await expect(ventilator.alarmLimit('pPeak', 'redHigh')).toHaveAttribute('aria-valuenow', '12');
    await expect(ventilator.alarmBanner).toContainText('Peak pressure');
    await capture('alarm active');

    await ventilator.resetAllLimits.click();
    await expect(ventilator.alarmLimit('pPeak', 'redHigh')).toHaveAttribute('aria-valuenow', '40');
    await expect(ventilator.alarmBanner).toBeHidden();
    await capture('alarm cleared');
  });

  test('silencing starts a two-minute countdown and keeps the alarm on screen', async ({ powerOn, capture }) => {
    const ventilator = await powerOn('invasive');
    await ventilator.startVentilation();
    await ventilator.openDrawer('alarms');
    await ventilator.moveAlarmLimit('pPeak', 'redHigh', -28);
    await ventilator.closeDrawer('alarms');
    await expect(ventilator.alarmBanner).toContainText('Peak pressure');

    await ventilator.silence.click();
    await expect(ventilator.alarmBanner).toContainText(/Peak pressure\s*1[12]\ds/);
    await capture('alarm silenced');
  });
});
