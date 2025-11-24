// tests/register-letterboxd.spec.js
const { test, expect } = require("@playwright/test");

test("REG-01: Open sign-up form and fill registration fields", async ({
  page,
}) => {
  test.setTimeout(180000);

  const email = "rbs8tw6o@anonaddy.me";
  const username = "rbs8tw601763984";
  const password = "Strorbs8tw6ongPasssadfdasdad!!!word123!";

  // 1. Відкриваємо головну сторінку
  await page.goto("https://letterboxd.com/");

  // 2. Натискаємо кнопку "Create account"
  await page.click(
    'a.create-account-link.button-secondary.-action.-large[href="/create-account/"]'
  );

  // 3. Чекаємо, поки зʼявиться модальне вікно реєстрації
  const modal = page.locator("#signup-modal");
  await expect(modal).toBeVisible();

  const visibleArticle = modal.locator(
    'article:has(input[name="emailAddress"]:visible)'
  );
  await expect(visibleArticle).toBeVisible();

  const emailField = visibleArticle.locator(
    'input[name="emailAddress"]:visible'
  );
  const usernameField = visibleArticle.locator(
    'input[name="username"]:visible'
  );
  const passwordField = visibleArticle.locator(
    'input[name="password"]:visible'
  );

  await expect(emailField).toBeVisible({ timeout: 10000 });

  // 4. Заповнюємо форму
  await emailField.fill(email);
  await usernameField.fill(username);
  await passwordField.fill(password);

  const checkboxNames = ["termsAndAge", "acceptPrivacyPolicy", "allowEmail"];

  for (const name of checkboxNames) {
    const checkbox = visibleArticle.locator(
      `input[type="checkbox"][name="${name}"]`
    );
    if ((await checkbox.count()) === 0) continue;

    await checkbox.scrollIntoViewIfNeeded();
    await checkbox.check({ force: true });
    await expect(checkbox).toBeChecked();
  }

  // 5. Чекаємо капчу
  const captcha = visibleArticle.locator(".js-recaptcha");
  await expect(captcha).toBeVisible();

  // 6. Натискаємо "Sign up"
  await visibleArticle
    .locator('input.signup-button.button.-action.button-action[type="submit"]')
    .click();

  await Promise.race([
    page.waitForNavigation({ waitUntil: "load", timeout: 180000 }),
    page.waitForSelector("#signup-modal", { state: "hidden", timeout: 180000 }),
    page.waitForTimeout(180000),
  ]);
});
