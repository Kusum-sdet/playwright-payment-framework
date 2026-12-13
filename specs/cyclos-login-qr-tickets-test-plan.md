# Cyclos Login, QR-Code Payment, and Ticket Test Plan

**Application:** https://demo.cyclos.org/ui/home  
**Scope:** Login, receive QR-code payment, and ticket search/details  
**Date:** 2026-12-07

## 1. Test assumptions

- Start each test from a fresh browser session or sign out before it begins.
- Test on desktop and a representative mobile viewport.
- The demo account documented on the login page is `demo` / `1234`.
- Use only the demo environment. Do not use real payment instruments or perform irreversible external operations.
- Ticket detail tests require at least one ticket available for the demo account. Search/filter data may vary.
- Amounts use the application currency displayed as `IU's`.

## 2. Entry points

- Home: `/ui/home`
- Login: `/ui/login`
- Dashboard: `/ui/dashboard`
- Receive QR-code payment: `/ui/banking/qr`
- Tickets: `/ui/banking/self/tickets`

## 3. Test cases

### TC-LGN-001: Login page and documented credentials

**Priority:** High  
**Preconditions:** User is signed out.

**Steps:**
1. Open `https://demo.cyclos.org/ui/home`.
2. Select **Login**.
3. Verify the Login page displays the **User** and **Password** fields.
4. Verify the page displays the documented demo credentials.

**Expected result:** The login form and credential text are visible. `User` and `Password` are not pre-populated.

### TC-LGN-002: Successful login with valid credentials

**Priority:** Critical  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Enter `demo` in **User**.
3. Enter `1234` in **Password**.
4. Select **Submit**.

**Expected result:** Login succeeds, the URL becomes `/ui/dashboard`, and navigation shows the signed-in account name `Demo user`.

### TC-LGN-003: Login with an unknown user

**Priority:** High  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Enter `invalid_user_<timestamp>` in **User**.
3. Enter `1234` in **Password**.
4. Select **Submit**.

**Expected result:** Login fails. The user remains on the login area, no authenticated dashboard is shown, and a clear authentication error is displayed.

### TC-LGN-004: Login with an incorrect password

**Priority:** Critical  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Enter `demo` in **User**.
3. Enter `invalid-password` in **Password**.
4. Select **Submit**.

**Expected result:** Login fails. The password is not exposed, no authenticated dashboard is shown, and an authentication error is displayed.

### TC-LGN-005: Submit with both required fields empty

**Priority:** High  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Leave **User** and **Password** empty.
3. Select **Submit**.

**Expected result:** Submission does not authenticate. Required-field or authentication validation is shown and the dashboard is not opened.

### TC-LGN-006: Submit with password empty

**Priority:** Medium  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Enter `demo` in **User**.
3. Leave **Password** empty.
4. Select **Submit**.

**Expected result:** Submission does not authenticate and the password field or form shows required-field validation.

### TC-LGN-007: Submit with user empty

**Priority:** Medium  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Leave **User** empty.
3. Enter `1234` in **Password**.
4. Select **Submit**.

**Expected result:** Submission does not authenticate and the user field or form shows required-field validation.

### TC-LGN-008: Password masking and trim behavior

**Priority:** Medium  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Enter ` demo ` in **User** and ` 1234 ` in **Password**.
3. Inspect the password field.
4. Select **Submit**.

**Expected result:** The password is masked. The application either trims accidental whitespace and authenticates consistently or rejects whitespace clearly; it must not display the password as plain text.

### TC-LGN-009: Forgot-password link

**Priority:** Medium  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Select **Forgot your password or user?**.
3. Verify the destination page loads.

**Expected result:** The browser opens the forgot-password/user recovery flow without an authentication error or blank page.

### TC-LGN-010: Registration link

**Priority:** Medium  
**Preconditions:** User is signed out.

**Steps:**
1. Open `/ui/login`.
2. Select **Not a user yet? Register here.**.
3. Verify the destination page loads.

**Expected result:** The registration page opens and the login page is not left partially loaded.

### TC-LGN-011: Sign out

**Priority:** High  
**Preconditions:** User is signed in as `demo`.

**Steps:**
1. Open `/ui/dashboard`.
2. Select **Logout**.
3. Navigate directly to `/ui/dashboard`.

**Expected result:** Logout succeeds. The protected dashboard is no longer accessible and redirects or presents a login prompt.

### TC-LGN-012: Session protection after browser refresh

**Priority:** High  
**Preconditions:** User is signed in as `demo`.

**Steps:**
1. Open `/ui/dashboard`.
2. Refresh the browser.
3. Navigate to `/ui/banking/qr`.

