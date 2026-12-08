# Whirlpool+ Mobile

**Public Beta 4.5 — v1.0.2-beta.6**

An unofficial mobile enhancement suite for Whirlpool Forums, designed to deliver a cleaner, more modern and customisable browsing experience while preserving Whirlpool's core functionality.

## 🚀 One-click installation

**[Install Whirlpool+ Mobile](https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/main/Whirlpool-Mobile-Public-Beta.user.js)**

Open the link in Soul Browser and press **Install**, then refresh Whirlpool. No manual downloading or copying code is required.

Use the **Install update** button in WP+ → Software updates when a newer release is available, or use this same installation URL for future updates. In Soul Browser, reinstalling from the same URL replaces the previous URL-installed copy automatically. Your saved settings are retained in the same browser profile, provided site data is preserved.

If switching from a manually installed version, disable the old userscript before installing from the link. Once the new installation is working, you can remove the old script. Back up your WP+ settings first if desired.

Other compatible mobile userscript managers, such as Tampermonkey, may also support this installation link. Soul Browser is currently the tested browser. Manual TXT and JS downloads remain available on the [releases page](https://github.com/Reecethegeese/Whirlpool-Mobile/releases/latest).

## Screenshots

A preview of the mobile interface. Tap a screenshot to view it full size. Appearance depends on your selected theme and settings.

<p align="center">
  <a href="9831.jpg"><img src="9831.jpg" alt="Whirlpool+ Mobile screenshot 1" width="46%"></a>
  <a href="9834.jpg"><img src="9834.jpg" alt="Whirlpool+ Mobile screenshot 2" width="46%"></a>
  <br>
  <a href="9837.jpg"><img src="9837.jpg" alt="Whirlpool+ Mobile screenshot 3" width="46%"></a>
  <a href="9839.jpg"><img src="9839.jpg" alt="Whirlpool+ Mobile screenshot 4" width="46%"></a>
</p>

## Public Beta 4.5 — v1.0.2-beta.6

- Improved post headers: right-aligned Aura controls and moderator labels, independently wrapping Quoted You badges, and more compact spacing.
- Integrated Thread Views 1.1 on regular forum listings, using existing page data without additional requests.
- Added 48 px and 52 px illustrated-avatar sizes. New users default to 52 px; existing avatar size choices are retained.
- Disable Whirlpool CSP is on by default, including legacy defaults and backups without a saved CSP preference. Existing explicit CSP choices are retained. Disabling CSP reduces website security; the option remains available under Media settings.
- Existing preferences, public installation URL and update checker are retained. No extra archive-search requests or Inbox HERO feature are introduced.
- Personal build tested in Soul Browser; public integration requires browser testing.

## Public Beta 4.4 — v1.0.2-beta.5

- Adds four embedded illustrated penalty-box status badges with stable user-ID assignments. All artwork renders locally and generates no additional network requests. The status retains its original accessible label.
- Existing avatar choices, settings and installation/update URLs are unchanged. Disable the separate Penalty Box and Illustrated Avatars experimental add-ons when using the integrated build.
- Standalone penalty-box layout tested in Soul Browser; integrated build still requires browser testing.

## Public Beta 4.3 — v1.0.2-beta.4

- Adds 201 embedded illustrated avatars, including 184 equally weighted automatic choices based on forum user ID.
- Circular 40px avatars by default; tap an avatar to choose another image or reset its assignment. Personal selections are local, not shared with other users.
- Avatar picker opens with All avatars selected, with optional category filtering and no visible image names.
- WP+ → Appearance → Illustrated avatar settings allows changing size or returning to initials. Existing preferences are retained and avatar preferences are included in settings backups.
- No extra network requests for avatar artwork, no external hosting or registration. The installation is larger because artwork is included.
- Disable the separate Illustrated Avatars Dev preview if previously installed; its saved choices carry over. The existing public installation URL and update notification method are unchanged.
- Integrated build requires browser compatibility testing; standalone avatar preview tested in Soul Browser.

## Public Beta 4.2 — v1.0.2-beta.3

- Added experimental **Archive Search** between Watch and Reply. Searches the latest public archive section only (up to approximately 40 standard pages / 800 posts), not the entire thread. The newest section can be much smaller.
- Supports keywords, exact phrases, optional author filtering, quoted text, optional inclusion of blocked users, highlighted results, timestamps, newest/oldest sorting and post links.
- Results are processed locally; repeated searches and result sorting reuse the in-memory cache.
- Centred search window with fixed header and Close button, scrollable results and swipe-to-close.
- Improved toolbar handling when the extra Back button is present; unfamiliar actions retain the safe fallback layout.
- Existing settings, identity, saved posts, and public installation/update URLs retained.

### Archive search restrictions
- One manually initiated archive request attempt per page load; at least 60 seconds between attempts within the same browser tab.
- Only the latest same-origin public archive section is requested; no automated requests for normal thread pages, redirects, login credentials, background downloads or automatic retries.
- 3 MB response limit, 12-second timeout, maximum 800 post elements examined. Stop or close cancels an active request.
- Cache is local to the page and discarded on unload; older archive sections are not searched.
- Experimental trial; may be removed at Whirlpool's request. This is an unofficial project.

Tested in the personal build on Soul Browser. Compatibility with other userscript managers, including Safari/wBlock, still needs verification.

## Public Beta 4.1 — v1.0.2-beta.2

- Removed WP+ thread search and its automated page requests following moderator feedback. The existing Watch, Reply, Pin, Saved and pagination controls remain.
- Improved update checking: removed the custom API request header, added a fallback using public installation metadata, and provided manual release/install links if both automatic checks fail.
- Existing identity and saved settings are unchanged. Archive-based search is not included in this release.

Automatic checking on Safari/wBlock still needs user verification.

## What’s new in Public Beta 4

- Redesigned thread toolbar, pagination, post footer and Recent Activity layout.
- Modern profiles with collapsible details and matching online/offline badges; last-seen information is retained where available.
- Combined reply counts, day-range bubbles, aligned categories, thread starter badges and left-hand pins.
- Reorganised settings with individual layout and footer controls; footer preferences are now included in backups.
- Improved first-run setup with automatic user ID detection where available. Existing public beta users retain their identity and saved settings in the same browser profile.
- Whole-thread search was introduced in Beta 4 and removed in Beta 4.1.
- New-user defaults: Roboto 15 px, 5 px light-blue own-post and magenta favourite borders, and profanity display off. Existing saved preferences are preserved.
- External-media compatibility (Disable Whirlpool CSP) is enabled by default for new users; this reduces site security and can be switched off in WP+ Media settings. Existing CSP preferences are retained.
- Private reply-sound experiment and temporary diagnostic messages removed.

## What’s new in Public Beta 3.1

- New **Install update** button in the WP+ Software updates section when a newer release is detected.
- Reuses the permanent installation URL for seamless replacement in Soul Browser. Previously manually installed copies need to be disabled once when switching.
- Standard update and download metadata for compatible userscript managers (not yet tested outside Soul Browser).
- Existing settings, features and defaults are unchanged.

## What’s new in Public Beta 3

- Integrated software update checker with a red WP+ notification dot, manual checking, an automatic-check setting and a link to the newer GitHub release.
- Updated default own-post and favourite border colours and thicknesses; existing saved preferences are retained.
- Inactive Favourite buttons now use slate grey.
- Further appearance and pagination refinements.
- Removed the residual yellow strip when selecting text for the floating quote button.
- Backup & Restore now offers JSON and TXT export, clipboard copy, file import and pasted-text restore in one dropdown.
- Original bottom navigation behaviour is unchanged.

## What’s new in Public Beta 2

- The top page controls use both native Whirlpool navigation bars to show the correct total and enable the next arrow, last arrow and page slider. The native footer remains available, and swipe gestures still work.
- The personal dashboard now has a full-width Watched Threads button that opens Whirlpool’s [Watched Threads page](https://forums.whirlpool.net.au/forum/?action=watched). Whirlpool sign-in is required.

## Features

### Appearance
- 13 selectable themes, including OLED Black
- Modern rounded post cards
- Custom fonts, text sizes and spacing
- Compact user headers
- User initials and avatars
- Modern emoji display
- Reduced visual clutter

### Navigation
- Personal home dashboard
- Pinned discussions
- Compact bottom navigation bar
- Modern pagination with page selection slider
- Swipe left and right between pages
- Improved group selection menu
- User reply counts in portrait mode
- Reading position recovery

### Personalisation
- Highlight your own posts
- Highlight when someone quotes you
- Customisable favourite user borders
- Block and unblock users
- Temporarily reveal blocked posts
- Hide quotes from blocked users
- Modern Aura voting controls

### Productivity
- Limited experimental archive search with local filtering and sorting
- Automatic reply draft saving
- Multi-quote selection
- Floating quote button
- Saved posts library
- Quick post sharing
- Settings backup and restore

### Media
- Inline YouTube videos
- Inline image previews
- Imgur image and album support
- Optional profanity display restoration

## Installation

### Android — Soul Browser (manual alternative)

1. Download or copy the contents of [Whirlpool-Mobile-Public-Beta.txt](Whirlpool-Mobile-Public-Beta.txt).
2. Open Soul Browser.
3. Navigate to the Userscripts settings.
4. Create a new userscript.
5. Paste the complete script and save it.
6. Enable the userscript.
7. Open Whirlpool Forums.
8. Enter your public Whirlpool display name when prompted. WP+ attempts to detect your numeric user ID; use your own profile or enter the ID manually if necessary. No password is required. Existing users with saved identity skip this setup.

If you’re upgrading manually, replace the existing script in the same browser profile. For URL-based installations, use the one-click link above again. Your settings, themes, saved posts and pinned discussions are kept in browser storage. Use only one copy of the script and disable any other Whirlpool+ scripts.

Published releases and earlier downloads are available on the [GitHub releases page](https://github.com/Reecethegeese/Whirlpool-Mobile/releases).

### Other Browsers

Use the [one-click installation link](https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/main/Whirlpool-Mobile-Public-Beta.user.js) with a compatible mobile userscript manager, or install the [.user.js file](Whirlpool-Mobile-Public-Beta.user.js) manually.

Compatibility outside Soul Browser has not been fully tested.

## Privacy and Security

- No passwords required.
- No built-in analytics or tracking. The optional update checker contacts the public GitHub Releases API; it does not send your Whirlpool profile or settings.
- No external libraries required.
- Preferences, profile details and drafts are stored in your browser.
- External media loading is optional and contacts external media providers.
- New installations enable Disable Whirlpool CSP for external media by default. This changes a site-wide cookie and reduces website security; turn it off under Media to retain Whirlpool’s CSP. Existing saved choices are preserved.
- Automated normal-page thread search was removed in Beta 4.1. Beta 4.2 adds a limited, manually initiated public archive search; repeat searches use local memory. See the archive search restrictions above.

## Feedback

This is an early public beta.

Bug reports, suggestions and feature requests are welcome through GitHub Issues.

## Disclaimer

Whirlpool+ Mobile is an independent community project and is not affiliated with, endorsed by or officially supported by Whirlpool Forums.

## License

Released under the MIT License.

---

Built for a better mobile Whirlpool experience.
