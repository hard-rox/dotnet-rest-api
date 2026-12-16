import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

const siteUrl = new URL(process.env.SITE_URL || 'https://hard-rox.github.io/dotnet-rest-api');

for (const theme of ['light', 'dark'] as const) {
  test(`${theme} theme, responsive layout and accessibility`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ASP.NET CoreREST API skills.');
    await expect(page.getByTestId('skill-row')).toHaveCount(5);
    await expect(page.getByRole('link', { name: 'Get started', exact: true })).toHaveCSS('background-color', theme === 'light' ? 'rgb(81, 43, 212)' : 'rgb(176, 156, 255)');
    const selection = await page.locator('body').evaluate((element) => {
      const style = getComputedStyle(element, '::selection');
      return { background: style.backgroundColor, color: style.color };
    });
    expect(selection).toEqual({
      background: theme === 'light' ? 'rgb(81, 43, 212)' : 'rgb(176, 156, 255)',
      color: theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(23, 15, 43)',
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const image of await page.locator('figure img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toBeVisible();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: testInfo.outputPath(`${theme}.png`), fullPage: true });
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(audit.violations).toEqual([]);
  });
}

test('theme persists, system changes propagate, and keyboard skip works', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.getByRole('button', { name: 'Dark theme', exact: true }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Dark theme', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'System theme', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('copy command reports success and failure', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (text: string) => { document.documentElement.dataset.copied = text; },
    } });
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Copy command', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Copied to clipboard');
  await expect(page.locator('html')).toHaveAttribute('data-copied', /npx skills add hard-rox\/dotnet-rest-api/);
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('Denied'); }; });
  await page.getByRole('button', { name: 'Copy command', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Copy unavailable. Select and copy the text.');
});

test('installation code blocks can be copied', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (text: string) => { document.documentElement.dataset.copied = text; },
    } });
  });
  await page.goto('./install/');
  const copyButtons = page.getByRole('button', { name: 'Copy code block' });
  await expect(copyButtons).toHaveCount(4);
  await copyButtons.first().click();
  await expect(page.getByRole('status')).toHaveText('Copied to clipboard');
  await expect(page.locator('html')).toHaveAttribute('data-copied', /npx skills add hard-rox\/dotnet-rest-api/);
  for (const button of await copyButtons.all()) {
    const expected = await button.locator('..').locator('pre code').textContent();
    await button.click();
    await expect(page.locator('html')).toHaveAttribute('data-copied', expected!.trimEnd());
  }
  await copyButtons.first().evaluate((button: HTMLButtonElement) => {
    const bytes = new TextEncoder().encode('first line\ncaf\u00e9');
    button.dataset.copyBase64 = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
  });
  await copyButtons.first().click();
  await expect(page.locator('html')).toHaveAttribute('data-copied', 'first line\ncaf\u00e9');
});

