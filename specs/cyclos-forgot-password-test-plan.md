# Cyclos Forgot Password Test Plan

**Application:** https://demo.cyclos.org/ui/home  
**Feature scope:** Recover password or user only  
**Page:** `/ui/forgot-password`  
**Observed route after entry:** `/ui/post-login/forgot-password`  
**Date:** 2026-12-08

## 1. Scope and assumptions

- Test the forgot-password/recovery flow reached from the login page.
- The page supports recovery using one of these identification methods:
  - E-mail
  - Login name
- The page requires a valid reCAPTCHA `I'm not a robot` response.
- Use an available demo account and a test mailbox only. Do not attempt to take over real accounts.
- If the environment does not send recovery messages, record the delivery step as blocked and verify every client-side and server-side outcome that can be completed.
- Start each scenario from a fresh browser session.

## 2. Entry points

- Login page: `/ui/login`
- Recovery link: **Forgot your password or user?**
- Recovery page: `/ui/forgot-password`
- Post-login recovery route: `/ui/post-login/forgot-password`

## 3. Test cases

### FP-001: Open forgot-password page from login

**Priority:** High  
**Preconditions:** User is signed out.

**Steps:**
1. Open `https://demo.cyclos.org/ui/login`.
2. Select **Forgot your password or user?**.
3. Observe the destination page.

**Expected result:** The browser opens the page titled **Recover password or user**. The page does not show authenticated dashboard content.

### FP-002: Verify recovery instructions and controls

