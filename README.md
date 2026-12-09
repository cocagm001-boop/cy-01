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

## Starting level

Add `?starting-level=250` to the game URL to start at level 250. The value must
be a whole number from 1 through the number of bundled levels. It only advances
the player's saved level; omitting the parameter on later launches restores that
progress. Telegram's existing `tmp_init_level_250` launch token is also supported.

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
