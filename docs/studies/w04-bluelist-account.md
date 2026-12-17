# W04 study: Blue List account, security, profile, Google sign-in, Drive

Read-only study of `C:\Users\demersa\Documents\GitHub\blue-list`. Only files actually opened or matched by grep are cited. Line numbers are from the files as read.

## 1. Inventory

| Feature | File | Key names |
|---|---|---|
| Account menu (avatar button, switching, sign out) | `components/work/work-account.js` | `WorkAccount.mount(parent)`, `avatar`, `identity`, `showAccounts`, `signOut(all)`, `reload`, CSS in `CSS` string; DOM ids `wk-acct`, `wk-acct-btn`, `wk-acct-menu`; `data-account` rows |
| Security section (delete data, delete account) | `components/work/security-ui.js` | IIFE; `#securitySettingsSection`, `#securityPanel`, `#securityNotice`; `row(action)`, `erase(path)`, `wipeBrowser()`; actions `data` (`erase`) and `account` (`delete-account`) |
| Security section markup | `settings.html` ~L253-260 | `<details class="tp-settings-section" id="securitySettingsSection" hidden>`, `p#securityNotice.bk-notice`, `div#securityPanel.bk-panel` |
| Profile section markup | `settings.html` ~L567-653 | `details#profileSettingsSection`, `input#profileDisplayName` (maxlength 80), `p#profileStatus.tp-profile-status` (aria-live) |
| Profile settings form (autosave) | `components/profile/profile-settings.js` | `mount(t, ui)`, `readForm()`, `writeForm(profile)`, `renderFeatures(features)`, `persist()`, `setStatus(text, isError)`, `rememberStatus()`; uses `global.TagField`, `global.UserProfile` |
| Profile model | `components/profile/user-profile.js` | `window.UserProfile`; `STORAGE_KEY='userProfile'`, limits `MAX_NAME=80`, `MAX_ROLE=340`, `MAX_NOTES=400`, `MAX_AGENT_NAME=40`, `MAX_AGENT_PERSONALITY=900`; `LOAD_TTL_MS=30000`; `AGENT_COLOR_KEYS` (10 aura colours), `AGENT_COLOR_HEX`; `load(t)`, `save(t, p)`, `normalizeProfile`, `ensureAgentIdentity`, `toLlmContext`, `FEATURE_KEYS`, `FEATURE_LABELS`, `TONE_KEYS`, `TONE_LABELS` |
| Drive view | `components/drive/drive-ui.js` | `DriveUI` mount `mount(root, t)`; `restrict(state)` (overrides `DocsTrello.listDocs`, `getFolderIndex`, `ensureDefaultDoc`...); `button(icon,label,onClick,cls)`; `connect()` to `/app/api/auth/google/import`; `unfold(registry)` |
| Drive styles | `components/drive/drive.css` | `.drive-bar`, `.drive-empty`, `.drive-dialog` (radius 12px, width min(460px, 100vw-32px)), `.drive-list` (height 260px), `.drive-link[aria-invalid='true']` |
| Drive model (pure) | `components/drive/drive-model.js` | `window.DriveModel`; `emptyRegistry`, `normalize`, `folderIdFrom`, `csvTable`, `cleanMarkdown`, `toBody`, `plan`; plan outcomes `create`, `update`, `copy-update`, `same`, `deleted` |
| Drive sync | `components/drive/drive-sync.js` | `DriveSync.available()`, `sync({force})` |
| Onboarding avatar step | `components/onboarding/avatar-step.js` | not read in depth (file exists, listed by grep) |
| Server: Google auth | `workers/trello-sheet-sync/src/work/auth.js` | `SESSION_COOKIE='work_session'`, `WORK_APP`, `OPEN_APP` (`/app`), `DRIVE_SCOPE` (`drive.file`), `SESSION_DAYS=60`; `allowedEmails`, `isConfigured`, `redirectUri`, `startGoogleSignIn(env, url, app, connect)`, `sessionFromIdToken`, `finishGoogleSignIn`, `finishGoogleConnect`, `readSession`, `sessionCookie` |
| Server: Google API helpers | `workers/trello-sheet-sync/src/work/google.js` | `revokeToken(refreshToken)`, `accessToken`, `backupDocument`, `parseBackup`, `readFileText`; comment: only `drive.file` is requested |
| Server: session kill after account delete | `workers/trello-sheet-sync/src/work/ended.js` | `erasedMarks(env,user)` (60 s cache, `TTL_MS`), `liveSession(request, env, app)`: refuses cookies with `iat <= deletedAt` |
| Server: routes | `workers/trello-sheet-sync/src/work/app.js` | `POST /erase`, `POST /delete-account` (L186), `erase()` (L220-230, checks `body.confirm === 'supprimer'` at L224), logout with `all`, `switch`, `accounts`, `google/add`, `google/disconnect` |
| Server: store | `workers/trello-sheet-sync/src/work/store.js` | erased marks (not read in full) |

