# GasMix

GasMix is a two-stroke fuel and oil calculator and an App Store app (`com.ReraInc.GasMix`). Enter how much fuel you are pouring, pick a mix ratio, and it tells you how much oil to add. It works offline, with no account and no backend. This repo is version 4.0.0, rebuilt as a managed Expo app. The `site/` folder is the static marketing site.

## Stack

- Expo SDK 58 (React Native 0.88, React 19), TypeScript 6, npm (lockfile is `package-lock.json`)
- Node 22+
- EAS Build and EAS Submit for store builds; EAS Update configured (`runtimeVersion` policy `appVersion`)
- Marketing site: plain HTML/CSS/JS in `site/`, published with GitHub Pages

## Commands

```sh
npm install
npx expo start            # or: npm run web, npx expo start --go, npm run ios, npm run android
npm test                  # tsx --test src/*.test.ts (mix math, sizes)
npm run typecheck         # tsc --noEmit
npm run lint              # expo lint
npx expo-doctor
```

There is no CI for the app. The only workflow is GitHub Pages for `site/`.

## Build and release

Profiles in `eas.json`: `development` (dev client, iOS simulator), `preview` (internal; Android APK, iOS ad hoc), `production` (store build, `autoIncrement`, EAS remote versioning).

```sh
eas build --platform ios --profile production
eas submit --platform ios --profile production   # sends the build to TestFlight only
```

- `eas submit` does not submit for App Store review. Submitting a version for review, and anything in App Store Connect metadata, is David's call.
- EAS project id is in `app.json`; the Expo owner is `rerallc`. `submit.production.ios.ascAppId` is set to `452436974`, the existing GasMix listing.
- Native `ios/` and `android/` folders are generated at build time and not committed.
- Marketing site: pushes to `main` that touch `site/**` deploy through `.github/workflows/pages.yml`.

## Layout

- `App.tsx`, `index.ts`: app entry
- `src/mix.ts`, `src/mix.test.ts`: mix math (ratio N:1, US gallons to fl oz at 128, metric liters to ml at 1000)
- `src/sizes.ts`, `src/preferences.ts`, `src/storage.ts`, `src/theme.ts`, `src/fonts.ts`
- `src/components/`: `PumpMark.tsx`, `RatioModal.tsx`
- `assets/brand/`, `design/`, `docs/screenshots/`
- `site/`: marketing site, privacy, terms

## Conventions

- Universal app: iPhone and iPad, with real iPad layouts, including iPad landscape. Keep `ios.supportsTablet: true`.
- Keep the mix math in `src/mix.ts` pure and covered by `src/mix.test.ts`. The fuel field is the fuel being poured, not the finished volume.
- Never commit secrets, certificates, provisioning profiles, or API keys. `.easignore` excludes key and profile file types and the `site/` folder.
