# <img src="icons/icon.svg" width="38" alt=""> WashTime

**Plan your laundry. Respect quiet hours.**

[![Test and deploy](https://github.com/JohannesWiesner/WashTime/actions/workflows/pages.yml/badge.svg)](https://github.com/JohannesWiesner/WashTime/actions/workflows/pages.yml)
![Version 1.0.0](https://img.shields.io/badge/version-1.0.0-blue)
[![MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

[Launch WashTime](https://johanneswiesner.github.io/WashTime/) · [Report a bug](https://github.com/JohannesWiesner/WashTime/issues/new?template=bug.md) · [Request a feature](https://github.com/JohannesWiesner/WashTime/issues/new?template=feature.md)

WashTime calculates the **start delay** to enter on a washing machine. It works with machines that wait for the selected time before starting. Check your manual first. A machine that counts down to the end of the wash needs a different timer value.

## Screenshots

<img src="https://johanneswiesner.github.io/WashTime/docs/home.png" width="30%" alt="Schedule in English"> <img src="https://johanneswiesner.github.io/WashTime/docs/settings.png" width="30%" alt="Settings"> <img src="https://johanneswiesner.github.io/WashTime/docs/dark.png" width="30%" alt="Dark mode">

## Features

- Choose English or German using the flag. All times use a 24-hour clock.
- Save programs, the timer step and the maximum start delay.
- Choose the closest finish, a deadline or the earliest acceptable finish.
- Block washing or spinning on selected days. Enforce quiet hours or just show warnings.
- Use + and − to check other delays. Automatic returns to the suggested delay.

## How it works

At 06:50, Cotton 40 °C takes 70 minutes. Finishing at 08:00 would mean spinning from 07:20. The default rule blocks spinning from 22:00 until 08:00. With half-hour steps, the first suitable delay is **01:00**. Washing starts at 07:50, spinning starts at 08:20 and the load finishes at 09:00.

WashTime treats the final 40 minutes as noisy by default. This is a planning estimate. Adjust it to your machine. Intermediate spins and load-dependent changes can affect actual noise and timing.

## Installation

Open the app online once and let it load before going offline.

- Android Chrome — choose **Add to Home screen** and then **Install** if offered.
- iPhone or iPad Safari — choose **Share → Add to Home Screen**.
- Desktop Chrome or Edge — use the install option in the address bar or browser menu if available.

## Privacy

The app stores preferences in local storage and caches its files for offline use. It has no accounts, analytics, ads or third-party runtime dependencies. GitHub Pages serves the files. Your settings stay with your browser and site address. Clearing site data removes them.

## Development

Run `python3 -m http.server 8000` in the repository root and visit http://localhost:8000. Run `node --test` with Node.js 22 or later. No build step is required. GitHub Actions runs unit and browser tests before deploying main to Pages.

See [Contributing](CONTRIBUTING.md), [Changes](CHANGELOG.md) and the [MIT license](LICENSE).