Note: the `security-ui.js`, `work-account.js` and `profile-settings.js` files are browser-only IIFEs with no `export`. Grep for `export` finds nothing in them.

## 2. How the best ones work

**Two-step destructive confirm (`security-ui.js` `row()`)**
- A button reveals a `<form>` with a warning paragraph, a text input and a disabled submit.
- Submit enables only when the typed word matches (`toLowerCase().trim()`), and focus moves to the input.
- Cancel resets the input and returns focus to the trigger.
- Good: no modal, the warning and the danger action sit inline, and each action is one self-contained row.

**Account menu with switching (`work-account.js` `mount`, `setOpen`, `showAccounts`)**
- Avatar button shows the photo or initial. The popover is `position:fixed` from `getBoundingClientRect`, so table headers and tab strips cannot cover it.
- Accounts are re-fetched from `/app/api/auth/accounts` each time the menu opens, so another tab's changes show up.
- Closes on outside click, Escape, and `aria-expanded` is kept in sync.
- Other accounts are listed as rows and "sign out of all" is shown only when more than one account exists.

**Session revocation without a session list (`ended.js`)**
- Sessions are signed cookies with no server-side list. Deleting an account stores `deletedAt`, and any cookie whose `iat` is at or before it is refused.
- The check is cached 60 s per isolate. The comment states the trade-off: another isolate can lag by up to a minute.

**Drive scope and conflict handling**
- Only `drive.file` is requested (`google.js` L9, `auth.js` L13). The app can only see files it created or opened.
- `drive-model.js` `plan()` returns `copy-update` when a file was edited both here and in Drive: the local copy is kept first, so nothing is silently overwritten.
- `startGoogleSignIn` uses `prompt=consent` plus `access_type=offline` only for connect. It omits `include_granted_scopes` to avoid Google's unverified-app warning (`auth.js` L60-61). Sign-in alone uses `prompt=select_account` with `openid email profile`.
- A connect is pinned to the signed-in `sub`, so a refresh token cannot land on another account (`auth.js` L38).
- Declined Drive permission is detected from the granted scope string and handled as `declined()` (`app.js` L129-130).

**Google sign-out revokes tokens**
- `app.js` L208 and L228 revoke refresh tokens when no other connection needs them. Erase revokes every Google token for the account (`new Set(tokens.google)`).

## 3. Flaws and what to avoid

1. **English users cannot confirm deletion (verified).** `security-ui.js` L15-17 sets the EN word to `delete` and the input placeholder to `Type "delete"`. But L57 always sends `confirm: 'supprimer'`, and `app.js` L224 rejects anything else with `not_confirmed`. The error shows "Nothing was deleted", so an English user is stuck. Fix: send the locale word, or send a fixed token and compare that.
2. **Hard-coded French in the UI.** `profile-settings.js` L107 and L110 (`'Profil enregistré.'`, `'Enregistrement impossible.'`). `drive-ui.js` L83 and L96-109 (`'Importer un dossier'`, `'Connecter Google Drive'`, `'Déconnecter'`...). `work-account.js` L15-17 has French only, with no EN branch. Rule 10 of AGENTS.md says UI text belongs in the i18n files.
3. **Sign-out-all is hidden with two overlapping mechanisms.** `work-account.js` L148-149 sets both `hidden` and `style.display`, and `showAccounts` then toggles both. Harmless, but redundant.
4. **Session revocation is eventually consistent.** Up to 60 s after account deletion another isolate can still accept the cookie (`ended.js` L8).
5. **No list of sessions or devices.** The account menu offers only "sign out" and "sign out of all accounts". The security section has no session list, no "last used" date and no per-device revoke. The owner asked for "account info, sessions", so this is a gap.
6. **Profile save reloads before every write.** `profile-settings.js` L103 re-reads the profile before each save, to avoid clobbering other sections. This is correct but costs a round trip on every autosave keystroke path; check debounce (`saveTimer` is declared, timing not read).
7. **Dialog-like state in `drive-ui.js` is global.** `restrict()` monkey-patches `DocsTrello.listDocs` and related functions on the global object. Anything else that loads `DocsTrello` after it gets the patched version. Fragile for a shared component.
8. **Google account pickers.** Sign-in uses `prompt=select_account` only, so a user already signed in to Google gets no way to pick "use another account" without the account-switch flow. Acceptable, but it is the fallback for the "First class Google Sign in" item.