**Expected result:** The authenticated session remains consistent and protected pages load for the signed-in user.

## 4. QR-code payment test cases

### TC-QR-001: Open receive QR-code page

**Priority:** High  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Navigate to `/ui/banking/qr`.
2. Verify page title **Receive QR-code payment**.
3. Inspect **Amount** and **Description** fields and **Generate QR code**.

**Expected result:** The page loads with a required Amount field, optional Description field, and Generate QR code action.

### TC-QR-002: Generate QR code with a valid amount

**Priority:** Critical  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open `/ui/banking/qr`.
2. Enter `10.00` in **Amount**.
3. Enter `Test QR payment` in **Description**.
4. Select **Generate QR code**.

**Expected result:** A QR code or a generated payment request is displayed. The amount and description are represented consistently with the submitted values, and no payment is taken until an external payer completes it.

### TC-QR-003: Generate QR code without an amount

**Priority:** High  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open `/ui/banking/qr`.
2. Leave **Amount** empty.
3. Enter `Missing amount` in **Description**.
4. Select **Generate QR code**.

**Expected result:** Generation does not occur. Required Amount validation is shown.

### TC-QR-004: Generate QR code with zero amount

**Priority:** High  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open `/ui/banking/qr`.
2. Enter `0` in **Amount**.
3. Select **Generate QR code**.

**Expected result:** Zero is rejected or otherwise prevented if it is outside the allowed transaction minimum. No QR code is generated.

### TC-QR-005: Generate QR code with a negative amount

**Priority:** High  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open `/ui/banking/qr`.
2. Enter `-10.00` in **Amount**.
3. Select **Generate QR code**.

**Expected result:** The negative amount is rejected and no QR code or negative payment request is created.

### TC-QR-006: Generate QR code with non-numeric or malformed amount

**Priority:** High  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open `/ui/banking/qr`.
2. Try values such as `abc`, `10abc`, or `12,34,56` in **Amount**.
3. Select **Generate QR code**.

**Expected result:** The field prevents or rejects malformed input and no QR code is generated.

### TC-QR-007: Decimal precision and currency formatting

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open `/ui/banking/qr`.
2. Enter a value with more decimal places than permitted, for example `1.234`.
3. Select **Generate QR code**.

**Expected result:** The application rejects, rounds, or clearly formats the value according to its configured currency precision. It must not silently create an inconsistent amount.

### TC-QR-008: Generate QR code without description

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open `/ui/banking/qr`.
2. Enter `5.00` in **Amount**.
3. Leave **Description** empty.
4. Select **Generate QR code**.

**Expected result:** The QR code is generated successfully because Description is optional, as indicated by the page label.

### TC-QR-009: Description boundary and special characters

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Enter `1.00` in **Amount**.
2. Enter a long description and, separately, text containing HTML/script-like characters.
3. Generate the QR code for each input.

**Expected result:** Valid boundary text is handled correctly or rejected with a clear limit message. Script-like text is escaped or sanitized and never executed.

### TC-QR-010: QR code generation error handling

**Priority:** Medium  
**Preconditions:** Signed in as `demo`; network or service behavior can be simulated in the test environment.

**Steps:**
1. Open `/ui/banking/qr`.
2. Enter a valid amount and description.
3. Interrupt the generation request or force a server error.
4. Inspect the page.

**Expected result:** A clear retry/error message is displayed. The page remains usable and does not falsely claim that a QR code was generated.

## 5. Ticket test cases

### TC-TKT-001: Open tickets page

**Priority:** High  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Navigate to `/ui/banking/self/tickets`.
2. Verify the **Tickets** heading.
3. Inspect the default status and filter controls.

**Expected result:** The tickets page loads, default Status is **Open**, and **Show more filters** is available.

### TC-TKT-002: Expand and collapse filters

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open `/ui/banking/self/tickets`.
2. Select **Show more filters**.
3. Verify Status, Transaction number, Begin date, End date, and User controls.
4. Select **Show less filters**.

**Expected result:** Filters expand and collapse correctly. Collapsed filters do not leave stale controls or layout overlap.

### TC-TKT-003: Filter by each available ticket status

**Priority:** High  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Expand filters.
2. Open the **Status** dropdown.
3. Verify the options: Not applied, Approved, Canceled, Expired, Open, and Processed.
4. Select each status and review the result set.

**Expected result:** Only tickets matching the selected status are shown, or a clear “No results match the search criteria” message is shown for an empty status.

### TC-TKT-004: Search by transaction number

**Priority:** High  
**Preconditions:** Signed in as `demo`; known ticket and transaction number are available.

**Steps:**
1. Expand filters.
2. Enter a known valid transaction number.
3. Apply/search the filter.

