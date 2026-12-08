WHIRLPOOL+ MOBILE — PUBLIC BETA 4.5 (v1.0.2-beta.6)
Unofficial mobile-only userscript. No affiliation with Whirlpool or other WP+ projects.

WHAT'S NEW IN BETA 4.5
- Improved post headers: right-aligned Aura controls and moderator labels, independently wrapping Quoted You badges, and more compact spacing.
- Integrated Thread Views 1.1 on regular forum listings, using existing page data without additional requests.
- Added 48 px and 52 px illustrated-avatar sizes. New users default to 52 px; existing avatar size choices are retained.
- Disable Whirlpool CSP is on by default, including legacy defaults and backups without a saved CSP preference. Existing explicit CSP choices are retained. Disabling CSP reduces website security; the option remains available under Media settings.
- Existing preferences, public installation URL and update checker are retained. No extra archive-search requests or Inbox HERO feature are introduced.
- Personal build tested in Soul Browser; public integration requires browser testing.

WHAT'S NEW IN BETA 4.2
- Added experimental Archive Search between Watch and Reply. Searches the latest public archive section only (up to approximately 40 standard pages / 800 posts), not the entire thread. The newest section can be much smaller.
- Supports keywords, exact phrases, optional author filtering, quoted text, optional inclusion of blocked users, highlighted results, timestamps, newest/oldest sorting and post links.
- Results are processed locally; repeated searches and result sorting reuse the in-memory cache.
- Centred search window with fixed header and Close button, scrollable results and swipe-to-close.
- Improved toolbar handling when the extra Back button is present; unfamiliar actions retain the safe fallback layout.
- Existing settings, identity, saved posts, and public installation/update URLs retained.

ARCHIVE SEARCH RESTRICTIONS
- One manually initiated archive request attempt per page load; at least 60 seconds between attempts within the same browser tab.
- Only the latest same-origin public archive section is requested; no automated requests for normal thread pages, redirects, login credentials, background downloads or automatic retries.
- 3 MB response limit, 12-second timeout, maximum 800 post elements examined. Stop or close cancels an active request.
- Cache is local to the page and discarded on unload; older archive sections are not searched.
- Experimental trial; may be removed at Whirlpool's request. This is an unofficial project.

Tested in the personal build on Soul Browser. Compatibility with other userscript managers, including Safari/wBlock, still needs verification.

WHAT'S NEW IN BETA 4.1
- Removed thread search following moderator feedback.
- Improved update checking with fallback and manual links.
- Existing settings retained.

WHAT'S NEW IN BETA 4
- Redesigned thread toolbar, pagination, post footer and Recent Activity layout.
- Modern profiles with collapsible details and matching online/offline badges; last-seen information is retained where available.
- Combined reply counts, day-range bubbles, aligned categories, thread starter badges and left-hand pins.
- Reorganised settings with individual layout and footer controls; footer preferences are now included in backups.
- Improved first-run setup with automatic user ID detection where available. Existing public beta users retain their identity and saved settings in the same browser profile.
- Whole-thread search was introduced in Beta 4 and removed in Beta 4.1.
- New-user defaults: Roboto 15 px, 5 px light-blue own-post and magenta favourite borders, and profanity display off. Existing saved preferences are preserved.
- External-media compatibility (Disable Whirlpool CSP) is enabled by default for new users; this reduces site security and can be switched off in WP+ Media settings. Existing CSP preferences are retained.
- Private reply-sound experiment and temporary diagnostic messages removed.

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

FIRST RUN: Enter your public display name. WP+ attempts to find your user ID from profile links; use your profile or manually enter your numeric ID if necessary. Existing users with saved identity skip setup. No password is required. Save and reload. To edit later, WP+ > My posts > Change profile details.

TEST CHECKLIST: Check your own post border, Quoted You label, Recent Activity opens your own profile, block/favourite lists start empty, theme saves on refresh, Group selector filters, and User Replies column appears in portrait. On a multi-page thread, check the top page count, slider, arrows, native footer and swipe gestures. Check that Watched Threads opens from the dashboard when signed in. Test both orientations. Check draft/save/pin features with non-sensitive test data. If anything fails, disable this beta, re-enable your previous scripts and refresh. Public beta uses separate browser storage keys from other editions. Keep site data to retain your settings. CSP is a site-wide cookie: new users have Disable Whirlpool CSP enabled for external media, which reduces website security; switch it off under Media if desired. Existing saved CSP preferences are retained. No account settings are imported automatically. Imported backups may contain personal information; never distribute a personal backup.

PRIVACY: No hardcoded personal accounts or default user lists. Profile details and settings are stored in browser site storage, not a private vault; other scripts on the same origin may be able to access them. No added telemetry or central server. Optional update checks contact the public GitHub Releases API without sending your Whirlpool profile or settings. Existing external media features may contact external hosts if used. Sharing a script cannot guarantee anonymous distribution. Only distribute the clean files, not your backup or screenshots with personal details.

VALIDATION: Beta 4 passes JavaScript syntax validation. Test installation, backup/restore, update checking and signed-in use on your mobile browser. This is a public beta.