## 4. Design tokens seen

Colours (hard-coded in `work-account.js` CSS string):
- Avatar `#0b4fb3`, hover `#0a3f8f`, white text.
- Menu text `#172b4d`, background `#fff`, hover `#f1f2f4`, group border `#dfe1e6`.
- Menu shadow `0 8px 24px rgba(9,30,66,.3)`.
- Dark mode via `html[data-color-mode="dark"]`: background `#22272b`, text `#dfe6ee`, border `#38414a`, hover `#2c333a`.
- Button border `1px solid rgba(128,128,128,.4)`.

Colours and tokens (CSS variables, `drive.css`, `work-account.js`):
- `--tp-text-muted`, `--tp-text`, `--tp-surface`, `--tp-surface-hover`, `--tp-border`, `--tp-danger` (fallback `#c9372c`), `--tp-font` (fallback Lexend, system-ui), `--vt-btn` (32px default).

Radii: menu and dialog `12px`, avatar `50%`.
Sizes: menu width `300px`, dialog `min(460px, 100vw - 32px)`, drive list `260px`, avatar `32px`, padding `10px 16px`, icon width `32px`, icon size `18px`.
Z-index: floating account `2147481000`, menu `2147482000`.
Font: Lexend (`assets/fonts/OFL-Lexend.txt`).
Classes: `bk-btn`, `bk-btn--danger`, `bk-input`, `bk-warn`, `bk-notice`, `bk-danger`, `bk-confirm`, `bk-actions`, `bk-panel`; `tp-btn--primary|secondary|ghost`, `tp-input`, `tp-statut-toggle`, `tp-settings-section`, `tp-profile-status.is-error`; icons via Tabler (`ti ti-*`).

## 5. Port to React notes

- **`<DangerZone>` / `<ConfirmDeleteRow>`**: props `label`, `icon`, `warning`, `confirmWord` (locale), `onConfirm(): Promise<void>`. State: `open`, `typed`, `busy`, `error`. Derived: `canSubmit = typed.trim().toLowerCase() === confirmWord`. Use TanStack Query `useMutation` for `onConfirm`. Note the server must accept the same token (flaw 1).
- **`<AccountMenu>`**: props `user {name,email,picture}`, `onSwitch(email)`, `onSignOut(all)`, `onAddAccount()`. State: `open`. Fetch accounts with TanStack Query `enabled: open` and `staleTime: 0`. Use a portal and `position: fixed` from the trigger rect. Escape and outside click close it.
- **`<Avatar>`**: props `user`, `size`. Image with `referrerPolicy="no-referrer"`, fallback to first letter.
- **`<ProfileForm>`**: props `profile`, `onSave(patch)`. State: local draft plus `status {text,isError}`. Autosave via a debounced Zustand action. Always reload the profile before saving, or use a version field to detect conflicts.
- **`<FeatureToggles>`**: props `features`, `labels`, `onChange`.
- **`<DriveImport>`**: props `connection`, `registry`, `onConnect()`, `onImportFolder()`, `onSync()`, `onDisconnect()`. Status comes from a Zustand slice; the sync plan from `DriveModel.plan` is ported as a pure function with tests.
- **Server contract for Hono**: `POST /api/erase` and `POST /api/delete-account` with body `{ confirm }`; `GET /api/auth/accounts`; `POST /api/auth/switch`; `POST /api/auth/logout {all?}`; `GET /api/auth/google/add`. Zod schema for the body: `z.object({ confirm: z.literal(...) })`.

## 6. Variants worth offering

1. **Inline confirm row (current)**: a warning with a typed word, all in place. Least surprise, matches the existing settings layout.
2. **Modal confirm**: a dialog with the same typed-word check. Clearer for irreversible deletion, but adds focus-trap work.
3. **Account card with a switcher list**: the avatar menu becomes a full card with account rows and per-account sign-out, instead of the small dropdown.
4. **Session list table**: sessions with device, last seen and a "sign out this device" button. Requires a server-side session index, which the app does not have today (flaw 5). Table rules from AGENTS.md apply (sortable headers with icons).
5. **Drive status as a banner**: a single line with the folder count, last sync time and a Sync button, instead of the toolbar row in `drive-ui.js`.
