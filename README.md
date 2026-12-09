# Lumen Notes

> A fast, private note-taking app for Android with optional Google Drive backup and sync.

---

## ✨ Overview

Lumen Notes keeps your notes on your device first. Everything works offline: write, organize, search, archive and restore without a connection. If you want a safety net, connect your own Google account and the app backs up and syncs your notes to a private, hidden folder in **your** Google Drive. There is no Lumen server, no analytics and no third-party storage.

---

## 🚀 Key Features

- **Offline first:** Notes, checklists, tags, search, archive and trash all work without internet.
- **Text notes and checklists:** Pin, color, tag and archive notes. Checklists show their progress.
- **Instant search:** Filter notes as you type on every screen.
- **Google Drive backup and sync (optional):**
  - Sign in with Google; notes are stored in the app's hidden Drive folder (`drive.appdata` scope), never mixed with your files.
  - **Auto sync** uploads changes about every 10 seconds while the app is open and about every 5 minutes when it is closed.
  - **Scheduled backups:** daily, weekly, monthly, yearly or every N days.
  - **Restore** from Drive, and **local backup/restore** on the phone.
  - Connecting merges the newest Drive copy with local notes instead of overwriting them.
- **Your photo or initial** from the connected Google account appears in the header.
- **Per-screen design:** each screen has its own color mix (see below), a petrol drawer, an animated splash and a folded-page note card inspired by the logo.

---

## 🎨 Design

The app uses the **Ember** palette: warm cream paper, coral accents and deep petrol, with sun, mint and rose as companions.

| Screen           | Look                                                  |
| ---------------- | ----------------------------------------------------- |
| Notes            | Cream background, coral accent, petrol search bar     |
| Archived         | Deep petrol background, mint accent, cream search bar |
| Deleted          | Blush background, coral accent, white search bar      |
| Backup & Restore | Mint background, petrol tabs and controls             |
| Drawer, splash   | Deep petrol with coral, mint and rose glows           |

Colors live in `src/styles/Themes.jsx`. Each screen's mix is a `tones` entry; `MainLayout` provides the active tone and components read it with the `useTone()` hook, so new screens only need a new tone.

---

## 🔒 Privacy

- Notes stay on the device unless you connect Google Drive.
- When connected, data goes only to the hidden app folder in your own Drive, using the `drive.appdata` scope. The app cannot see your other Drive files.
- Disconnecting stops all uploads; your local notes are untouched.
- No analytics, ads or custom backend.

---

## 🛠️ Tech Stack

- **Framework:** React Native 0.88 (CLI, new architecture), JavaScript / JSX
- **State:** Redux Toolkit + Redux Persist (AsyncStorage)
- **Navigation:** React Navigation (native stack) with a custom animated drawer
- **Backup:** `@react-native-google-signin/google-signin`, Google Drive REST v3, `@react-native-community/netinfo`, `react-native-background-fetch` (sync while the app is closed)
- **UI:** custom components, `react-native-linear-gradient`, Ionicons only (`react-native-vector-icons`)

---

## ▶️ Getting Started

Requirements: Node 22.13+ or 24.3+, JDK 17+, Android Studio with an emulator or a device.

```bash
npm install
npm start            # Metro
npm run android      # build and install the debug app
npm run lint
```

Release builds:

```bash
npm run build:apk    # arm64-v8a + armeabi-v7a
npm run build:aab
npm run clean        # removes build output (it regrows to ~1 GB after builds)
```

### Google Drive setup

Backup uses a Google Cloud OAuth client (no `google-services.json` and no Firebase):

1. In Google Cloud Console, enable the **Google Drive API**.
2. Create an **Android OAuth client** with the app's package name and signing SHA-1.
3. While the consent screen is in _Testing_, add your Google account under test users.

---

## 📁 Project Structure

```bash
📦src
 ┣ 📂assets
 ┃ ┣ 📂logo                  logo.png, logo-mark.png
 ┃ ┗ 📂placeHolder           placeholder.png
 ┣ 📂navigation
 ┃ ┣ 📂layout                Main.layout.jsx (screen + tone provider)
 ┃ ┣ 📂navigator             Drawer.navigator.jsx, Drawer.items.jsx
 ┃ ┣ 📜AppNavigator.jsx
 ┃ ┗ 📜RootNavigator.jsx
 ┣ 📂redux
 ┃ ┣ 📂slices                note.slices.jsx, backup.slices.jsx
 ┃ ┗ 📂store                 store.store.jsx
 ┣ 📂screens
 ┃ ┣ 📂dashboard-screen
 ┃ ┃ ┣ 📂notes-screen        Notes.jsx, NoteEditor.jsx
 ┃ ┃ ┣ 📂archived-screen     Archived.jsx
 ┃ ┃ ┣ 📂deleted-screen      Deleted.jsx
 ┃ ┃ ┗ 📂backup-screen       Backup.jsx (Online / Local tabs)
 ┃ ┗ 📂splash-screen         Splash.jsx
 ┣ 📂styles                  Themes.jsx (palette, tones, typography)
 ┗ 📂utilities
   ┣ 📂backup                backup.service.js, googleDrive.service.js
   ┣ 📂custom-components     button, card, empty-state, header, input-field,
   ┃                         loader, menu-button, modal, note-editor,
   ┃                         pop-over, screen-background, screen-heading,
   ┃                         search-bar, tab-bar, toast
   ┗ 📂custom-hooks          check-session, custom-responsive, note-list, tone
```

---

## 📬 Contact

For questions, suggestions or contributions:

- **Name:** Muhammad Zain-Ul-Abideen
- **Email:** zabideen639@gmail.com
- **GitHub:** https://github.com/zain-the-loser10000
- **LinkedIn:** https://www.linkedin.com/in/muhammad-zain-ul-abideen-270581272/
