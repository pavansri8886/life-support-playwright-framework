import { expect, type Locator, type Page } from '@playwright/test';
import { HOOKS, type AlarmEdge, type Drawer, type Manoeuvre } from './appHooks';

export class VentilatorPage {
  readonly root: Locator;
  readonly title: Locator;
  readonly status: Locator;
  readonly mode: Locator;
  readonly alarmBanner: Locator;
  readonly silence: Locator;
  readonly startStop: Locator;
  readonly exit: Locator;
  readonly tape: Locator;
  readonly confirmSetting: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId('device-running');
    this.title = page.locator(HOOKS.title);
    this.status = page.locator(HOOKS.status).first();
    this.mode = page.locator(HOOKS.mode);
    this.alarmBanner = page.locator(HOOKS.alarmBanner);
    this.silence = page.locator(HOOKS.silence);
    this.startStop = page.locator(HOOKS.startStop);
    this.exit = page.locator(HOOKS.header).getByRole('button', { name: 'Back' });
    this.tape = page.locator(HOOKS.settingTape);
    this.confirmSetting = this.tape.getByRole('button', { name: 'Confirm' });
  }

  drawerHandle(drawer: Drawer): Locator {
    return this.page.locator(HOOKS.drawerHandle(drawer));
  }

  drawer(drawer: Drawer): Locator {
    return this.page.locator(HOOKS.drawer(drawer));
  }

  async openDrawer(drawer: Drawer): Promise<Locator> {
    await this.drawerHandle(drawer).click();
    const panel = this.drawer(drawer);
    await expect(panel).toBeVisible();
    return panel;
  }

  async closeDrawer(drawer: Drawer) {
    const panel = this.drawer(drawer);
    await panel.getByRole('button', { name: 'Close' }).click();
    await expect(panel).toBeHidden();
  }

  async startVentilation() {
    await this.openDrawer('ventilation');
    await this.startStop.click();
    await expect(this.status).toHaveText('Ventilation: active');
  }

  async goToStandby() {
    await this.openDrawer('ventilation');
    await this.startStop.click();
    await expect(this.status).toHaveText('Standby');
  }

  modeOption(mode: string): Locator {
    return this.page.locator(HOOKS.modeOption(mode));
  }

  async selectMode(mode: string) {
    await this.openDrawer('mode');
    await this.modeOption(mode).click();
  }

  manoeuvre(name: Manoeuvre): Locator {
    return this.page.locator(HOOKS.manoeuvre(name));
  }

  setting(key: string): Locator {
    return this.page.locator(HOOKS.setting(key));
  }

  settingValue(key: string): Locator {
    return this.setting(key).locator('b');
  }

  // Changes the value but does not confirm it
  async proposeSetting(key: string, steps: number) {
    await this.setting(key).getByRole('button').click();
    await expect(this.tape).toBeVisible();
    const step = this.tape.getByRole('button', { name: steps > 0 ? '+' : '−', exact: true });
    for (let i = 0; i < Math.abs(steps); i++) await step.click();
  }

  async changeSetting(key: string, steps: number) {
    await this.proposeSetting(key, steps);
    await this.confirmSetting.click();
    await expect(this.tape).toBeHidden();
  }

  private measureTile(label: string): Locator {
    return this.page.locator(HOOKS.measureTile).filter({
      has: this.page.locator(HOOKS.measureLabel).getByText(label, { exact: true }),
    });
  }

  measure(label: string): Locator {
    return this.measureTile(label).locator('b');
  }

  // Returns NaN when the screen shows dashes
  async readMeasure(label: string): Promise<number> {
    const text = await this.measure(label).innerText();
    return Number(text.match(/-?\d+(\.\d+)?/)?.[0] ?? NaN);
  }

  // Waits until the reading is close to the expected value
  async expectMeasure(label: string, expected: number, tolerance: number) {
    await expect
      .poll(async () => Math.abs((await this.readMeasure(label)) - expected), {
        message: `${label} should be ${expected} ± ${tolerance}`,
        timeout: 20_000,
      })
      .toBeLessThanOrEqual(tolerance);
  }

  alarmLimit(alarm: string, edge: AlarmEdge): Locator {
    return this.page.locator(HOOKS.alarmLimit(alarm, edge));
  }

  async moveAlarmLimit(alarm: string, edge: AlarmEdge, steps: number) {
    const limit = this.alarmLimit(alarm, edge);
    await limit.focus();
    for (let i = 0; i < Math.abs(steps); i++) await limit.press(steps > 0 ? 'ArrowRight' : 'ArrowLeft');
  }

  get resetAllLimits(): Locator {
    return this.page.locator(HOOKS.resetAllLimits);
  }
}
