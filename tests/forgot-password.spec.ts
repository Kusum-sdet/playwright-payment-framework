import { expect, Locator, Page, test } from '@playwright/test';

const baseUrl = 'https://demo.cyclos.org';

class ForgotPasswordPage {
  readonly userInput: Locator;
  readonly submitButton: Locator;
  readonly cancelButton: Locator;

  constructor(private readonly page: Page) {
    this.userInput = page.getByRole('textbox', { name: 'User *' });
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
  }

  async openFromLogin(): Promise<void> {
    await this.page.goto(`${baseUrl}/ui/login`);
    await this.page.getByRole('link', { name: 'Forgot your password or user?' }).click();
  }

  async fillUser(identifier: string): Promise<void> {
    await this.userInput.fill(identifier);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}

test.describe('Cyclos forgot-password recovery', () => {
  test('FP-001: opens the recovery page from login', async ({ page }) => {
    const recoveryPage = new ForgotPasswordPage(page);

    await recoveryPage.openFromLogin();

    await expect(page).toHaveURL(/\/ui\/post-login\/forgot-password$/);
    await expect(page.getByText('Recover password or user', { exact: true })).toBeVisible();
  });

  test('FP-002: shows recovery instructions and required controls', async ({ page }) => {
    const recoveryPage = new ForgotPasswordPage(page);

    await page.goto(`${baseUrl}/ui/forgot-password`);

    await expect(page.getByText('E-mail', { exact: true })).toBeVisible();
    await expect(page.getByText('Login name', { exact: true })).toBeVisible();
    await expect(recoveryPage.userInput).toBeVisible();
    await expect(page.getByText('Captcha validation', { exact: true })).toBeVisible();
    const captchaFrame = page.locator('iframe[title="reCAPTCHA"]');
    await expect(captchaFrame).toBeVisible();
    await expect(captchaFrame.contentFrame().getByRole('checkbox', { name: "I'm not a robot" })).toBeVisible();
    await expect(recoveryPage.submitButton).toBeVisible();
    await expect(recoveryPage.cancelButton).toBeVisible();
  });

  test('FP-003: requires a user identifier and captcha', async ({ page }) => {
    const recoveryPage = new ForgotPasswordPage(page);

    await page.goto(`${baseUrl}/ui/forgot-password`);
    await recoveryPage.submit();

    await expect(page.getByText('This field is required', { exact: true })).toHaveCount(2);
    await expect(page).toHaveURL(/\/ui\/post-login\/forgot-password$/);
  });

  test('FP-004: requires captcha when a login name is provided', async ({ page }) => {
    const recoveryPage = new ForgotPasswordPage(page);

    await page.goto(`${baseUrl}/ui/forgot-password`);
    await recoveryPage.fillUser('demo');
    await recoveryPage.submit();

    await expect(recoveryPage.userInput).toHaveValue('demo');
    await expect(page.getByText('This field is required', { exact: true })).toHaveCount(1);
    await expect(page).toHaveURL(/\/ui\/post-login\/forgot-password$/);
  });

  test('FP-012: cancel does not submit the recovery request', async ({ page }) => {
    const recoveryPage = new ForgotPasswordPage(page);

    await page.goto(`${baseUrl}/ui/forgot-password`);
    await recoveryPage.fillUser('demo');
    await recoveryPage.cancelButton.click();

    await expect(page).toHaveURL(/\/ui\/post-login\/forgot-password$/);
    await expect(recoveryPage.userInput).toHaveValue('demo');
    await expect(recoveryPage.submitButton).toBeVisible();
    await expect(page.getByText('Recover password or user', { exact: true })).toBeVisible();
  });
});
