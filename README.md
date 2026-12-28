# Tide Times

Offline high and low tide times for Zepp OS watches. The app is built for the **Amazfit Bip Max**. It also builds for the **Amazfit Bip 6**.

After the app is on the watch, it shows tide times with no phone connection and no separate phone app. The Bip Max has no Wi-Fi, and Zepp OS watch apps cannot download data by themselves, so the tide table is stored in the app. The table covers 1 Dec 2026 through 31 Jan 2028, in each station's local time.

These are astronomical predictions for planning. They are not for navigation.

## What you need

- The watch, already paired in the Zepp phone app
- A free Zepp developer account: [https://console.zepp.com/](https://console.zepp.com/)
- Node.js 18 or newer

The Zepp phone app is only used to install the watch app. You do not build or install a second phone app.

## Pipeline

GitHub Actions installs dependencies, checks the tide table, and builds both watch packages. After a Zepp login secret is saved, the same workflow also signs in to Zeus and publishes install QR codes.

The build job does not need a login. The preview job needs the Zepp login.

From a browser:

1. Open this sign-in page and use the same Zepp account as the phone app:

   https://user.zepp.com/universalLogin/index.html#/login?project_name=zeppos_zeus_cli&platform_app=com.huami.webapp&project_redirect_uri=http%3A%2F%2Flocalhost%3A8765%2Flogin%2Fcallback

2. After sign-in, the browser tries to open a `localhost` page and fails. Copy `apptoken`, `userid`, and `cname` from the address bar.

3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add `ZEPP_APPTOKEN`, `ZEPP_USERID`, and `ZEPP_CNAME`. Do not commit those values or paste them into a chat.

From a computer that can run Zeus:

1. Run `npm install` and `npx zeus login`.
2. Encode the login file with `base64 -w0 ~/.zepp/.zeus`. On macOS, use `base64 ~/.zepp/.zeus`.
3. Save that value as the `ZEUS_CONFIG` secret.

Then push to this branch or `main`. Open the workflow run and download `tide-times-preview`. If the Zepp app shows Amazfit Bip Max, scan `1-Amazfit-Bip-Max.png`. The Bip Max is also sold as Bip 6 Max. Scan `2-Amazfit-Bip-6-only.png` only for a Bip 6. Scanning the other watch's code makes Zepp say the app does not exist on this device.

The login token expires. If the preview job says the login was not restored, sign in again and update the secrets.

Pull requests only build the packages. They do not use the login secret.

## Install on the watch

1. Create the developer account and sign in once:

   ```sh
   npm install
   npx zeus login
   ```

2. Turn on Developer Mode in the Zepp app: **Profile → Settings → About**, then tap the Zepp icon 7 times.

3. Build a preview for your watch:

   ```sh
   npx zeus preview -t "Amazfit Bip Max"
   ```

   Use `"Amazfit Bip 6"` if that is the watch you have.

4. In the Zepp app, open the watch page, then **Developer Mode → Scan**, and scan the QR code from the terminal.

5. Open **Tide Times** on the watch, choose a place, and read the next high and low tides.

A preview install is a developer build. If the app later refuses to open, run `zeus preview` again and rescan.

## Use

- The first time the app opens, it shows New York.
- Tap the city name at the top to choose a place: region, then country, then state for the United States, then city. Opening the app again returns to that city.
- The watch calculates tides from stored harmonic constants, so the tide times do not expire in 2028. The United States list covers coastal and bay cities in every coastal state.
- The home screen shows the next tide, a filled curve of the coming highs and lows, and the following tide times. A gold bar marks the current time.
- Times are the selected harbor's local time, including daylight saving time.

Some city names use a nearby gauge. The list shows that gauge, for example `London · Sheerness` or `Lisbon · Cascais`.

## Refresh the tide table

```sh
npm install
npm run tides
```

`npm run tides` rebuilds the offline table from public harmonic constants and checks New York times against NOAA.

The watch app itself no longer uses that table. `node scripts/build-catalog.mjs` rebuilds `data/catalog.js`, the harmonic constants the watch uses to calculate tides.

## Build a package

```sh
npx zeus build -t "Amazfit Bip Max"
```

The `.zab` file is written to `dist/`. The store app id is `1144660`. Store screenshots, the store icon, and the listing text are in `store/`. Run `python3 scripts/make-store-assets.py` to rebuild those images.

## Data

Tide harmonics come from NOAA, Kartverket, and the Slackwater / Open Waters database, including TICON-4. Each station's credit is on the watch Credits screen. See `NOTICE`.
