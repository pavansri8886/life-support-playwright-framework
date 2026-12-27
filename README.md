# Life Support Playwright Framework

End-to-end tests for [Open Vent Sim](https://github.com/pavansri8886/open-vent-sim), a browser simulator of an ICU ventilator, an anaesthesia machine and a high-flow oxygen device. Written in TypeScript with Playwright.

## Run

```bash
npm ci
npx playwright install
npm test
```

| Command | What it does |
| --- | --- |
| `npm test` | Full suite on Chromium, smoke tests on Firefox and WebKit |
| `npm run test:smoke` | Smoke tests on Chromium only |
| `npm run test:headed` | Chromium with a visible browser |
| `npm run test:ui` | Playwright UI mode |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | TypeScript check |

Tests run against the [live demo](https://pavansri8886.github.io/open-vent-sim/). To test another build, set `BASE_URL`, for example `http://localhost:3000` with the app's `npm run dev` running:

```powershell
$env:BASE_URL = 'http://localhost:3000'; npm test
```

## Layout

| Path | Contents |
| --- | --- |
| `src/pages/` | Page objects and selectors |
| `src/fixtures/test.ts` | Test fixtures, including `powerOn` and the uncaught page error check |
| `src/utils/screenshot.ts` | Shared screenshot function |
| `src/data/machines.ts` | Expected start-up state of each machine |
| `tests/` | Specs |

## Coverage

- **Start-up:** machine choice, language, guided tour, patient form limits
- **Machines:** defaults, drawers and live readings for all four machines
- **Ventilation:** standby, self-test, mode changes, confirming and discarding settings
- **Physiology:** readings that must agree, such as minute volume = tidal volume × rate
- **Alarms:** triggering, silencing and resetting limits

Not covered yet: the instructor console and classroom linking, which need the app's own server and are not part of the live demo.

## Adding a test

Import `test` and `expect` from `src/fixtures/test`, not from `@playwright/test`:

```ts
import { expect, test } from '../src/fixtures/test';

test('PEEP can be raised', async ({ powerOn }) => {
  const ventilator = await powerOn('invasive', { weight: 80 });
  await ventilator.changeSetting('peep', 3);
  await expect(ventilator.settingValue('peep')).toHaveText('8');
});
```

The app's HTML uses Italian hook names. `src/pages/appHooks.ts` maps them to English; use the English names everywhere else.

Take a screenshot with the `capture` fixture: `await capture('alarm active')`. It is saved under `test-results/` and shown in the HTML report. Failed tests get one automatically.

Tag critical-path tests with `{ tag: '@smoke' }` to run them on every browser.
