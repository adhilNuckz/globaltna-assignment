const { chromium } = require("playwright");
const { spawn, execSync } = require("child_process");
const path = require("path");

const BASE_URL = "http://localhost:3000";
const SCREENSHOT_DIR = __dirname;
const BACKEND_DIR = path.join(__dirname, "backend");
const FRONTEND_DIR = path.join(__dirname, "frontend");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function spawnProcess(cmd, args, cwd, label) {
  const proc = spawn(cmd, args, { cwd, stdio: "pipe", shell: true });
  proc.stdout.on("data", (d) => process.stdout.write(`[${label}] ${d}`));
  proc.stderr.on("data", (d) => process.stderr.write(`[${label} ERR] ${d}`));
  proc.on("error", (e) => console.error(`[${label}] Error:`, e.message));
  return proc;
}

async function waitForServer(url, label, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status < 500) {
        console.log(`${label} is ready`);
        return;
      }
    } catch {}
    await sleep(1000);
  }
  throw new Error(`${label} did not start within ${timeoutMs}ms`);
}

async function main() {
  console.log("=== Demo Screenshot Script ===\n");

  // Kill leftover processes
  try {
    execSync(
      'taskkill /F /FI "WINDOWTITLE eq node server.js" 2>nul',
      { stdio: "ignore" }
    );
  } catch {}
  try {
    execSync('taskkill /F /FI "IMAGENAME eq node.exe" 2>nul', {
      stdio: "ignore",
    });
  } catch {}
  await sleep(2000);

  // Start backend (auto-seeds if empty)
  console.log("\nStarting backend server...");
  const backend = spawnProcess("node", ["server.js"], BACKEND_DIR, "BACKEND");

  // Start frontend
  console.log("Starting frontend dev server...");
  const frontend = spawnProcess("npm", ["run", "dev"], FRONTEND_DIR, "FRONTEND");

  // Wait for both to be ready
  console.log("Waiting for servers...");
  await Promise.race([
    waitForServer("http://localhost:4000/api/jobs", "Backend"),
    sleep(45000),
  ]);
  await Promise.race([
    waitForServer(BASE_URL, "Frontend"),
    sleep(60000),
  ]);
  console.log("Both servers appear to be running\n");

  // Launch browser using system Chrome
  console.log("Launching browser...");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();

  // Handle dialogs
  page.on("dialog", async (dialog) => {
    console.log(`Dialog dismissed: ${dialog.message()}`);
    await dialog.accept();
  });

  try {
    // ----------------------------------------------------------------
    // Step 1 - Home page (public view)
    // ----------------------------------------------------------------
    console.log("\n--- Step 1: Home page (public view) ---");
    await page.goto(BASE_URL, { waitUntil: "networkidle", timeout: 30000 });
    await sleep(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "01-home.png"),
      fullPage: true,
    });
    console.log("Saved: 01-home.png");

    // ----------------------------------------------------------------
    // Step 2 - Register as Client
    // ----------------------------------------------------------------
    console.log("\n--- Step 2: Register as Client ---");
    await page.click('a[href="/register"]');
    await page.waitForURL("**/register", { timeout: 10000 });
    await sleep(1000);
    await page.fill('input[name="name"]', "John Client");
    await page.fill('input[name="email"]', "johnclient@demo.com");
    await page.fill('input[name="password"]', "password123");
    await page.selectOption('select[name="role"]', "client");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/", { timeout: 10000 });
    await sleep(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "02-register-client.png"),
      fullPage: true,
    });
    console.log("Saved: 02-register-client.png");

    // ----------------------------------------------------------------
    // Step 3 - Create a new request
    // ----------------------------------------------------------------
    console.log("\n--- Step 3: Create a new request ---");
    await page.click('a[href="/new"]');
    await page.waitForURL("**/new", { timeout: 10000 });
    await sleep(1000);
    await page.fill('input[name="title"]', "Fix leaking faucet in bathroom");
    await page.fill(
      'textarea[name="description"]',
      "The bathroom faucet has been leaking for days. Need a plumber to fix it as soon as possible."
    );
    await page.selectOption('select[name="category"]', "Plumbing");
    await page.fill('input[name="location"]', "Glasgow City Centre");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/", { timeout: 10000 });
    await sleep(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "03-new-request.png"),
      fullPage: true,
    });
    console.log("Saved: 03-new-request.png");

    // ----------------------------------------------------------------
    // Step 4 - View created request
    // ----------------------------------------------------------------
    console.log("\n--- Step 4: View created request ---");
    await page.waitForSelector('a[href^="/jobs/"]', { timeout: 10000 });
    const jobLinks = page.locator('a[href^="/jobs/"]');
    await jobLinks.first().click();
    await page.waitForURL("**/jobs/**", { timeout: 10000 });
    await sleep(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "04-job-detail.png"),
      fullPage: true,
    });
    console.log("Saved: 04-job-detail.png");

    // ----------------------------------------------------------------
    // Step 5 - Logout
    // ----------------------------------------------------------------
    console.log("\n--- Step 5: Logout ---");
    await page.click('button:has-text("Logout")');
    await sleep(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "05-logout.png"),
      fullPage: true,
    });
    console.log("Saved: 05-logout.png");

    // ----------------------------------------------------------------
    // Step 6 - Register as Provider
    // ----------------------------------------------------------------
    console.log("\n--- Step 6: Register as Provider ---");
    await page.goto(`${BASE_URL}/register`, { waitUntil: "networkidle" });
    await sleep(1000);
    await page.fill('input[name="name"]', "Jane Provider");
    await page.fill('input[name="email"]', "janeprovider@demo.com");
    await page.fill('input[name="password"]', "password123");
    await page.selectOption('select[name="role"]', "provider");
    await sleep(500);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "06-register-provider.png"),
      fullPage: true,
    });
    console.log("Saved: 06-register-provider.png");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/", { timeout: 10000 });
    await sleep(2000);

    // ----------------------------------------------------------------
    // Step 7 - Browse and Accept
    // ----------------------------------------------------------------
    console.log("\n--- Step 7: Browse and Accept ---");
    await page.waitForSelector('a[href^="/jobs/"]', { timeout: 10000 });
    await jobLinks.first().click();
    await page.waitForURL("**/jobs/**", { timeout: 10000 });
    await sleep(1000);
    // Accept Job button is only visible for providers on Open jobs
    const acceptBtn = page.locator('button:has-text("Accept Job")');
    if (await acceptBtn.isVisible()) {
      await acceptBtn.click();
      await sleep(2000);
    }
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "07-accept-job.png"),
      fullPage: true,
    });
    console.log("Saved: 07-accept-job.png");

    // ----------------------------------------------------------------
    // Step 8 - Logout provider, Login as client
    // ----------------------------------------------------------------
    console.log("\n--- Step 8: Logout, Login as client ---");
    await page.click('button:has-text("Logout")');
    await sleep(1000);
    await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
    await sleep(1000);
    await page.fill('input[type="email"]', "johnclient@demo.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/", { timeout: 10000 });
    await sleep(2000);

    // Find an accepted/In Progress job
    const allJobLinks = page.locator('a[href^="/jobs/"]');
    const linkCount = await allJobLinks.count();
    let clickedAccepted = false;
    for (let i = 0; i < linkCount; i++) {
      const text = await allJobLinks.nth(i).textContent();
      if (text.includes("Accepted") || text.includes("In Progress")) {
        await allJobLinks.nth(i).click();
        clickedAccepted = true;
        break;
      }
    }
    if (!clickedAccepted) {
      await allJobLinks.first().click();
    }
    await page.waitForURL("**/jobs/**", { timeout: 10000 });
    await sleep(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "08-accepted-by-provider.png"),
      fullPage: true,
    });
    console.log("Saved: 08-accepted-by-provider.png");

    // ----------------------------------------------------------------
    // Step 9 - Logout, Login as admin, show users + jobs tabs
    // ----------------------------------------------------------------
    console.log("\n--- Step 9: Logout, Login as admin ---");
    await page.click('button:has-text("Logout")');
    await sleep(1000);
    await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle" });
    await sleep(1000);
    await page.fill('input[type="email"]', "admin@test.com");
    await page.fill('input[type="password"]', "password123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/", { timeout: 10000 });
    await sleep(1000);
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
    await sleep(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "09-admin-users.png"),
      fullPage: true,
    });
    console.log("Saved: 09-admin-users.png");

    // Switch to Jobs tab
    const jobsTab = page.locator('button:has-text("Jobs")');
    if (await jobsTab.isVisible()) {
      await jobsTab.click();
      await sleep(2000);
    }
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "10-admin-jobs.png"),
      fullPage: true,
    });
    console.log("Saved: 10-admin-jobs.png");

    // ----------------------------------------------------------------
    // Step 10 - Final logout
    // ----------------------------------------------------------------
    console.log("\n--- Step 10: Final logout ---");
    await page.click('button:has-text("Logout")');
    await sleep(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "11-final.png"),
      fullPage: true,
    });
    console.log("Saved: 11-final.png");

    console.log("\nDemo complete! All screenshots saved.");
  } finally {
    await browser.close();
    backend.kill("SIGTERM");
    frontend.kill("SIGTERM");
    await sleep(1000);
    try {
      execSync(
        'taskkill /F /FI "WINDOWTITLE eq node server.js" 2>nul',
        { stdio: "ignore" }
      );
    } catch {}
  }
}

main().catch((err) => {
  console.error("Script failed:", err);
  process.exit(1);
});