**Expected result:** The matching ticket is shown and unrelated tickets are excluded.

### TC-TKT-005: Search by invalid transaction number

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Expand filters.
2. Enter `ZZZZZZ-INVALID-<timestamp>`.
3. Apply/search the filter.

**Expected result:** No matching record is returned and a clear no-results message is displayed.

### TC-TKT-006: Filter by valid date range

**Priority:** High  
**Preconditions:** Signed in as `demo`; tickets exist in a known date range.

**Steps:**
1. Expand filters.
2. Enter a Begin date before or equal to the End date.
3. Apply/search the filter.

**Expected result:** Returned tickets fall within the selected date range, including valid boundary dates.

### TC-TKT-007: Invalid date range

**Priority:** High  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Expand filters.
2. Set Begin date later than End date.
3. Apply/search the filter.

**Expected result:** The application shows date-range validation or no invalid results. It must not silently reverse the range.

### TC-TKT-008: Search by user

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Expand filters.
2. Select **Type to search** in the User field.
3. Search for a valid demo user or a known ticket counterpart.
4. Apply/search the filter.

**Expected result:** Matching user suggestions are selectable and the ticket result set is limited to the selected user.

### TC-TKT-009: Search by unknown user

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Expand filters.
2. Enter an unknown user name in **Type to search**.
3. Confirm the search state.

**Expected result:** No invalid user is accepted or a clear no-match message is shown.

### TC-TKT-010: Combine multiple ticket filters

**Priority:** High  
**Preconditions:** Signed in as `demo`; known matching and non-matching records exist.

**Steps:**
1. Expand filters.
2. Select an appropriate status.
3. Enter a valid transaction number or date range.
4. Select a user.
5. Apply/search.

**Expected result:** The result set satisfies all selected conditions. Removing one filter broadens the results correctly.

### TC-TKT-011: Clear/reset filters

**Priority:** Medium  
**Preconditions:** Signed in as `demo`; at least one filter is active.

**Steps:**
1. Apply a transaction number or date/user filter.
2. Locate and select the page's reset/clear action, if available.

**Expected result:** Filters clear or return to defaults and the page shows the appropriate broad result set without stale filter values.

### TC-TKT-012: Open a ticket's detail view

**Priority:** Critical  
**Preconditions:** Signed in as `demo`; at least one visible ticket exists.

**Steps:**
1. Open `/ui/banking/self/tickets`.
2. Select a ticket row or its detail action.
3. Inspect the detail view.

**Expected result:** The correct ticket details open. Summary fields, status, amount, date, and counterpart or transaction details correspond to the selected ticket.

### TC-TKT-013: Ticket detail authorization

**Priority:** Critical  
**Preconditions:** Signed in as `demo`; one known ticket ID from a second account is available only if safely configurable.

**Steps:**
1. Attempt to open the known ticket URL or ID while signed in as `demo`.

**Expected result:** Only authorized ticket details are displayed. Cross-user or privileged ticket access is denied or clearly unavailable.

### TC-TKT-014: Ticket detail for stale or expired record

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Open a ticket known to be expired or canceled, or after the ticket status has changed.
2. Refresh the detail view.

**Expected result:** The current status and history are accurate. No UI action implies the stale ticket is still payable or processed.

### TC-TKT-015: Ticket detail unavailable or no results

**Priority:** Medium  
**Preconditions:** Signed in as `demo`.

**Steps:**
1. Apply filters that cannot match any record.
2. Verify the no-results state.
3. Refresh the page.

**Expected result:** `No results match the search criteria` or equivalent is displayed consistently; the page does not show stale ticket rows.

## 6. Cross-flow and responsive cases

### TC-XFLOW-001: Unauthenticated direct navigation

**Priority:** Critical  
**Steps:**
1. Sign out.
2. Directly open `/ui/banking/qr` and `/ui/banking/self/tickets`.

**Expected result:** Protected pages are denied, redirected to login, or prompt for authentication; ticket and QR data is not exposed.

### TC-XFLOW-002: Logout while QR or ticket page is open

**Priority:** High  
**Steps:**
1. Open either `/ui/banking/qr` or `/ui/banking/self/tickets`.
2. Select Logout.
3. Use browser Back.

**Expected result:** Authentication state is cleared. Protected content is not reused from browser cache and sensitive data is not visible after logout.

### TC-XFLOW-003: Mobile layout

**Priority:** Medium  
**Steps:**
1. Repeat login, QR generation, and ticket filtering at narrow mobile viewport widths.
2. Interact with menus and filters.

**Expected result:** Controls remain visible and usable without horizontal clipping. Labels do not overlap and keyboard navigation remains possible.
