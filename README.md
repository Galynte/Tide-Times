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

The build job does not need a login. The preview job needs one secret.

1. On a computer with this repo, sign in once:

   ```sh
   npm install
   npx zeus login
   ```

2. Encode the Zeus login file:

   ```sh
   base64 -w0 ~/.zepp/.zeus
   ```

   On macOS, use `base64 ~/.zepp/.zeus`.

3. In the GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**. Name it `ZEUS_CONFIG` and paste the encoded value. Do not commit that value or paste it into a chat.

4. Run the **Zepp build** workflow, or push to `main`. Open the workflow run and download `tide-times-preview`. Scan `TideTimes-BipMax.png` or `TideTimes-Bip6.png` with the Zepp app.

The login token expires. If the preview job says the login was not restored, run `zeus login` again and update `ZEUS_CONFIG`.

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

- **Places** lists common harbors around the world.
- The home screen shows the next tide, the countdown, and the following tides.
- **3 days** lists the next three days of highs and lows.
- **Feet** / **Meters** switches the height units.
- Times are the tide station's local time, including daylight saving time.

Some city names use a nearby gauge. The list shows that gauge, for example `London · Sheerness` or `Lisbon · Cascais`.

## Refresh the tide table

```sh
npm install
npm run tides
```

`npm run tides` rebuilds the offline table from public harmonic constants and checks New York times against NOAA.

## Build a package

```sh
npx zeus build -t "Amazfit Bip Max"
```

The `.zab` file is written to `dist/`. Store publishing needs an app id from the Zepp developer console. The id in `app.json` is enough for a personal preview install.

## Data

Tide harmonics come from NOAA, Kartverket, and the Slackwater / Open Waters database, including TICON-4. Each station's credit is on the watch Credits screen. See `NOTICE`.
