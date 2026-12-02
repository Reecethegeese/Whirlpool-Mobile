WHIRLPOOL+ MOBILE — PUBLIC BETA 2 (v1.0.0-beta.2)
Unofficial mobile-only userscript. No affiliation with Whirlpool or other WP+ projects.

WHAT'S NEW IN BETA 2
- The top arrows and page slider use both native navigation bars to show the correct total. The native footer and swipe navigation remain available.
- The dashboard has a full-width Watched Threads button with an eye icon. It opens https://forums.whirlpool.net.au/forum/?action=watched and requires Whirlpool sign-in.

SOUL BROWSER: Extract the TXT file, copy all text into a new userscript. Do not install both file versions. Disable any previous WP+ scripts and separate add-ons while testing, then refresh Whirlpool.
OTHER MOBILE BROWSERS: Import the .user.js file into a compatible userscript manager. Only mobile/touch browsers are targeted; compatibility is not yet established outside the tested personal edition in Soul Browser.

UPGRADING FROM BETA 1: Replace the existing userscript in the same browser profile to keep settings, themes, saved posts and pinned discussions. The Beta 1 release and downloads are available at https://github.com/Reecethegeese/Whirlpool-Mobile/releases/tag/v1.0.0-beta.1.

FIRST RUN: Enter your own username and numeric ID from your Whirlpool profile URL (/user/12345). No password is required. Save and reload. To edit later, WP+ > My posts > Change profile details.

TEST CHECKLIST: Check your own post border, Quoted You label, Recent Activity opens your own profile, block/favourite lists start empty, theme saves on refresh, Group selector filters, and User Replies column appears in portrait. On a multi-page thread, check the top page count, slider, arrows, native footer and swipe gestures. Check that Watched Threads opens from the dashboard when signed in. Test both orientations. Check draft/save/pin features with non-sensitive test data. If anything fails, disable this beta, re-enable your previous scripts and refresh. Public beta uses separate browser storage keys from other editions. Keep site data to retain your settings. CSP is a site-wide cookie: leave Disable Whirlpool CSP off while testing. No account settings are imported automatically. Imported backups may contain personal information; never distribute a personal backup.

PRIVACY: No hardcoded personal accounts or default user lists. Profile details and settings are stored in browser site storage, not a private vault; other scripts on the same origin may be able to access them. No added telemetry or central server. Existing external media features may contact external hosts if used. Sharing a script cannot guarantee anonymous distribution. Only distribute the clean files, not your backup or screenshots with personal details.

VALIDATION: JavaScript syntax and mobile Chromium fixture checks cover setup, pagination, swipe, the dashboard shortcut and Beta 1 data retention. Test installation and signed-in use on your mobile browser. This is a public beta.
