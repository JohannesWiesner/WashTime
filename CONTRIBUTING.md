# Contributing

Open an issue with a reproducible example. Keep the web app free of external runtime dependencies. Update both languages together and keep user-defined program names intact.

Use a branch and submit a pull request. Run `node --test` and check mobile layout, dark mode and offline reloads. For the browser test, install Python Playwright, install its Chromium browser and run `python tests/browser.py`. Increment the cache version in sw.js when changing cached files. The Pages workflow publishes only main after tests pass.
