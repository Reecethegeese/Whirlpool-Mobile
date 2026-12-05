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
