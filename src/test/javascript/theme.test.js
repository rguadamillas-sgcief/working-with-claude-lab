const fs = require('fs');
const path = require('path');
const { loadApp, APP_PATH } = require('./setup/loadApp');

const CSS_PATH = path.join(path.dirname(APP_PATH), 'style.css');
const THEME_KEY = 'ops-theme';
const HEX_COLOUR = /#[0-9a-fA-F]{3,8}\b/;

function theme(document) {
  return document.documentElement.getAttribute('data-theme');
}

function toggle(document) {
  return document.getElementById('theme-toggle');
}

function click(el) {
  el.dispatchEvent(new window.Event('click', { bubbles: true }));
}

/** Every CSS rule as { selector, body }. Enough for a flat stylesheet without @media blocks. */
function cssRules(css) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  while ((match = re.exec(withoutComments)) !== null) {
    rules.push({ selector: match[1].trim(), body: match[2] });
  }
  return rules;
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  delete window.matchMedia;
});

describe('theme toggle', () => {
  test('AC-1: a toggle in the header switches between dark and light and names the theme you will get', async () => {
    const { document } = await loadApp();
    const button = toggle(document);
    expect(button).not.toBeNull();
    expect(document.getElementById('app-header').contains(button)).toBe(true);

    expect(theme(document)).toBe('dark');
    expect(button.textContent).toMatch(/light/i);

    click(button);
    expect(theme(document)).toBe('light');
    expect(button.textContent).toMatch(/dark/i);

    click(button);
    expect(theme(document)).toBe('dark');
    expect(button.textContent).toMatch(/light/i);
  });

  test('AC-2: colours live in CSS variables per data-theme, charts use them, and app.js holds no colour', () => {
    const rules = cssRules(fs.readFileSync(CSS_PATH, 'utf8'));
    const isThemeBlock = (r) => r.selector.includes(':root') || r.selector.includes('[data-theme');

    expect(rules.some((r) => r.selector.includes('[data-theme="light"]'))).toBe(true);
    expect(rules.some((r) => r.selector.includes('[data-theme="dark"]'))).toBe(true);

    const chartRules = rules.filter((r) => r.selector.includes('.chart-svg') && /fill|color/.test(r.body));
    expect(chartRules.length).toBeGreaterThanOrEqual(4);
    for (const rule of chartRules) {
      expect(rule.body).toContain('var(--');
    }

    for (const rule of rules.filter((r) => !isThemeBlock(r))) {
      if (HEX_COLOUR.test(rule.body)) {
        throw new Error(`Hardcoded colour outside the theme variables in "${rule.selector}"`);
      }
    }

    expect(fs.readFileSync(APP_PATH, 'utf8')).not.toMatch(HEX_COLOUR);
  });

  test('AC-3: the choice is stored in localStorage and restored on load', async () => {
    window.localStorage.setItem(THEME_KEY, 'light');
    const { document } = await loadApp();
    expect(theme(document)).toBe('light');

    click(toggle(document));
    expect(window.localStorage.getItem(THEME_KEY)).toBe('dark');

    const reloaded = await loadApp();
    expect(theme(reloaded.document)).toBe('dark');
  });

  test('AC-4: with nothing valid stored the theme is dark, whatever the OS prefers', async () => {
    window.matchMedia = jest.fn((query) => ({
      matches: query.includes('light'),
      media: query,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {}
    }));
    const empty = await loadApp();
    expect(theme(empty.document)).toBe('dark');

    window.localStorage.setItem(THEME_KEY, 'purple');
    const invalid = await loadApp();
    expect(theme(invalid.document)).toBe('dark');
  });
});
