const { test, expect } = require("@playwright/test");

const LOGIN_EMAIL = "rbs8tw6o@anonaddy.me";
const LOGIN_USERNAME = "rbs8tw6o1763984";
const LOGIN_PASSWORD = "Strorbs8tw6ongPasssadfdasdad!!!word123!";
const SEARCH_QUERY = "A Space Odyssey";
const NON_EXISTENT_QUERY = "Shelby Belby foring hlove 2";

async function openSearchAndSubmit(page, query) {
  const searchInput = page.locator(
    'input[type="search"], input[name="q"], input#search-q, input#nav-search-q'
  );

  const searchToggle = page.locator(".js-nav-search-toggle, .navitem.-search");
  if (
    await searchToggle
      .first()
      .isVisible()
      .catch(() => false)
  ) {
    await searchToggle
      .first()
      .click()
      .catch(() => {});
  }

  if (
    !(await searchInput
      .first()
      .isVisible()
      .catch(() => false))
  ) {
    await page.goto("https://letterboxd.com/search/films/");
  }

  await expect(searchInput.first()).toBeVisible({ timeout: 15000 });
  await searchInput.first().fill(query);
  await searchInput.first().press("Enter");
}

function filmCards(page) {
  return page.locator("ul.results li, ul.films-list li");
}

async function waitForFilmResults(page, timeout = 20000) {
  await page.waitForFunction(
    () =>
      document.querySelectorAll("ul.results li, ul.films-list li").length > 0,
    { timeout }
  );
}