**Priority:** High  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/forgot-password`.
2. Inspect the introductory text.
3. Verify the **User** field, **Captcha validation** area, **Submit** button, and **Cancel** button.

**Expected result:** The instructions explain that recovery can use E-mail or Login name. All controls are visible and usable.

### FP-003: Submit with empty user and empty captcha

**Priority:** Critical  
**Preconditions:** Recovery page is fresh and no fields contain values.

**Steps:**
1. Leave **User** empty.
2. Leave reCAPTCHA unchecked.
3. Select **Submit**.

**Expected result:** No recovery request is sent. The page shows required-field validation for both **User** and **Captcha validation**. The user remains on the recovery page.

### FP-004: Submit with login name and no captcha

**Priority:** High  
**Preconditions:** Recovery page is fresh.

**Steps:**
1. Enter `demo` in **User**.
2. Leave reCAPTCHA unchecked.
3. Select **Submit**.

**Expected result:** Submission is rejected. A captcha-required validation is shown and no recovery code is sent.

### FP-005: Submit with captcha and no user

**Priority:** High  
**Preconditions:** Recovery page is fresh.

**Steps:**
1. Leave **User** empty.
2. Complete reCAPTCHA successfully.
3. Select **Submit**.

**Expected result:** Submission is rejected. Required validation is shown for **User** and no recovery code is sent.

### FP-006: Request recovery using a valid login name

**Priority:** Critical  
**Preconditions:** A valid demo login name and associated test email are available; reCAPTCHA can be completed manually.

**Steps:**
1. Open `/ui/forgot-password`.
2. Enter the valid login name in **User**.
3. Complete reCAPTCHA.
4. Select **Submit**.

**Expected result:** The recovery request is accepted and the page clearly shows a success or follow-up instruction. A recovery code or secure password-reset action is sent only through the configured recovery channel.

### FP-007: Request recovery using a valid email address

**Priority:** Critical  
**Preconditions:** A valid demo email address for the test account is available; reCAPTCHA can be completed manually.

**Steps:**
1. Open `/ui/forgot-password`.
2. Enter the valid email address in **User**.
3. Complete reCAPTCHA.
4. Select **Submit**.

**Expected result:** The recovery request is accepted and the page gives the appropriate success or follow-up instruction. The test mailbox receives the configured recovery message when delivery is enabled.

### FP-008: Request recovery using an unknown login name

**Priority:** High  
**Preconditions:** Use a unique value such as `unknown_user_<timestamp>`.

**Steps:**
1. Open `/ui/forgot-password`.
2. Enter the unknown login name.
3. Complete reCAPTCHA.
4. Select **Submit**.

**Expected result:** The request does not reveal whether an account exists. The page shows an account-neutral success or a clear non-disclosing error, and no recovery code or reset link is sent.

### FP-009: Request recovery using an invalid email format

**Priority:** High  
**Preconditions:** Recovery page is fresh.

**Steps:**
1. Enter values such as `demo`, `demo@`, `@example.com`, or `demo@example` in **User**.
2. Complete reCAPTCHA.
3. Select **Submit**.

**Expected result:** Invalid input is rejected with field validation or a clear invalid-identifier message. No recovery message is sent.

### FP-010: Verify whitespace and case handling

**Priority:** Medium  
**Preconditions:** Recovery page is fresh.

**Steps:**
1. Enter valid login name or email with leading/trailing spaces.
2. Complete reCAPTCHA.
3. Submit.
4. Repeat with capitalization variants permitted by the application.

**Expected result:** Whitespace is trimmed or clearly rejected. Identifier matching follows the application’s documented case rules and does not trigger duplicate recovery requests.

### FP-011: Check special-character and script input

**Priority:** High  
**Preconditions:** Recovery page is fresh.

**Steps:**
1. Enter values containing HTML, script syntax, SQL-like text, or URL fragments.
2. Complete reCAPTCHA.
3. Select **Submit**.

**Expected result:** Input is escaped or rejected. No script executes, query state changes, account is enumerated, or recovery message is sent unexpectedly.

### FP-012: Cancel recovery

**Priority:** Medium  
**Preconditions:** Recovery page is open.

**Steps:**
1. Enter text in **User**.
2. Optionally complete reCAPTCHA.
3. Select **Cancel**.
4. Inspect the resulting state.

**Expected result:** Any in-progress recovery entry is discarded or the user is returned to a safe recovery/login destination. No recovery code is generated merely by pressing Cancel.

### FP-013: Repeated recovery requests

**Priority:** High  
**Preconditions:** Valid test account and test mailbox are available.

**Steps:**
1. Submit valid recovery details and complete reCAPTCHA.
2. Reopen the recovery page and submit the same details repeatedly within a short period.

**Expected result:** The application applies expected rate limiting or cooldown behavior. It does not flood the mailbox or allow unlimited reset-code generation.

### FP-014: Recovery code link or message validation

**Priority:** Critical  
**Preconditions:** A valid recovery message or code can be obtained.

**Steps:**
1. Submit a valid login name or email.
2. Open the recovery message or inspect the delivered code.
3. Verify that the recovery link or code opens or accepts the account only for the requesting account.

**Expected result:** The code/link is delivered to the correct test account and changes only that account’s recovery state. Expiration, reuse, and account mismatch rules are enforced.

### FP-015: Expired or invalid recovery code

**Priority:** High  
**Preconditions:** An expired, previously used, fabricated, or malformed recovery code is available.

**Steps:**
1. Enter the invalid or expired code in the configured recovery flow.
2. Submit.

**Expected result:** Recovery is rejected with a clear expired/invalid-code message. Passwords and account state are unchanged.

### FP-016: Recovery code reuse

**Priority:** Critical  
**Preconditions:** A valid recovery code has already been successfully used.

**Steps:**
1. Use the browser back button or reopen the previous recovery link.
2. Reuse the already-used code.

**Expected result:** The code cannot be reused. The account state remains unchanged and no second password reset occurs.

### FP-017: Browser navigation and recovery session

**Priority:** Medium  
**Preconditions:** Recovery process is in progress.

**Steps:**
1. Open the recovery page.
2. Enter a user identifier.
3. Use browser Back and Forward.
4. Refresh the page.

**Expected result:** Stale or sensitive recovery data is cleared appropriately. The process cannot bypass reCAPTCHA or create a reset state through navigation alone.

### FP-018: Mobile responsiveness

**Priority:** Medium  
**Preconditions:** Recovery page is available.

**Steps:**
1. Open `/ui/forgot-password` at a representative mobile viewport.
2. Inspect instructions, User, reCAPTCHA, Submit, and Cancel.
3. Complete keyboard and touch interactions.

**Expected result:** Controls remain visible and usable without horizontal clipping or overlapping text. The reCAPTCHA challenge fits or opens without blocking the page.

### FP-019: Direct protected navigation

**Priority:** High  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/forgot-password`.
2. Attempt to manipulate the URL or browser state to reach a password-reset endpoint without a valid code.

**Expected result:** Direct access is denied or redirected to a valid recovery step. No password-reset form or account information is disclosed without authorization.
