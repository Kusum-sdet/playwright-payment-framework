# Cyclos Payment and Transfer Test Plan

**Application:** https://demo.cyclos.org/ui/home  
**Scope:** Basic payments to another user and to the system account  
**Observed pages:**

- Payment to user: `/ui/banking/self/payment`
- Payment to system: `/ui/banking/self/payment/system`

## 1. Scope and assumptions

- Tests cover recipient selection, amount entry, payment review, confirmation, and basic scheduled-payment choices.
- The user-payment form provides a recipient lookup, an amount field, and a **Next** button. Its review page shows **To user**, **Total amount**, **Confirm**, and **Previous**.
- The system-payment form provides an amount, **Scheduling** (Pay now, Scheduled, Monthly installments), optional **Description**, and **Next**. The review page shows **To account**, **Description** when entered, **Total amount**, **Confirm**, and **Previous**.
- The pages display **Balance**, **Available balance**, and currency `IU's`; balances are dynamic and must be read at test time.
- Use an isolated test environment and controlled sender/recipient accounts for any case that presses **Confirm**. During exploration, no payment was confirmed.
- Use fresh form state for each test. Do not use real accounts or send real money.
- Use a small valid amount, such as `1`, only when the controlled sender has sufficient available balance. Follow the form’s locale-specific decimal format.

## 2. Test cases

### PMT-001: Open Payment to user

**Priority:** High  
**Preconditions:** Signed in as a test user.

**Steps:**
1. Navigate to `/ui/banking/self/payment`.
2. Verify the **Payment to user** title.
3. Inspect **To user**, **Amount**, balance information, and **Next**.

**Expected result:** The form loads with recipient and amount controls and displays the account balance and available balance.

### PMT-002: Select a recipient from contacts

**Priority:** High  
**Preconditions:** Signed in as a controlled test sender with at least one test contact.

**Steps:**
1. Open Payment to user.
2. Select the recipient lookup button beside **To user**.
3. Verify the **Select a contact** dialog lists available contacts.
4. Choose the controlled test recipient.

**Expected result:** The chosen contact is displayed as the recipient in the form. No payment is initiated.

### PMT-003: Find a recipient using search

**Priority:** Medium  
**Preconditions:** A known controlled test recipient is available.

**Steps:**
1. Open Payment to user.
2. Enter the test recipient name in **To user**.
3. Select the matching suggestion.

**Expected result:** The selected recipient is resolved to the correct account. Typed text that has not been selected is not treated as a confirmed recipient.

### PMT-004: Review a valid user payment

**Priority:** Critical  
**Preconditions:** Controlled sender and recipient accounts; sender has sufficient available balance.

**Steps:**
1. Select the controlled test recipient.
2. Enter a small valid amount, such as `1`.
3. Select **Next**.
4. Verify the **Payment confirmation** screen.

**Expected result:** The review shows the intended **To user** and **Total amount** with the correct currency. The payment is not executed until **Confirm** is selected.

### PMT-005: Confirm a valid user payment

**Priority:** Critical  
**Preconditions:** PMT-004 is prepared using controlled accounts in an isolated test environment.

**Steps:**
1. Verify the recipient and amount on the confirmation page.
2. Select **Confirm** once.
3. Review the resulting payment status and account balances or transaction history.

**Expected result:** Exactly one payment is recorded for the intended recipient and amount. Sender and recipient balances/history reflect the transaction according to the application. No duplicate payment is created.

### PMT-006: Return from payment review without paying

**Priority:** High  
**Preconditions:** A user payment is ready on the confirmation page.

**Steps:**
1. Select **Previous** instead of **Confirm**.
2. Inspect the returned form.
3. Leave the flow without confirming.

**Expected result:** No payment is recorded. The user can correct or abandon the form; any retained values match the application’s behavior.

### PMT-007: Submit user payment without an amount

**Priority:** High  
**Preconditions:** Signed in as a test sender.

**Steps:**
1. Open Payment to user.
2. Select a controlled test recipient.
3. Leave **Amount** empty.
4. Select **Next**.

**Expected result:** The form shows required validation for **Amount** and does not display a payment confirmation or execute a payment.

### PMT-008: Attempt user payment without a selected recipient

**Priority:** High  
**Preconditions:** Signed in as a test sender.

**Steps:**
1. Open Payment to user.
2. Enter a valid amount.
3. Leave **To user** empty, then repeat with unmatched text that is not selected from suggestions.
4. Select **Next**.

**Expected result:** The workflow does not proceed to payment confirmation. The recipient must resolve to a valid selectable user; no payment is executed.

### PMT-009: Reject invalid user-payment amounts

**Priority:** High  
**Preconditions:** Signed in as a test sender; controlled recipient selected.

**Steps:**
1. Try `0` and a negative amount.
2. Try non-numeric input such as `abc`.
3. Try malformed numeric input such as `1,2,3`.
4. For each value, select **Next**.

**Expected result:** Invalid, zero, or negative amounts are rejected with validation or prevented by the field. No payment confirmation is shown and no payment is recorded.

### PMT-010: Validate user-payment precision and available balance

**Priority:** High  
**Preconditions:** Signed in as a test sender; controlled recipient selected.