async function openFirstSearchResult(page) {
  await waitForFilmResults(page);
  const firstResultLink = page
    .locator(
      'ul.results li a[href*="/film/"], ul.films-list li a[href*="/film/"], a.film-poster'
    )
    .first();
  await expect(firstResultLink).toBeVisible({ timeout: 20000 });
  await Promise.all([
    page.waitForURL(/\/film\//, { timeout: 20000 }),
    firstResultLink.click(),
  ]);
}

async function waitForLoggedIn(page) {
  const loggedIn = page.waitForFunction(
    (username) => {
      const body = document.body;
      if (!body) return false;
      const text = (body.innerText || "").toLowerCase();
      if (!text) return false;
      return (
        text.includes("welcome") ||
        text.includes("sign out") ||
        (username && text.includes(username.toLowerCase()))
      );
    },
    LOGIN_USERNAME,
    { timeout: 45000 }
  );
  await loggedIn;
}

async function ensureLoggedIn(page) {
  await page.goto("https://letterboxd.com/");
  await page.waitForTimeout(2000);
  await page.click('a.navlink.has-icon[href="/sign-in/"]');
  await page.fill("#username", LOGIN_USERNAME);
  await page.fill("#password", LOGIN_PASSWORD);
  await page.click('input[type="submit"][value="Sign in"]');
  await page.waitForLoadState("domcontentloaded");
  await waitForLoggedIn(page);
}

// ID 04 – Авторизація з валідними даними (happy path)
// test("ID 04 – Авторизація з валідними даними (позитивний автотест)", async ({
//   page,
// }) => {
//   test.setTimeout(45000);
//   await page.goto("https://letterboxd.com/");

//   // 1. Відкрити модалку логіну
//   await page.click('a.navlink.has-icon[href="/sign-in/"]');

//   // 2. Переконатись, що поля видимі
//   await expect(page.locator("#username")).toBeVisible();
//   await expect(page.locator("#password")).toBeVisible();

//   // 3. Заповнити валідні дані (можна логінитись як email або username)
//   await page.fill("#username", LOGIN_USERNAME);
//   await page.fill("#password", LOGIN_PASSWORD);

//   // 4. Натиснути кнопку логіну
//   await page.click('input[type="submit"][value="Sign in"]');
//   // Дати сторінці/редіректу шанс відпрацювати
//   await page.waitForTimeout(5000);
//   const error = page.locator("#signin-message, .errormessage, .error");
//   const errorText = error.locator("p");

//   // 5. Чекаємо на будь-який явний маркер успішного логіну у всьому body:
//   // Welcome/Welcome back, Sign Out, або наш юзернейм
//   const successMarkers = page.waitForFunction(
//     (username) => {
//       const text = (document.body.innerText || "").toLowerCase();
//       return (
//         text.includes("welcome") ||
//         text.includes("sign out") ||
//         (username && text.includes(username.toLowerCase()))
//       );
//     },
//     LOGIN_USERNAME,
//     { timeout: 45000 }
//   );

//   await Promise.race([
//     successMarkers,
//     error.waitFor({ state: "visible", timeout: 45000 }),
//   ]);

//   // 6. Якщо зʼявилась помилка з текстом — падаємо
//   if (await error.isVisible()) {
//     const msg =
//       (await errorText.textContent().catch(() => null)) ||
//       (await error.innerText().catch(() => null)) ||
//       "Unknown error";
//     if (msg.trim()) {
//       throw new Error(`Sign-in failed: ${msg.trim()}`);
//     }
//   }

//   console.log(
//     "Login succeeded: detected welcome/sign-out/username markers in page."
//   );
// });

// // ID 04 – Авторизація з неправильними даними (негативний випадок: неправильний пароль)
// test("ID 04 – Авторизація: помилка при неправильному паролі (негативний кейс)", async ({
//   page,
// }) => {
//   await page.goto("https://letterboxd.com/");

//   // 1. Відкриваємо модальне вікно логіну
//   await page.click('a.navlink.has-icon[href="/sign-in/"]');

//   // 2. Заповнюємо поля
//   await page.fill("#username", LOGIN_USERNAME || LOGIN_EMAIL);
//   await page.fill("#password", "DefinitelyWrongPassword!123");

//   // 3. Натискаємо кнопку логіну
//   await page.click('input[type="submit"][value="Sign in"]');

//   // 4. Очікуємо появу повідомлення про помилку
//   const error = page.locator("#signin-message, .errormessage, .error");
//   await expect(error).toBeVisible({ timeout: 15000 });
//   await expect(error).toContainText(
//     /don’t match|don't match|incorrect|human error/i,
//     { timeout: 15000 }
//   );
// });

// // ID 22 – Пошук фільму за назвою (happy path)
// test("ID 22 – Пошук фільму за назвою (існуючий фільм)", async ({ page }) => {
//   await page.goto("https://letterboxd.com/");
//   await openSearchAndSubmit(page, SEARCH_QUERY);

//   await waitForFilmResults(page);
//   const results = filmCards(page);
//   await expect(results.first()).toBeVisible({ timeout: 45000 });
// });

// // ID 22 – Пошук фільму за назвою (негативний кейс: неіснуючий фільм)
// test("ID 22 – Пошук фільму за назвою (неіснуючий фільм)", async ({ page }) => {
//   await page.goto("https://letterboxd.com/");
//   await openSearchAndSubmit(page, NON_EXISTENT_QUERY);

//   const cards = filmCards(page);
//   const noResults = page.getByText(/no results|couldn’t find|couldn't find/i);

//   // Успіх, якщо або є явне повідомлення про відсутність результатів, або список порожній
//   const msgVisible = await noResults
//     .first()
//     .isVisible({ timeout: 8000 })
//     .catch(() => false);
//   const count = await cards.count();
//   if (!msgVisible && count > 0) {
//     throw new Error("Expected no results, but some items are present.");
//   }
// });

// // ID 22 – Пошук фільму за назвою (відкриття сторінки знайденого фільму)
// test("ID 22 – Пошук фільму: відкриття сторінки фільму з результатів", async ({
//   page,
// }) => {
//   test.setTimeout(90000);
//   await page.goto("https://letterboxd.com/");
//   await openSearchAndSubmit(page, SEARCH_QUERY);

//   await openFirstSearchResult(page);

//   const filmTitle = page
//     .locator(
//       "h1.headline-1.primaryname, h1.headline-1 .name, h1.title-hero, h1.headline-1"
//     )
//     .first();
//   const actionsPanel = page.locator(".js-actions-panel, .actions-panel");
//   const watchlistAnchor = page.locator(
//     'a.add-to-watchlist, a.action.-watchlist, a[data-film-id][href="#"].add-to-watchlist, a.action.-watchlist.add-to-watchlist'
//   );

//   await expect(page).toHaveURL(/\/film\//, { timeout: 15000 });
//   await expect(filmTitle).toBeVisible({ timeout: 15000 });
//   await expect(filmTitle).toHaveText(/./, { timeout: 15000 }); // non-empty title
//   await expect(actionsPanel.first().or(watchlistAnchor.first())).toBeVisible({
//     timeout: 15000,
//   });
// });

// // ID 21 – Додавання фільму до списку через пошук (аналогічна поведінка для Watchlist)
// test("ID 21 – Додавання фільму до Watchlist через пошук", async ({ page }) => {
//   test.setTimeout(135000);
//   await ensureLoggedIn(page);

//   // Пошук і перехід на сторінку фільму
//   await openSearchAndSubmit(page, SEARCH_QUERY);
//   await openFirstSearchResult(page);

//   const actionsPanel = page.locator(".js-actions-panel, .actions-panel");
//   const watchlistControl = page
//     .locator(
//       '.js-actions-panel a.add-to-watchlist, .js-actions-panel a.action.-watchlist, .js-actions-panel a[data-film-id][href="#"].add-to-watchlist, .js-actions-panel a.action.-watchlist.add-to-watchlist, .js-actions-panel button:has-text("Watchlist"), .js-actions-panel a:has-text("Watchlist"), .actions-panel a.add-to-watchlist, .actions-panel a.action.-watchlist, .actions-panel a[data-film-id][href="#"].add-to-watchlist, .actions-panel a.action.-watchlist.add-to-watchlist, .actions-panel button:has-text("Watchlist"), .actions-panel a:has-text("Watchlist")'
//     )
//     .first();
//   await expect(actionsPanel.first()).toBeVisible({ timeout: 52500 });
//   await watchlistControl.scrollIntoViewIfNeeded().catch(() => {});
//   if (!(await watchlistControl.count())) {
//     throw new Error("Watchlist control not found");
//   }

//   const handle = await watchlistControl.elementHandle();
//   if (!handle) throw new Error("Watchlist control not found");

//   const isOn = async () => {
//     const text = (
//       await watchlistControl.innerText().catch(() => "")
//     ).toLowerCase();
//     const cls = (
//       (await watchlistControl.getAttribute("class").catch(() => "")) || ""
//     ).toLowerCase();
//     const pressed = await watchlistControl
//       .getAttribute("aria-pressed")
//       .catch(() => null);
//     return (
//       pressed === "true" ||
//       text.includes("remove") ||
//       text.includes("in watchlist") ||
//       text.includes("watchlisted") ||
//       cls.includes("-on")
//     );
//   };

//   const alreadyOn = await isOn();
//   if (alreadyOn) {
//     await watchlistControl.click(); // remove
//     await page.waitForTimeout(1000);
//   }
//   await watchlistControl.click(); // add
//   await expect
//     .poll(isOn, {
//       timeout: 37500,
//       message: "Watchlist state did not toggle on",
//     })
//     .toBeTruthy();
// });

// ID 18 – Створення нового списку фільмів
test("ID 18 – Створення нового списку фільмів з двома фільмами", async ({
  page,
}) => {
  test.setTimeout(135000);
  // Невелика пауза перед стартом, щоб розвантажити CPU, коли тести запускаються паралельно
  await page.waitForTimeout(3000);
  await ensureLoggedIn(page);

  // Відкрити меню Add -> Start a new list
  const addMenuButton = page.locator("#add-menu-button");
  const startListLink = page.locator('#add-menu a[href="/list/new/"]');
  if (await addMenuButton.isVisible().catch(() => false)) {
    await addMenuButton.click();
    await startListLink
      .first()
      .click({ force: true })
      .catch(() => {});
  }
  if (!/\/list\/new\/$/i.test(page.url())) {
    await page.goto("https://letterboxd.com/list/new/");
  }

  // Заповнити форму
  const listName = `testlist ${Date.now()}`;
  const nameField = page.locator(
    'input[name="name"], #film-list-main-details input.field'
  );
  await expect(nameField.first()).toBeVisible({ timeout: 15000 });
  await nameField.first().fill(listName);

  // Додати два фільми через пошук
  const filmInput = page.locator("#frm-list-film-name");
  await expect(filmInput).toBeVisible({ timeout: 15000 });

  const addFilm = async (title) => {
    // очищуємо поле і фокусуємось
    await filmInput.click();
    await filmInput.fill("");
    await filmInput.fill(title);
    await page.waitForTimeout(300);

    // стимулюємо autocomplete і підтверджуємо Enter
    await filmInput.press("ArrowDown").catch(() => {});
    await page.waitForTimeout(800);

    await filmInput.press("Enter").catch(() => {});

    // Чекаємо, поки фільм зʼявиться у списку
    await page.waitForFunction(
      (t) =>
        Array.from(document.querySelectorAll("#list-items li")).some((li) =>
          (li.textContent || "").toLowerCase().includes(t.toLowerCase())
        ),
      title,
      { timeout: 7000 }
    );
  };

  await addFilm("Inception");
  await addFilm("The Matrix");
  // Зберегти список
  const saveButton = page.locator("#list-edit-save");
  await expect(saveButton).toBeVisible({ timeout: 15000 });
  await Promise.all([
    page.waitForNavigation({ url: /\/list\//, waitUntil: "domcontentloaded" }),
    saveButton.click(),
  ]);

  // Перевірити, що список створено: URL, нотифікація
  await expect(page).toHaveURL(/\/list\//, { timeout: 20000 });

  const notify = page.locator(".jnotify-container");
  await expect(notify.first()).toContainText(
    new RegExp(`list was saved|${listName}`, "i"),
    { timeout: 20000 }
  );
});
