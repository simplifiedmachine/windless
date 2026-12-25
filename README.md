# Windless

*Formerly "Still Water". The Android package ID stays `com.simplifiedmachine.windless` so updates install over existing copies.*

An offline Android app for a daily contemplative practice drawn from the Bhagavad Gita, the Tao Te Ching and Zen. It has readings with traditional stories, guided meditations in a recorded voice, breathing, a sit timer, soundscapes, a journal and daily reminders.

## Layout
| Path | What it is |
|---|---|
| `app/` | The app itself: `index.html` plus content files (`lib.js`, `gita.js`, `zen.js`, `content.js`), fonts and the recorded voice clips |
| `src/` | Sources used to assemble `app/` (content, shell, app logic) |
| `android/` | A tiny, SDK-free Android builder: DEX assembler, manifest and resource writer, App Bundle packer |
| `app.json` | Package name, app label, **version code and version name**, colors |
| `store/` | Google Play listing text, icon, feature graphic, screenshots |
| `PRIVACY.md` | Privacy policy (host it publicly and paste the link into Play Console) |

## Building
Requirements: Python 3, a JDK (for `jarsigner`, `keytool`, `java`), `zip`/`unzip`, plus `bundletool.jar` and `aapt2` (paths set at the top of `android/make_aab.sh`).

```bash
KEYSTORE=/secure/place/release.p12 KEY_ALIAS=stillwater KEY_PASS=... ./build.sh
```
This writes `out/windless-<version>.apk` (sideload) and `out/windless-<version>.aab` (upload to Play).

## Releasing a new version
1. Make the change.
2. Bump `versionCode` (it must always go up) and `versionName` in `app.json`.
3. Add an entry to `CHANGELOG.md`.
4. Run `./build.sh` and upload the `.aab` in Play Console.
5. Commit, then tag: `git tag v2.2 && git push --tags`.

## Signing key
Keep `release.p12` **out of git** and backed up in two safe places. Every update must be signed with the same key (or, on Play, the same upload key).

## Downloads
The latest signed APK is in `dist/` (e.g. `dist/windless-2.3.apk`). Open it on an Android phone to install.
