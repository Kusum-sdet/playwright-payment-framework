import { expect, Locator, Page, test } from '@playwright/test';
import paymentData from '../test-data/payment-data.json';

const baseUrl = 'https://demo.cyclos.org';

class LoginPage {
  constructor(private readonly page: Page) {}

  async signIn(): Promise<void> {
    await this.page.goto(`${baseUrl}/ui/login`);
    await this.page.getByRole('textbox', { name: 'User' }).fill('demo');
    await this.page.getByRole('textbox', { name: 'Password' }).fill('1234');
    await this.page.getByRole('button', { name: 'Submit' }).click();

    await expect(this.page.getByRole('link', { name: 'Demo user', exact: true })).toBeVisible();
  }
}

class PaymentPage {
  private readonly toUser: Locator;
  private readonly amount: Locator;
  private readonly nextButton: Locator;

  constructor(private readonly page: Page) {
    this.toUser = page.getByRole('textbox', { name: 'Type to search' });
    this.amount = page.getByPlaceholder('0,00');
    this.nextButton = page.locator('page-content').getByRole('button', { name: 'Next' });
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/ui/banking/self/payment`);
    await expect(this.page).toHaveTitle('Payment to user - Cyclos');
    await expect(this.toUser).toBeVisible();
  }

  async selectRecipient(searchTerm: string, recipientName: string): Promise<void> {
    await this.toUser.fill(searchTerm);

    const contactPickerButton = this.toUser.locator('xpath=../../..').getByRole('button');
    await contactPickerButton.click();

    const dialog = this.page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('link', { name: new RegExp(recipientName, 'i') }).first().click();
  }

  async reviewPayment(amount: string): Promise<void> {
    await expect(this.amount).toBeVisible();
    await this.amount.fill(amount);
    await this.amount.press('Tab');

    await expect(this.nextButton).toBeEnabled();
    await this.nextButton.click();

    await expect(this.page.getByText('Payment confirmation', { exact: true })).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.page.getByText('To user', { exact: true })).toBeVisible();
    await expect(this.page.getByText(new RegExp(`${amount},00 IU's`, 'i'))).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Confirm' })).toBeVisible();
  }
}

test.describe('Cyclos payment to user', () => {
  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).signIn();
  });

  for (const user of paymentData) {
    test(`reviews a payment to ${user.fullName}`, async ({ page }) => {
      const paymentPage = new PaymentPage(page);
      await test.step('Step 1: Open payment page', async () => {
        await paymentPage.open();
      });
      await test.step('Step 2: Select recipient', async () => {
        await paymentPage.selectRecipient(user.name, user.fullName);
      });
      await test.step('Step 3: Review payment', async () => {
        await paymentPage.reviewPayment(user.amount);
      });
    });
  }
});
