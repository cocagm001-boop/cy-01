# Yarn Art Loop

## Build

Install dependencies first:

```sh
npm install
```

Run a local development server:

```sh
npm run dev
```

Create a production web build:

```sh
npm run build
```

The production files are written to `build/`. The default build uses the `demo`
SDK platform.

## Platform Builds

Select a platform with `COCAGAMES_PLATFORM`:

```sh
COCAGAMES_PLATFORM=yandex npm run build
COCAGAMES_PLATFORM=android npm run build
COCAGAMES_PLATFORM=ios npm run build
COCAGAMES_PLATFORM=crazygames npm run build
COCAGAMES_PLATFORM=gamepix npm run build
COCAGAMES_PLATFORM=cocagames npm run build
```

Supported platform values are:

```text
demo
cocagames
android
ios
yandex
gamepix
crazygames
```

## Zip Packages

Add `--archive` to create a zip file after the build:

```sh
COCAGAMES_PLATFORM=yandex npm run build --archive
COCAGAMES_PLATFORM=android npm run build --archive
COCAGAMES_PLATFORM=gamepix npm run build --archive
COCAGAMES_PLATFORM=playgama npm run build --archive
```

Archive names use the selected platform, for example:

```text
build-yandex.zip
build-android.zip
```

Without a selected platform, the archive is named `build.zip`.
