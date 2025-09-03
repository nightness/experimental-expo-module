# experimental-expo-module

Developer Test Code

## Overview

experimental-expo-module is a small native-capable Expo module (developer test code). This repo contains the module package and an example app in `example/` you can use to test it locally on Android and iOS.

This README expands the generic template with practical, platform-specific instructions and troubleshooting tips (macOS + Android-first workflow), plus guidance about package manager choice and the common CocoaPods/Xcode error you may hit when creating the module.

## API documentation

- Documentation for the latest stable release: https://docs.expo.dev/versions/latest/sdk/experimental-module/
- Documentation for the main branch: https://docs.expo.dev/versions/unversioned/sdk/experimental-module/

## Which package manager should I use?

The scaffolder created a `package-lock.json`, which indicates npm was used. To avoid inconsistencies, stick with the package manager that created the lockfile:

- Use npm if `package-lock.json` is present.
- Use yarn if a `yarn.lock` is present.

Do not mix npm and yarn in the same repository. If you want to switch to yarn, remove `package-lock.json` and `node_modules`, then run `yarn install` and commit `yarn.lock`.

Example (keep npm — recommended here because a package-lock exists):
```
# from repo root
npm install
```

## Installation in managed Expo projects

If you want to use this module in a managed Expo project:

- Native modules normally require a custom development client (dev-client) or to be included in an Expo SDK release. See the docs linked above for managed-install instructions.
- If the API docs are not published for managed workflow, the module is not yet usable in a plain managed project without building a custom dev-client.

Quick managed workflow summary:
1. Install the JS package (when published) with `npm install experimental-expo-module`.
2. Add the module's config plugin (if any) to your `app.json`/`app.config.js` (the module's package should supply this).
3. Build a development client that includes the native code:
   ```
   eas build -p android --profile development
   eas build -p ios --profile development
   ```
4. Install the dev-client on a device/emulator and run `npx expo start --dev-client`.

If you do not want to build dev-clients, this module may only be usable in bare workflow until it ships in an Expo SDK.

## Installation in bare React Native projects

Before continuing, make sure your project has the expo modules runtime installed per Expo docs:
https://docs.expo.dev/bare/installing-expo-modules/

1. Add the package to your project:
```
npm install experimental-expo-module
```

2. Android (recommended if you only have Android tooling)
- Expo Modules support autolinking on Android. After installing with npm, run gradle build or use the React Native CLI to run the app.
- Typical steps to test in the example included in this repo:

```
# from the repo root
npm install

# go to the example app
cd example
npm install
```

If you want to run the example on Android:

Option A — React Native CLI (local emulator/device)
```
# generate Android native project files if needed
npx expo prebuild --platform android

# run on an attached device or emulator
npx react-native run-android
```

Option B — EAS / Dev client (recommended for iteration with native modules)
```
# start the example dev server using the dev-client workflow
npx expo start --dev-client

# build a development client with the native module included (requires EAS config)
eas build -p android --profile development
# install the resulting APK on your device/emulator, then open the app and run the example
```

Notes:
- Ensure the Android SDK, Android Studio, and an emulator or device are configured on your machine.
- Autolinking typically handles native registration — you usually do not need to manually edit AndroidManifest or gradle files for the scaffolded module.

3. iOS
- If you have Xcode installed, run:
```
# from example/
npx pod-install ios
# or
cd ios && pod install
```
- If you do not have Xcode (macOS without full Xcode), see the Troubleshooting / Android-only workflow section below.

## Troubleshooting: CocoaPods / Xcode errors on macOS

If during creation or install you saw an error like:
- "xcode-select: error: tool 'xcodebuild' requires Xcode, but active developer directory '/Library/Developer/CommandLineTools' is a command line tools instance"
- "[!] Unexpected XCode version string ''"
- "pod install exited with non-zero code: 31"

This means CocoaPods tried to run and couldn't find a full Xcode installation (only Command Line Tools are present). Fix options:

A) If you need iOS support (install full Xcode)
1. Install Xcode from the App Store or Apple Developer downloads.
2. Open Xcode once to accept the license and finish the initial setup.
3. Point command line tools to the Xcode app and accept the Xcode license:
```
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -license accept
```
4. Re-run CocoaPods for the example:
```
cd example
npx pod-install ios
```

B) If you only care about Android (skip iOS steps)
- You can safely ignore the Pod failure and proceed with Android-only development. The module and example will still work for Android.
- To avoid future automatic Pod attempts in the example, you can remove generated iOS artifacts in the example app:
```
cd example
rm -rf ios Podfile Podfile.lock
```
- Later, if you decide to add iOS support after installing Xcode, re-generate iOS native files:
```
npx expo prebuild --platform ios
cd ios
npx pod-install ios
```

## Local testing checklist (Android-first)

1. From repo root:
```
npm install
```
2. Example app:
```
cd example
npm install
```
3. (Optional) Remove iOS artifacts if you don't have Xcode:
```
rm -rf ios Podfile Podfile.lock
```
4. Generate Android native files (if example is not already prebuilt):
```
npx expo prebuild --platform android
```
5. Run on emulator/device:
```
npx react-native run-android
```
6. Or use EAS dev client:
```
npx expo start --dev-client
eas build -p android --profile development
```

## Development tips

- Do not mix npm and yarn: use npm here because the template created `package-lock.json`.
- If you need to iterate on native code quickly, use a local dev-client build (EAS) to include your native module.
- Use the `example/` app to develop and test the module API. It already references the local package in the workspace created by the scaffolder.

## Publishing & checklist

Before publishing your package to npm:
- Ensure the JS wrapper (`src/index.ts`) exposes the intended API and types.
- Ensure the native implementations (Android/iOS) are implemented and named consistently (the module name used in `requireNativeModule` must match native Name).
- Include or verify a config plugin (for managed workflow) in package.json under `expo.plugins`.
- Provide a README with usage examples, types, and API docs.
- Add an example app that demonstrates usage in both dev-client (managed) and bare RN workflows.
- Add tests (JS unit tests and native tests as appropriate) and CI to build/test the module.
- Bump package version, add CHANGELOG, and publish:
```
npm publish
```

## Contributing

Contributions are very welcome! Refer to general Expo contributing guidelines: https://github.com/expo/expo#contributing

If you open issues, please include:
- OS and versions (macOS version, Node.js, npm)
- Whether you are Android-only or also building for iOS
- The exact commands you ran and full error output
If you'd like, I can:
- Update this repository's example to remove iOS artifacts automatically (Android-only setup),
- Provide a small script to re-generate iOS when you later install Xcode,
- Or give step-by-step commands to build an Android dev-client (EAS) for faster native iteration. Which would help most right now?