**Steps:**
1. Enter an amount with more decimal places than the currency permits and select **Next**.
2. Enter an amount greater than the current **Available balance** and select **Next**.

**Expected result:** Excess precision is rejected or normalized according to configured currency precision. An amount above available balance is rejected with a clear message. Neither case executes a payment.

### PMT-011: Prevent transfer to the sender’s own account

**Priority:** Medium  
**Preconditions:** Signed in as a test sender; self is searchable or selectable as a recipient.

**Steps:**
1. Attempt to select the sender’s own account as **To user**.
2. Enter a valid amount and select **Next**.

**Expected result:** Self-transfer is prevented or a clear warning/validation is provided before confirmation. No payment is executed.

### PMT-012: Open Payment to system and verify default options

**Priority:** High  
**Preconditions:** Signed in as a test user.

**Steps:**
1. Navigate to `/ui/banking/self/payment/system`.
2. Verify the **Payment to system** title.
3. Inspect **Amount**, **Scheduling**, **Description**, and displayed balances.
4. Open **Scheduling** and verify **Pay now**, **Scheduled**, and **Monthly installments**.

**Expected result:** The system-payment form loads and the scheduling choices are available. The default option is **Pay now**.

### PMT-013: Review a valid pay-now system payment

**Priority:** High  
**Preconditions:** Signed in as a controlled test user with sufficient available balance.

**Steps:**
1. Select **Pay now** in **Scheduling**.
2. Enter a small valid amount.
3. Optionally enter a description.
4. Select **Next**.
5. Inspect the confirmation page.

**Expected result:** The review identifies **Community account** as the **To account**, displays the correct **Total amount**, and includes the entered description when provided. No payment is executed until **Confirm**.

### PMT-014: Confirm a valid system payment

**Priority:** High  
**Preconditions:** PMT-013 is prepared using a controlled account in an isolated test environment.

**Steps:**
1. Verify the destination account and amount on the confirmation page.
2. Select **Confirm** once.
3. Review the result and transaction history.

**Expected result:** Exactly one payment to the system account is recorded for the confirmed amount.

### PMT-015: Validate required amount for system payment

**Priority:** High  
**Preconditions:** Signed in as a test user.

**Steps:**
1. Open Payment to system.
2. Keep **Scheduling** set to **Pay now**.
3. Leave **Amount** empty.
4. Select **Next**.

**Expected result:** Required validation is shown for **Amount**. The flow does not reach confirmation or execute a payment.

### PMT-016: Validate system-payment amount boundaries

**Priority:** High  
**Preconditions:** Signed in as a test user.

**Steps:**
1. Try zero, negative, non-numeric, and malformed amounts.
2. Try an amount greater than the current **Available balance**.
3. Select **Next** for each value.

**Expected result:** Invalid amounts are rejected, and an amount above available balance cannot be confirmed. No payment is recorded.

### PMT-017: Review a scheduled system payment

**Priority:** Medium  
**Preconditions:** Signed in as a controlled test user.

**Steps:**
1. Open Payment to system.
2. Select **Scheduled** in **Scheduling**.
3. Verify the required **Due date** field appears.
4. Enter a valid future due date and a valid amount.
5. Select **Next** and inspect the review.

**Expected result:** The due date is included in the scheduled payment review and matches the entered value. No payment is scheduled until **Confirm**.

### PMT-018: Reject missing or invalid scheduled due date

**Priority:** High  
**Preconditions:** Signed in as a test user.

**Steps:**
1. Select **Scheduled**.
2. Leave **Due date** empty and select **Next**.
3. Repeat with an invalid date and with a date in the past.

**Expected result:** A missing, malformed, or disallowed past date is rejected with clear validation. The payment is not scheduled.

### PMT-019: Review monthly installments

**Priority:** Medium  
**Preconditions:** Signed in as a controlled test user.

**Steps:**
1. Select **Monthly installments**.
2. Verify **Number of installments** and the **First installment** options **Now** and **Future date**.
3. Enter a valid installment count and amount.
4. Keep **Now** selected and select **Next**.

**Expected result:** The review reflects the requested installment schedule. The installments are not created until **Confirm**.

### PMT-020: Validate monthly installment count and future date

**Priority:** High  
**Preconditions:** Signed in as a test user.

**Steps:**
1. Select **Monthly installments**.
2. Leave **Number of installments** empty, then try zero, a negative number, and a non-integer value.
3. Select **Future date** and verify **First installment date** appears as required.
4. Try leaving the date empty, entering an invalid date, and entering a disallowed past date.

**Expected result:** Invalid installment counts and missing or invalid future dates block progression to confirmation. No payment schedule is created.

### PMT-021: Preserve transaction safety on back navigation

**Priority:** High  
**Preconditions:** A payment review page is open for either payment type.

**Steps:**
1. Select **Previous** or use browser Back before confirming.
2. Return to the form or review page.
3. Verify transaction history and balances.

**Expected result:** Returning to an earlier step does not create, duplicate, or confirm a payment.

## 3. Execution notes

- Payment confirmations are state-changing operations. Execute PMT-005 and PMT-014 only with explicit authorization and controlled test accounts.
- Use values just below, equal to, and above the displayed available balance only in a test environment.
- Record any configured currency precision, minimum/maximum transaction amount, and date restrictions found during execution; these may vary by Cyclos configuration.
