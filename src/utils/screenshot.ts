import { test, type Page } from '@playwright/test';

// Saves a screenshot and adds it to the HTML report
export async function takeScreenshot(page: Page, name: string): Promise<void> {
  const testInfo = test.info();
  const fileName = `${name.trim().replace(/[^\w-]+/g, '-').toLowerCase()}.png`;
  const path = testInfo.outputPath('screenshots', fileName);
  await page.screenshot({ path });
  await testInfo.attach(name, { path, contentType: 'image/png' });
}
