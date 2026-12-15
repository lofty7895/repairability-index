# RepairWise Handoff

Updated: 2026-12-15

## Current task and delivery

The laptop checkout is on branch `feature/ui-working-v4`, based on remote `main`. Do not modify `main`. The current local UI follow-up has not yet been committed or pushed.

V3 UI implementation and debug APK build are complete. The four references map to the existing **Home**, **product selection** (Device Details), **assessment result**, and **photo and symptoms** screens. Keep the assessment flow/API integration and honest missing-data behavior. The app version is `3.0` (code `2`). The installable debug APK is `D:\Coding\RepairWise_Project\RepairWise-v3.0.apk` (20,199,144 bytes; about 19.3 MiB).

## Project and actual state

- Project root: `D:\Coding\RepairWise_Project`; Android project: `android\`.
- Android source is under `android\app\src\main\java\com\repairwise\app\`: `ui\RepairWiseApp.kt`, `ui\theme\RepairWiseTheme.kt`, `viewmodel\AssessmentViewModel.kt`, `data\remote\dto\ApiModels.kt`, plus repository/API classes.
- The Compose app already contains Home, product, photo/symptoms, loading, and result routes. It uses the Android Photo Picker and sends the assessment through the existing repository/API. Keep those integrations intact.
- Current Gradle config is AGP 8.13.2, Kotlin 2.2.20, Compose BOM 2025.12.00, compile/target SDK 36, Java/Kotlin target 17, version code 2 and version name 3.0. The catalogue/backend were not changed for V3.
- Existing result DTOs expose nullable score, price, ratio, and sustainability mass fields, and include evidence/disclaimer fields. Present unavailable values as unavailable; only render values the API supplies.
- The technical implementation guide was supplied from `C:\Users\dalal\Downloads\RepairWise_Technical_Implementation_Guide.md` (it is not checked into this repo). Use it as project context and verify requirements against current code.
- Backend routes, schemas, SQLAlchemy models, initial migration, scoring/economics/sustainability/CV services, and existing tests are present. Product data may be empty and Roboflow is unconfigured.
- The local machine has PostgreSQL 19 and Python 3.13, but backend migrations/tests were blocked by Windows Application Control rejecting native Python extension modules in both the project venv and the Python Store user package folder. No Windows security setting was changed. A local development cluster was created under ignored `backend\.postgres-data` on `127.0.0.1:5433`; its trust authentication is local-development-only.
- Member 1's frontend source and Member 2's backend source are largely implemented, but the app-to-backend assessment round trip is not verified. History/Learn/Profile navigation labels do not represent working features. See `PROJECT_LOG.md` for the checklist and remaining work.
- Current local frontend edits: removed the nonfunctional Home bottom nav; added camera capture through a cache-scoped FileProvider; added symptom Select all/Clear all and longer cards; expanded evidence details; removed purchase-year entry and send null for that field; changed the default API base URL to an HTTPS placeholder; added adaptive launcher icon resources and a matching `design/` concept image. The root README now documents the API URL and icon asset. No backend files changed in this UI follow-up.
- These latest frontend edits have not been built or verified. Do not copy a new APK over the saved V3 fallback unless the user explicitly requests a build.

## Local Android build tools

Paths verified on 2026-12-14:

- JDK 17: `android\.gradle-bootstrap\temurin17\jdk-17.0.21.1+2`
- Gradle 8.13: `android\.gradle-bootstrap\gradle-8.13\bin\gradle.bat`
- A second Gradle 8.13 distribution also exists at `android\.gradle-bootstrap\distribution\gradle-8.13\bin\gradle.bat`.
- Android SDK: `C:\Users\dalal\AppData\Local\Android\Sdk`
- `android\local.properties` is currently absent. Set SDK environment variables during the build rather than relying on an old local.properties note.
- The previous handoff's JDK and Gradle paths (`jdk17\...` and `distribution\...`) do not match the user-provided/current preferred `temurin17\...` and `gradle-8.13\...` paths. Both Gradle distributions and both JDK directories exist; use the verified user-specified paths.

Build from PowerShell:

```powershell
Set-Location 'D:\Coding\RepairWise_Project\android'
$env:JAVA_HOME = (Resolve-Path '.gradle-bootstrap\temurin17\jdk-17.0.21.1+2').Path
$env:ANDROID_HOME = 'C:\Users\dalal\AppData\Local\Android\Sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
& '.\.gradle-bootstrap\gradle-8.13\bin\gradle.bat' assembleDebug --no-daemon --console=plain
if ($LASTEXITCODE -ne 0) { throw 'Android APK build failed' }
```

The build output is `android\app\build\outputs\apk\debug\app-debug.apk`. Keep the project-root V3 fallback APK untouched unless the user explicitly asks to replace it.

## Build verification and limits

- V3 `assembleDebug` succeeded with the local JDK 17, Gradle 8.13, and SDK. `aapt dump badging` confirmed package `com.repairwise.app`, version code `2`, version name `3.0`, and a debuggable installable application. The copied APK exists at the path above.
- The first compile attempt found and fixed an extra brace in `RepairWiseApp.kt`; the subsequent full build succeeded. Gradle emitted deprecation/SDK XML warnings but no build errors.
- The V3 UI has not been launched or visually checked on a phone/emulator. The earlier physical-phone launch predates V3. Backend round-trip is not verified because the backend was not started.
- Backend has not been started/configured for live assessment testing. Preserve missing-data behavior.
- `RepairWise_Project.zip` predates prior Android setup/build fixes and is not the requested deliverable for this task.
