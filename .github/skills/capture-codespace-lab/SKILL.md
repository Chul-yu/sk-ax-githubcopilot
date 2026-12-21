---
name: capture-codespace-lab
description: Use when a GitHub Codespaces lab needs reproducible app screenshots or publishable evidence of the terminal, Ports panel, or Copilot workflow.
---

# Capture Codespace Lab

Capture real, verified output from the intended Codespace. Use the same viewport for comparable app shots and label each image by run and step.

| Capture | Before taking the shot |
|---|---|
| Run A app | Use `workspace` before parking or `.runs/run-a` after parking, relative to the repository root. Read the generated README or `package.json` for the actual command and port; Run A has no fixed stack or port. |
| Run B app | Run `npm run dev` in `workspace`, not `workspace/frontend`. Use the forwarded web port `5173`. Wait for the real briefing and agent table, and take a second shot after opening a Blueprint department. |
| Codespaces editor, Ports, or Chat | Use the signed-in VS Code/Codespaces browser tab. Capture only the relevant panel, for example Ports and the successful start command, or the open `plan.md`. |
| Terminal evidence | Capture the successful command and relevant output. A rendered transcript is usable if labeled as such; it is not a screenshot of the Codespaces editor. |

## App preview

1. Verify the branch and working folder before starting the app. If the terminal opens at the repository root, use a subshell such as `(cd workspace && npm run dev)` for Run B.
2. Keep forwarded ports **Private**. In a signed-in session use **Ports → Open in Browser**. If that view redirects to login, use headless Chromium **inside the Codespace** against the local port for app-only evidence. Do not capture or publish the login screen. A signed-in operator is required for actual IDE screenshots.
3. Check HTTP readiness, then wait for a real data element in the screenshot. HTTP 200 can still be a loading shell. Use a 1440 × 1000 viewport for the overview, and wait for fonts and animations before capturing. Keep browser tools and images outside both app trees.
4. Inspect the PNG for the correct run, visible data, and readable text. Exclude credentials, account details, private preview URLs, and unrelated terminal output. Stop only the server started for this capture, then open the other run. Do not modify the app or source CSV for a screenshot.

For in-container capture, use the existing Playwright environment if available. Otherwise, install a pinned Playwright version in an isolated directory under `/tmp`, and run its `playwright install --with-deps chromium` after confirming system package changes are allowed. Import Playwright from that directory. For example, with the Run B server already running:

```bash
capture_dir="$(mktemp -d)"
npm install --prefix "$capture_dir" --no-package-lock --no-audit --no-fund playwright@1.60.0
"$capture_dir/node_modules/.bin/playwright" install --with-deps chromium
cd "$capture_dir"
```

```javascript
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto('http://localhost:5173/');
  await page.getByText(/최근 30일 비용 \$6,941/).first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'run-b-overview.png', animations: 'disabled' });
} finally {
  await browser.close();
}
```

Run the example with `node --input-type=module` from that capture directory. For Run A, substitute its actual port and a visible value or heading from its output. For the worked Run B example, click **영업** and wait for the side sheet to show **견적서 초안 작성기** before capturing the Blueprint detail.

For a lab guide, place only reviewed publication images in `docs/images/` and link them from the relevant lab step using descriptive alt text. Run the site build so the relative image links work in GitHub Pages.
