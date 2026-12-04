# Whirlpool+ Mobile — Public Beta 4

Version `v1.0.2-beta.1`

- Redesigned thread toolbar, pagination, post footer and Recent Activity layout.
- Modern profiles with collapsible details and matching online/offline badges; last-seen information is retained where available.
- Combined reply counts, day-range bubbles, aligned categories, thread starter badges and left-hand pins.
- Reorganised settings with individual layout and footer controls; footer preferences are now included in backups.
- Improved first-run setup with automatic user ID detection where available. Existing public beta users retain their identity and saved settings in the same browser profile.
- Whole-thread search: searches only the open thread, one request at a time, with a 1.2-second delay; confirmation above 50 pages, temporary in-memory cache, no background indexing, and a Stop button.
- New-user defaults: Roboto 15 px, 5 px light-blue own-post and magenta favourite borders, and profanity display off. Existing saved preferences are preserved.
- External-media compatibility (Disable Whirlpool CSP) is enabled by default for new users; this reduces site security and can be switched off in WP+ Media settings. Existing CSP preferences are retained.
- Private reply-sound experiment and temporary diagnostic messages removed.

## Updating

Use the existing permanent [installation URL](https://raw.githubusercontent.com/Reecethegeese/Whirlpool-Mobile/main/Whirlpool-Mobile-Public-Beta.user.js), or WP+ → Software updates after this release is published. Keep your browser site data and enable only one WP+ script. Backup and Restore restores preferences after WP+ is installed, not the script itself.

Unofficial community beta. Soul Browser is the tested browser; other mobile userscript managers may behave differently.