test('code viewers use the same font and accessible copy controls', async ({ page }) => {
  for (const theme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto('./');
    const command = page.getByRole('button', { name: 'Copy command', exact: true });
    const commandStyle = await command.evaluate((button) => {
      const style = getComputedStyle(button);
      return { color: style.color, background: style.backgroundColor, width: style.width, height: style.height };
    });
    const viewerStyle = await command.locator('..').evaluate((viewer) => {
      const style = getComputedStyle(viewer);
      const button = viewer.querySelector('button')!.getBoundingClientRect();
      const bounds = viewer.getBoundingClientRect();
      return { height: style.height, padding: style.padding, background: style.backgroundColor, border: style.borderColor, buttonTop: button.top - bounds.top, buttonBottom: bounds.bottom - button.bottom };
    });
    await expect(command.locator('svg')).toHaveCount(1);
    await expect(page.locator('pre code').first()).toHaveCSS('font-family', /JetBrains Mono/);
    await page.goto('./install/');
    const block = page.getByRole('button', { name: 'Copy code block' }).first();
    await expect(block.locator('svg')).toHaveCount(1);
    await expect(page.locator('pre code').first()).toHaveCSS('font-family', /JetBrains Mono/);
    expect(await block.evaluate((button) => {
      const style = getComputedStyle(button);
      return { color: style.color, background: style.backgroundColor, width: style.width, height: style.height };
    })).toEqual(commandStyle);
    expect(await block.locator('..').evaluate((viewer) => {
      const style = getComputedStyle(viewer);
      const button = viewer.querySelector('button')!.getBoundingClientRect();
      const bounds = viewer.getBoundingClientRect();
      return { height: style.height, padding: style.padding, background: style.backgroundColor, border: style.borderColor, buttonTop: button.top - bounds.top, buttonBottom: bounds.bottom - button.bottom };
    })).toEqual(viewerStyle);
    const contrast = await block.evaluate((button) => {
      const luminance = (color: string) => {
        const values = color.match(/\d+/g)!.slice(0, 3).map((value) => {
          const channel = Number(value) / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
      };
      const style = getComputedStyle(button);
      const colors = [luminance(style.color), luminance(style.backgroundColor)].sort((first, second) => second - first);
      return (colors[0] + 0.05) / (colors[1] + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(3);
  }
});

test('sticky header clears anchors and skill navigation at responsive widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [375, 767, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const row = page.getByTestId('skill-row').first();
    const padding = await row.evaluate((element) => ({ left: parseFloat(getComputedStyle(element).paddingLeft), right: parseFloat(getComputedStyle(element).paddingRight) }));
    expect(padding.left).toBeGreaterThan(0);
    expect(padding.right).toBe(padding.left);
    await page.getByRole('link', { name: 'Skills', exact: true }).click();
    const header = page.locator('body > header');
    await expect.poll(async () => (await header.boundingBox())!.y).toBe(0);
    expect((await page.locator('#skills').boundingBox())!.y).toBeGreaterThanOrEqual((await header.boundingBox())!.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width >= 768) {
      await page.goto('./skills/minimal-rest-api/');
      await page.evaluate(() => scrollTo(0, 500));
      const sidebar = page.locator('aside');
      expect((await sidebar.boundingBox())!.y).toBeGreaterThanOrEqual((await header.boundingBox())!.height);
    }
  }
});

test('all pages, source links, assets and canonical URLs work', async ({ page, request, baseURL }) => {
  test.setTimeout(60_000);
  const paths = ['', 'install/', ...['minimal-rest-api', 'mvc-rest-api', 'rest-review', 'rest-init', 'rest-convert'].map((slug) => `skills/${slug}/`)];
  for (const path of paths) {
    const response = await page.goto(new URL(path, baseURL).href);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
    const route = path.replace(/^\/+|\/+$/g, '');
    const canonicalPath = `${new URL(baseURL!).pathname.replace(/\/+$/, '')}${route ? `/${route}` : ''}` || '/';
    expect(canonical).toBe(new URL(canonicalPath, siteUrl.origin).href);
    const links = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).href));
    for (const link of new Set(links.filter((url) => new URL(url).origin === new URL(baseURL!).origin))) {
      const target = new URL(link);
      expect((await request.get(target.href)).ok(), target.href).toBe(true);
      if (target.hash && target.pathname === new URL(page.url()).pathname) {
        expect(await page.evaluate((hash) => Boolean(document.getElementById(decodeURIComponent(hash.slice(1)))), target.hash), link).toBe(true);
      }
    }
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    if (path === 'install/') {
      const codeColor = await page.locator('.prose pre code').first().evaluate((element) => getComputedStyle(element).color);
      const themeInk = await page.locator('html').evaluate((element) => getComputedStyle(element).getPropertyValue('--theme-ink').trim());
      expect(codeColor).toBe(themeInk === '#f5f2fb' ? 'rgb(245, 242, 251)' : 'rgb(33, 26, 45)');
    }
  }
  if (process.env.PLAYWRIGHT_DEV_SERVER) {
    expect(await readFile('dist/404.html', 'utf8')).toContain('No endpoint here.');
    expect(await readFile('dist/sitemap-index.xml', 'utf8')).toContain('sitemap-0.xml');
  } else {
    await page.goto(new URL('404.html', baseURL).href);
    await expect(page.getByRole('heading', { name: 'No endpoint here.' })).toBeVisible();
    expect((await request.get(new URL('sitemap-index.xml', baseURL).href)).ok()).toBe(true);
  }
  expect((await request.get(new URL('robots.txt', baseURL).href)).ok()).toBe(true);
});
