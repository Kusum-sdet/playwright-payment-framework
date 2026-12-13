import { expect, Locator, Page, test } from '@playwright/test';

// spec: specs/cyclos-payment-transfer-test-plan.md
const baseUrl = 'https://demo.cyclos.org';

class CyclosLoginPage {
  constructor(private readonly page: Page) {}

  async signIn(): Promise<void> {
    await this.page.goto(`${baseUrl}/ui/login`);
    await this.page.getByRole('textbox', { name: 'User' }).fill(process.env.CYCLOS_USERNAME || 'demo');
    await this.page.getByRole('textbox', { name: 'Password' }).fill(process.env.CYCLOS_PASSWORD || '1234');
    await this.page.getByRole('button', { name: 'Submit' }).click();
    await expect(this.page.getByRole('link', { name: 'Demo user' })).toBeVisible();
  }
}

class PaymentToUserPage {
  readonly recipientInput: Locator;
  readonly amountInput: Locator;
  readonly nextButton: Locator;
  readonly contactPickerButton: Locator;

  constructor(private readonly page: Page) {
    this.recipientInput = page.getByRole('textbox', { name: 'Type to search' });
    this.amountInput = page.getByRole('textbox', { name: 'Amount *' });
    this.nextButton = page.locator('page-content').getByRole('button', { name: 'Next' });
    this.contactPickerButton = this.recipientInput.locator('xpath=../../..').getByRole('button');
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/ui/banking/self/payment`);
    await expect(this.page).toHaveTitle('Payment to user - Cyclos');
  }

  async chooseFirstContact(): Promise<string> {
    await this.contactPickerButton.click();
    const dialog = this.page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const contact = dialog.getByRole('link').first();
    const name = (await contact.innerText()).trim();
    await contact.click();
    return name;
  }
}

class PaymentToSystemPage {
  readonly amountInput: Locator;
  readonly schedulingButton: Locator;
  readonly descriptionInput: Locator;
  readonly nextButton: Locator;

  constructor(private readonly page: Page) {
    this.amountInput = page.getByRole('textbox', { name: 'Amount *' });
    this.schedulingButton = page.getByRole('button', { name: 'Scheduling *' });
    this.descriptionInput = page.getByRole('textbox', { name: 'Description' });
    this.nextButton = page.getByRole('button', { name: 'Next' });
  }

  async open(): Promise<void> {
    await this.page.goto(`${baseUrl}/ui/banking/self/payment/system`);
    await expect(this.page).toHaveTitle('Payment to system - Cyclos');
  }

  async selectScheduling(option: string): Promise<void> {
    await this.schedulingButton.click();
    await this.page.getByRole('link', { name: option, exact: true }).click();
  }
}

test.describe('Cyclos payment and transfer', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    await new CyclosLoginPage(page).signIn();
  });

  test('PMT-001: displays the user payment form and balances', async ({ page }) => {
    const paymentPage = new PaymentToUserPage(page);
    await paymentPage.open();

    await expect(page.getByText('Balance', { exact: true })).toBeVisible();
    await expect(page.getByText('Available balance', { exact: true })).toBeVisible();
    await expect(page.getByText('To user *', { exact: true })).toBeVisible();
    await expect(paymentPage.recipientInput).toBeVisible();
    await expect(paymentPage.amountInput).toBeVisible();
    await expect(paymentPage.nextButton).toBeVisible();
  });

  test('PMT-002 and PMT-004: select a contact and review a user payment', async ({ page }) => {
    const paymentPage = new PaymentToUserPage(page);
    await paymentPage.open();
    const recipient = await paymentPage.chooseFirstContact();
    await paymentPage.amountInput.fill('1');
    await paymentPage.nextButton.click();

    await expect(page.getByText('Payment confirmation', { exact: true })).toBeVisible();
    await expect(page.getByText('To user', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: recipient, exact: true })).toBeVisible();
    await expect(page.getByText('Total amount', { exact: true })).toBeVisible();
    await expect(page.getByText(/1,00 IU's/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Confirm' })).toBeVisible();
    // Intentionally stop at review: confirming would create a real transaction in the demo account.
  });

  test('PMT-006: returns to the user payment form without confirming', async ({ page }) => {
    const paymentPage = new PaymentToUserPage(page);
    await paymentPage.open();
    await paymentPage.chooseFirstContact();
    await paymentPage.amountInput.fill('1');
    await paymentPage.nextButton.click();
    await page.getByRole('button', { name: 'Previous' }).click();

    await expect(page.getByText('Payment to user', { exact: true }).last()).toBeVisible();
    await expect(paymentPage.amountInput).toBeVisible();
    await expect(paymentPage.nextButton).toBeVisible();
  });

  test('PMT-007: does not advance without a user payment amount', async ({ page }) => {
    const paymentPage = new PaymentToUserPage(page);
    await paymentPage.open();
    await paymentPage.chooseFirstContact();

    await paymentPage.nextButton.click();
    await expect(page.getByText('This field is required', { exact: true })).toBeVisible();
    await expect(page.getByText('Payment confirmation', { exact: true })).toHaveCount(0);
  });

  test('PMT-008: does not accept typed text without selecting a recipient', async ({ page }) => {
    const paymentPage = new PaymentToUserPage(page);
    await paymentPage.open();
    await paymentPage.recipientInput.fill('unknown-recipient-xyz');
    await paymentPage.amountInput.fill('1');
    await paymentPage.nextButton.click();

    await expect(page.getByText('Payment to user', { exact: true }).last()).toBeVisible();
    await expect(page.getByText('Payment confirmation', { exact: true })).toHaveCount(0);
  });

  test('PMT-012: shows system payment scheduling options', async ({ page }) => {
    const paymentPage = new PaymentToSystemPage(page);
    await paymentPage.open();

    await expect(paymentPage.amountInput).toBeVisible();
    await expect(paymentPage.descriptionInput).toBeVisible();
    await expect(paymentPage.schedulingButton).toHaveText('Pay now');

    await paymentPage.schedulingButton.click();
    await expect(page.getByRole('link', { name: 'Pay now', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Scheduled', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Monthly installments', exact: true })).toBeVisible();
  });

  test('PMT-013: reviews a pay-now system payment without confirming', async ({ page }) => {
    const paymentPage = new PaymentToSystemPage(page);
    await paymentPage.open();
    await paymentPage.amountInput.fill('1');
    await paymentPage.descriptionInput.fill('Automation review only');
    await paymentPage.nextButton.click();

    await expect(page.getByText('Payment confirmation', { exact: true })).toBeVisible();
    await expect(page.getByText('To account', { exact: true })).toBeVisible();
    await expect(page.getByText('Community account', { exact: true })).toBeVisible();
    await expect(page.getByText('Automation review only', { exact: true })).toBeVisible();
    await expect(page.getByText(/1,00 IU's/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Confirm' })).toBeVisible();
    // Intentionally stop at review: confirming would create a real transaction in the demo account.
  });

  test('PMT-017 and PMT-020: exposes required scheduled payment fields', async ({ page }) => {
    const paymentPage = new PaymentToSystemPage(page);
    await paymentPage.open();

    await paymentPage.selectScheduling('Scheduled');
    await expect(page.getByRole('textbox', { name: 'Due date *' })).toBeVisible();

    await paymentPage.selectScheduling('Monthly installments');
    await expect(page.getByRole('spinbutton', { name: 'Number of installments *' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Now' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Future date' })).toBeVisible();
    await page.getByText('Future date', { exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'First installment date *' })).toBeVisible();
  });
});
