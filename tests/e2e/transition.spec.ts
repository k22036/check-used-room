import { expect, type Page, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // console.errorをキャッチしてテスト失敗にする
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      throw new Error(`console.error: ${msg.text()}`);
    }
  });

  await page.goto("/");
  await page.waitForLoadState("load");
});

// biome-ignore lint/complexity/useMaxParams: Playwright's afterEach callback receives both fixtures and testInfo.
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    const screenshot = await page.screenshot({ fullPage: true });
    await testInfo.attach("screenshot", {
      body: screenshot,
      contentType: "image/png",
    });
  }
});

test.describe("Transition Tests", () => {
  const inputSearchString = async ({
    page,
    searchString,
  }: {
    page: Page;
    searchString: string;
  }) => {
    const input = page.getByPlaceholder("教室名で検索");
    await input.fill(searchString);
  };

  const clickRoom = async ({
    page,
    roomName,
  }: {
    page: Page;
    roomName: string;
  }) => {
    await page.getByRole("link", { name: roomName, exact: true }).click();
  };

  const checkRoomDetail = async (page: Page) => {
    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toHaveText(/詳細/);
  };

  const goBack = async (page: Page) =>
    page.getByRole("link", { name: /ホームに戻る/ }).click();

  const checkHome = async (page: Page) => {
    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toHaveText("教室一覧");
  };

  test("should navigate to room detail and back", async ({ page }) => {
    const searchString = "14";
    await inputSearchString({ page, searchString });
    await clickRoom({ page, roomName: "14-302（八草）" });
    await checkRoomDetail(page);
    await expect(
      page.getByText("K1017000 : コンピュータリテラシ", { exact: true }),
    ).toBeVisible();
    await goBack(page);
    await checkHome(page);
  });
});
