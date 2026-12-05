# GasMix

GasMix is a two-stroke fuel and oil calculator. Enter how much fuel you are pouring, pick a mix ratio, and it tells you how much oil to add. It works offline. There is no account and no backend.

This is version 4.0.0 of the App Store app (`com.ReraInc.GasMix`), rebuilt as a managed Expo app. iPhone and iPad are both supported, including iPad landscape. The last choices — ratio, custom ratio, US or metric, and fuel amount — are saved on the device.

## The mix

A ratio of N:1 means N parts of fuel for one part of oil. The fuel field is the fuel you are pouring, not the finished volume.

- US: oil in fluid ounces = gallons × 128 ÷ ratio. One US gallon is 128 fl oz.
- Metric: oil in milliliters = liters × 1000 ÷ ratio. One liter is 1000 ml.

The result is rounded to the nearest hundredth. Presets are 16:1, 24:1, 32:1, 40:1, and 50:1. Custom is any ratio greater than zero. The plus and minus buttons change the fuel amount by 0.5.

## Run

Node.js 22 or newer, and npm.

```sh
npm install
npx expo start
```

- Web: `npm run web`
- Expo Go: `npx expo start --go`
- iOS simulator (macOS): `npm run ios`
- Android emulator: `npm run android`

`expo-dev-client` is installed for the EAS development profile. A store build is not required to try the calculator in a browser or in Expo Go.

## Test

```sh
npm test
npm run typecheck
npm run lint
npx expo-doctor
```

`npm test` checks the mix math for every preset, custom ratios, both unit systems, and the gallon-to-ounce and liter-to-milliliter conversions.

## Build and submit with EAS

Install the EAS CLI and sign in with the Expo account that should own the project:

```sh
npm install -g eas-cli
eas login
```

Profiles in `eas.json`:

| Profile | What it builds |
| --- | --- |
| `development` | Dev client. The iOS build is a simulator build, so it does not need Apple distribution credentials. |
| `preview` | Internal install. Android is an APK. iOS is an ad hoc build for registered devices. |
| `production` | Store build. iOS is the build you submit to TestFlight. `autoIncrement` advances the build number stored by EAS (`appVersionSource` is `remote`). |

```sh
eas build --platform ios --profile development
eas build --platform ios --profile preview
eas build --platform android --profile preview
eas build --platform ios --profile production
eas submit --platform ios --profile production
```

`eas submit` sends the production build to TestFlight. It does not submit the version for App Store review.

Apple credentials are not in this repo. `eas build` and `eas submit` will ask for them the first time you build for a device or the store, or you can run `eas credentials` yourself.

## Before the first TestFlight upload

Do these by hand. They need your Expo and Apple accounts.

1. Run `eas init` in this directory and link the app to an Expo project. The slug is `gasmix`. That writes the EAS project id into the app config. Commit that change.
2. Run `eas credentials` for iOS distribution when you are ready to sign a device or store build. Nothing in this repo is a certificate, profile, or API key.
3. Confirm the Apple Developer team. The unshipped 2021 Xcode project used team `7M258776Y3`.
4. This is an update to the existing GasMix listing, bundle id `com.ReraInc.GasMix`, not a new app. In App Store Connect, set the iOS build number higher than the last build that already shipped before the first production build: `eas build:version:set`. Remote versioning ignores `ios.buildNumber` in `app.json` once EAS has a value.
5. If the App Store Connect record already exists, set `submit.production.ios.ascAppId` in `eas.json` to that app's Apple ID so submit does not try to create a second app.
6. Fill in the 4.0.0 metadata yourself: what's new, screenshots if Apple asks for new ones, age rating, and the privacy nutrition label. GasMix does not collect data, does not track, and declares `ITSAppUsesNonExemptEncryption` false.
7. Android is configured (`com.rerainc.gasmix`) but there was no Play listing in this repo. A production Android build is an AAB. Submit it only if you want a Play release.

Native `ios/` and `android/` projects are generated at build time (prebuild / CNG) and are not committed.
