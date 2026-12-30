/*
 * Run on an isolated, freshly seeded lab database with both frontends,
 * discovery, Swagger and the standalone Node exercise started.
 * Install Playwright in tools and its Chromium browser as described in README.md.
 */
const { chromium } = require('playwright');
const path = require('path');
const assert = require('node:assert/strict');
const base = path.resolve(__dirname, '..'),
  dir = base + '/.runtime/ui/';
require('node:fs').mkdirSync(dir, { recursive: true });
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const tab = await browser.newPage({ viewport: { width: 1440, height: 950 } });
    tab.setDefaultTimeout(10000);
    tab.on('pageerror', (e) => console.log('browser error', e.message));
    tab.on('response', (r) => {
      if (r.status() >= 400) console.log('response', r.status(), r.url());
    });
    async function shot(name) {
      await tab.waitForTimeout(380);
      await tab.screenshot({ path: dir + name + '.png', fullPage: true });
      console.log('Captured', name);
    }
    async function visit(u) {
      await tab.goto(u, { waitUntil: 'domcontentloaded' });
    }
    async function click(t) {
      await tab.getByText(t, { exact: true }).first().click();
    }
    async function fill(q, v) {
      await tab.locator(q).first().fill(v);
    }
    async function sign() {
      await fill('[name=username]', 'admin');
      await fill('[name=password]', process.env.ADMIN_PASSWORD);
      await tab.getByRole('button', { name: 'Sign in' }).click();
      await tab.getByText('Anika Rao', { exact: true }).first().waitFor();
    }
    try {
      await visit('http://localhost:5173/');
      await shot('01-login');
      await sign();
      await shot('02-dashboard');
      await click('Students');
      await tab.locator('tbody tr').first().waitFor();
      await shot('03-students');
      await click('+ Add student');
      await tab.getByRole('button', { name: 'Save student' }).click();
      assert.ok(await tab.locator('[name=studentName]').evaluate((el) => !el.validity.valid));
      for (const [key, val] of Object.entries({
        studentName: 'Vihaan Kapoor',
        rollNumber: 'WTN-701',
        department: 'CSE',
        email: 'vihaan@example.org',
        marks: '86',
      }))
        await fill('[name=' + key + ']', val);
      await tab.selectOption('[name=gender]', 'Male');
      await shot('04-registration');
      await click('Save student');
      await tab.getByText('Vihaan Kapoor', { exact: true }).first().waitFor();
      await fill('.search', 'Vihaan');
      await tab.waitForTimeout(600);
      await click('Edit');
      await fill('[name=marks]', '91');
      await click('Save student');
      await tab.locator('td').getByText('91', { exact: true }).waitFor();
      await shot('05-updated');
      tab.once('dialog', (d) => d.accept());
      await click('Delete');
      await tab.getByText('No records found.').waitFor();
      console.log('PASS React validation, create, search, update and delete');
      await click('Courses');
      await tab.getByText('Java programming').waitFor();
      await shot('06-courses');
      await click('Marks');
      await tab.locator('tbody tr').first().waitFor();
      await shot('07-marks');
      await click('Practice room');
      await click('Count +1');
      await tab.getByText('Hook component · 1').waitFor();
      await shot('08-react-labs');
    } catch (e) {
      process.exitCode = 1;
      console.log('React failed', e, await tab.locator('body').innerText());
    }
    try {
      await visit('http://localhost:4200/');
      await sign();
      await shot('09-angular');
      await fill('input[matinput]', 'CSE');
      await tab.waitForTimeout(450);
      assert.equal(await tab.locator('tbody tr').count(), 2);
      await click('Profile');
      await tab.getByText('Edit student').waitFor();
      await shot('10-profile');
      await click('Students');
      await click('Add student');
      await click('Save student');
      await shot('11-form-validation');
      const testRow = {
        studentName: 'Amit Jain',
        rollNumber: 'WTN-801',
        department: 'IT',
        email: 'amit@example.org',
        marks: '79',
        gender: 'Male',
      };
      for (const [i, k] of [
        'studentName',
        'rollNumber',
        'email',
        'department',
        'gender',
        'marks',
      ].entries())
        await tab.locator('form input').nth(i).fill(testRow[k]);
      await click('Save student');
      await tab.getByText('Amit Jain', { exact: true }).waitFor();
      await click('Edit student');
      await tab.waitForTimeout(350);
      await tab.locator('form input').nth(5).fill('87');
      await click('Save student');
      await tab.getByText(/87 marks/).waitFor();
      await click('Students');
      await tab.locator('button.mat-mdc-paginator-navigation-next').click();
      await tab.getByText('Amit Jain', { exact: true }).first().waitFor();
      await tab.locator('tr').filter({ hasText: 'Amit Jain' }).getByText('Delete').click();
      await tab.locator('mat-dialog-container').getByText('Delete', { exact: true }).click();
      await tab.waitForTimeout(500);
      await click('Add student');
      await click('Use template-driven form');
      await shot('12-template-form');
      console.log('PASS Angular filter, view, create, update, delete and form toggle');
    } catch (e) {
      process.exitCode = 1;
      console.log('Angular failed', e, await tab.locator('body').innerText());
    }
    await visit('http://127.0.0.1:8761');
    await shot('13-eureka');
    await visit('http://127.0.0.1:8081/swagger-ui/index.html');
    await tab.locator('.opblock').first().waitFor();
    await shot('14-swagger');
    await visit('http://127.0.0.1:3001/students');
    await shot('15-node');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
