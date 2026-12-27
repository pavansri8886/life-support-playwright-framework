import { MACHINES, type Machine } from '../src/data/machines';
import { expect, test } from '../src/fixtures/test';
import { DRAWERS, type Drawer } from '../src/pages/appHooks';

const ALL_DRAWERS = Object.keys(DRAWERS) as Drawer[];

for (const [machine, spec] of Object.entries(MACHINES) as [Machine, (typeof MACHINES)[Machine]][]) {
  test.describe(spec.title, () => {
    test('powers on in standby with its default settings', async ({ powerOn, capture }) => {
      const ventilator = await powerOn(machine);
      await expect(ventilator.title).toHaveText(spec.title);
      await expect(ventilator.status).toHaveText('Standby');
      await expect(ventilator.measure(spec.liveMeasure)).toHaveText('––');
      for (const [key, value] of Object.entries(spec.settings)) {
        await expect.soft(ventilator.settingValue(key), key).toHaveText(value);
      }
      for (const drawer of ALL_DRAWERS) {
        await expect
          .soft(ventilator.drawerHandle(drawer), drawer)
          .toHaveCount(spec.drawers.includes(drawer) ? 1 : 0);
      }
      await capture('standby');
    });

    test('starts and shows live measurements', { tag: '@smoke' }, async ({ powerOn, capture }) => {
      const ventilator = await powerOn(machine);
      await ventilator.startVentilation();
      await expect(ventilator.mode).toHaveText(spec.mode);
      await expect(ventilator.measure(spec.liveMeasure)).toHaveText(/\d/);
      await capture('running');
    });
  });
}
