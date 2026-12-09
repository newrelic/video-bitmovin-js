## [5.0.0](https://github.com/newrelic/video-bitmovin-js/compare/v4.0.0...v5.0.0) (2026-12-09)
- **New feature: standalone agent decoupled with BA**
- **New feature: upgrade to video-core v5 with browser entry and exports map**
- **Bug fix: keep the tracker class as the ESM default export**
- **Bug fix: properly unregister event listeners to prevent memory leaks**
- **Bug fix: remove player listeners on dispose**
- **Bug fix: removed github token**
- **Bug fix: report playing rendition bitrate and wire browser harvester**
- **Bug fix: Update package lock json with latest video core**
- **Bug fix: update publish workflow to align with shared workflow contract**
- **Bug fix: upgrade Node.js from 7 to 22 (CVE-2026-105481..106074)**

# CHANGELOG

All notable changes to this project will be documented in this file.

## [3.1.0] - 2025-05-27

### Enhancements

* **Publishing to npm:** The package can now be published to npm, making it easily accessible.

### Build

* **Distribution Formats:** Added `cjs`, `esm`, and `umd` builds to the `dist` folder, ensuring compatibility with CommonJS, ES Modules, and UMD module formats.

## [3.0.1] - 2025-04-22

- **Update:** The `errorName` attribute has been deprecated and `errorMessage` is introduced as its replacement.

## [3.0.0] - 2025/02/20

### New Event Type Introduced [VideoAction, VideoErrorAction, VideoAdAction, VideoCustomAction]

- PageAction Deprecated.
- New Attributes Introduced.

## [0.3.0] - 2024/12/05

### Update

- Webpack updated and few attributes added [playerName, playerVersion, instrumntaionProvider,instrumntaionVersion, instrumntaionName]

## [0.2.0] - 2024/09/09

### Update

- Support Bitmovin v8.

## [0.1.0] - 2017/10/17

- First Version
