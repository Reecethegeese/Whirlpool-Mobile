WHIRLPOOL+ MOBILE — PUBLIC BETA 3.1 (v1.0.1-beta.1)
Unofficial mobile-only userscript. No affiliation with Whirlpool or other WP+ projects.

WHAT'S NEW IN BETA 3.1
- New Install update button in the WP+ Software updates section when a newer release is detected.
- Reuses the permanent installation URL for seamless replacement in Soul Browser. Previously manually installed copies need to be disabled once when switching.
- Standard update and download metadata for compatible userscript managers (not yet tested outside Soul Browser).
- Existing settings, features and defaults are unchanged.

ONE-CLICK INSTALLATION: Open https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/main/Whirlpool-Mobile-Public-Beta.user.js in Soul Browser and press Install. Refresh Whirlpool. Future updates can be installed through WP+ or the same URL. Disable any manually installed copy when switching to this method. Preserve site data to retain settings.

WHAT'S NEW IN BETA 3
- Integrated software update checker with a red WP+ notification dot, manual checking, an automatic-check setting and a link to the newer GitHub release.
- Updated default own-post and favourite border colours and thicknesses; existing saved preferences are retained.
- Inactive Favourite buttons now use slate grey.
- Further appearance and pagination refinements.
- Removed the residual yellow strip when selecting text for the floating quote button.
- Backup & Restore now offers JSON and TXT export, clipboard copy, file import and pasted-text restore in one dropdown.
- Original bottom navigation behaviour is unchanged.

WHAT'S NEW IN BETA 2
- The top arrows and page slider use both native navigation bars to show the correct total. The native footer and swipe navigation remain available.
- The dashboard has a full-width Watched Threads button with an eye icon. It opens https://forums.whirlpool.net.au/forum/?action=watched and requires Whirlpool sign-in.

SOUL BROWSER: Extract the TXT file, copy all text into a new userscript. Do not install both file versions. Disable any previous WP+ scripts and separate add-ons while testing, then refresh Whirlpool.
OTHER MOBILE BROWSERS: Import the .user.js file into a compatible userscript manager. Only mobile/touch browsers are targeted; compatibility is not yet established outside the tested personal edition in Soul Browser.

UPGRADING FROM AN EARLIER BETA: Replace the existing userscript in the same browser profile to keep settings, themes, saved posts and pinned discussions. Published releases are available at https://github.com/Reecethegeese/Whirlpool-Mobile/releases.

FIRST RUN: Enter your own username and numeric ID from your Whirlpool profile URL (/user/12345). No password is required. Save and reload. To edit later, WP+ > My posts > Change profile details.

TEST CHECKLIST: Check your own post border, Quoted You label, Recent Activity opens your own profile, block/favourite lists start empty, theme saves on refresh, Group selector filters, and User Replies column appears in portrait. On a multi-page thread, check the top page count, slider, arrows, native footer and swipe gestures. Check that Watched Threads opens from the dashboard when signed in. Test both orientations. Check draft/save/pin features with non-sensitive test data. If anything fails, disable this beta, re-enable your previous scripts and refresh. Public beta uses separate browser storage keys from other editions. Keep site data to retain your settings. CSP is a site-wide cookie: leave Disable Whirlpool CSP off while testing. No account settings are imported automatically. Imported backups may contain personal information; never distribute a personal backup.

PRIVACY: No hardcoded personal accounts or default user lists. Profile details and settings are stored in browser site storage, not a private vault; other scripts on the same origin may be able to access them. No added telemetry or central server. Optional update checks contact the public GitHub Releases API without sending your Whirlpool profile or settings. Existing external media features may contact external hosts if used. Sharing a script cannot guarantee anonymous distribution. Only distribute the clean files, not your backup or screenshots with personal details.

VALIDATION: Beta 3.1 passes JavaScript syntax validation. Test installation, backup/restore, update checking and signed-in use on your mobile browser. This is a public beta.
