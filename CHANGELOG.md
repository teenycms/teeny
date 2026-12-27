# Changelog

All notable changes to Teeny CMS are listed here, newest first.
Each release says **which files to upload** when updating an existing site.
Never overwrite your `data/` and `uploads/` folders (or your own `config.php`).


---

## 1.6.8 · 2026-12-27

### Fixed
- **Account edits hold a lock while they save.** Adding, editing or removing a team member, and changing your own name, email or password, now save your account file under the same short lock that sign-in uses. A member signing in at the moment you edit them can no longer undo your change, and your edit can't drop their sign-in record.
- **Reset links and rescue codes are used up in one step.** A password-reset link and a one-time rescue code are now checked and claimed inside a single lock, so two requests arriving together with the same link or code can't both go through. Only the first one does.
- **Cached pages are written whole.** The page cache writes to a temporary file and swaps it into place, so a visitor reading a page while it is being cached always gets the finished page, never a half-written one.
- **Restoring a backup can no longer half-wipe your site.** Bringing a site back from a saved copy now keeps your current pages until the whole restore has gone through. If it stops part way (a very large copy, a dropped connection, a corrupt file), your site is left exactly as it was instead of partly replaced.

### Files to upload
```
core/bootstrap.php
core/Store.php
core/Reset.php
admin/index.php
```
---

## 1.6.7 · 2026-12-25

### Added
- **One-click email setup.** Preferences → Email has a new **Quick setup** list of common providers (Gmail, Microsoft 365, Zoho, Brevo, SendGrid and more). Pick yours and the server, port and security fill themselves in, so all you add is your address and password.
- **Site health check.** A new **Health** page, in the Site tools menu, checks that your server can run Teeny well: PHP version, the extensions it needs, writable folders, HTTPS, email and update checks. It only reports, so nothing on your site changes.

### Fixed
- **Safer saving when two requests arrive at once.** Sign-in, two-factor codes and password resets now hold a short lock while they save your account details, so two requests landing at the same moment can't overwrite each other. A one-time two-factor recovery code can no longer be accepted twice.

### Files to upload
```
core/bootstrap.php
core/Store.php
core/Auth.php
core/Reset.php
admin/index.php
admin/views/settings.php
admin/views/health.php
admin/views/_layout.php
admin/assets/admin.js
admin/assets/admin.css
```
---

## 1.6.6 · 2026-12-12

### Changed
- **Edit page button moved to the bottom-left.** The on-site **Edit page** button sat in the bottom-right corner, on top of the light/dark switch. It now sits in the bottom-left, clear of the switch. Visitors still never see it.

### Files to upload
```
core/bootstrap.php
core/Renderer.php
```
---

## 1.6.5 · 2026-12-07

### Added
- **Smaller, faster images.** JPG and PNG uploads are now converted to WebP automatically when your server supports it, so pages load quicker. GIFs keep their animation, and images you already have are untouched.
- **File downloads.** The Library now takes files as well as images, such as PDF, ZIP, DOC, XLS and TXT. Each file has a **Copy link** button, so you can link to it from a button, a link list or any text.
- **Image focus point.** In the Library, click an image, press the focus button, then click the spot that matters most. When that image is cropped (a hero banner, a cover, a square), that spot stays in view.
- **Show News in navigation.** On the Plugins page, the News add-on has a new **Show News in the site navigation** switch, so you can keep a blog without a News link in your menu. Your blog still works at /news.
- **Edit the page you are on.** When you are signed in and viewing your own site, a small **Edit page** button appears in the corner, taking you straight to that page in the editor. Visitors never see it.
- **Safer password changes.** Entering your current password in **Profile & security** is now rate-limited, so it can't be guessed by trial and error from an open session.

### Files to upload
```
index.php
core/bootstrap.php
core/Auth.php
core/Media.php
core/Menu.php
core/Renderer.php
admin/api.php
admin/index.php
admin/assets/admin.css
admin/assets/admin.js
admin/views/media.php
admin/views/plugins.php
```
---

## 1.6.4 · 2026-12-01

### Added
- **Bin for deleted pages.** Deleting a page now sends it to the Bin, where it waits for 30 days before clearing on its own. Restore it from **Vault → Bin** (or the **Bin** button on the Pages page) and it comes back with its version history. News posts go to the Bin too.
- **See what changed between versions.** **Version history** now shows, for each saved version, how it differs from your page now, for example "Title changed · 2 sections edited". Restoring still keeps your current version in the history.
- **Search and sharing for each page.** A page's **Page** tab has a new **Search engines and sharing** box: a search description and a share image, with a live preview of how the page looks in Google and when it is shared on WhatsApp or Facebook. For previews and share images to work, set your website address in **Preferences**.
- **Welcome checklist.** New sites get a short "Finish setting up your site" card on the Studio home, with five steps that tick themselves off as you do them. Hide it any time.
- **Quick jump.** Press **Ctrl + K** (**Cmd + K** on Mac) anywhere in the Studio to jump to any page, post or section. Arrow keys and Enter to pick, Esc to close.

### Files to upload
```
core/bootstrap.php
core/Pages.php
core/Renderer.php
admin/index.php
admin/assets/admin.css
admin/assets/admin.js
admin/assets/editor.js
admin/views/_layout.php
admin/views/backup.php
admin/views/dashboard.php
admin/views/editor.php
admin/views/history.php
admin/views/news.php
admin/views/pages.php
```
---

## 1.6.3 · 2026-11-28

### Fixed
- **Title size works with every theme.** In themes with very large titles, such as Studio, **L** and **XL** could look the same as **Auto**, especially on phones. Each size is now a clear step up, and titles still never break in the middle of a word.
- **Big titles get room to breathe.** With **L** or **XL**, a hero with a picture beside it gives the title a wider column, and a hero without a picture lets the title use the full width.
- If you installed the **Studio** theme before 1.6.2, update it from **Style** (the update notice shows at the top) so its titles follow Title size.

### Files to upload
```
assets/site.css
core/bootstrap.php
```
---

## 1.6.2 · 2026-11-28

### Added
- **Updates for official themes and plugins.** When a newer version of an official theme or plugin you have is out, a notice appears at the top of **Style** or **Plugins**. Click **Update** to install it in one click (or **Update all**). Your colours and fonts for each theme are kept, and plugins that were on stay on. The download is checked against the official list, like an install.
- **Title size for each section.** Pick a section and choose **S**, **Auto**, **L** or **XL** under **Title size** (beside Position and Width). It works on every section with a title. Big titles always fit their column, so they never get too large for a phone.
- **Versions beside names.** Every theme and plugin now shows its version beside its name, in **Style → Your themes**, on the **Plugins** page and in the **Get more** lists.

### Fixed
- **Big titles no longer break in the middle of words.** In 1.6.1, a large title beside a picture (for example in the Studio theme) could split words like "Somethin-g". Titles now size themselves to fit their column, and very long words hyphenate neatly instead.

### Updated downloads
New versions of the **Bio, Launch, Paper and Studio** themes, so their titles follow the new Title size setting. You can update them in one click from **Style**.

Themes and plugins now have their own page at [teenycms.github.io/extras](https://teenycms.github.io/extras/), with every version listed and a download for each. The Teeny download no longer comes with separate theme and plugin packs: get them from that page instead.

### Files to upload
```
admin/assets/admin.css
admin/assets/editor.js
admin/index.php
admin/views/_extras.php
admin/views/appearance.php
admin/views/editor.php
admin/views/plugins.php
assets/site.css
core/Blocks.php
core/Extras.php
core/Plugins.php
core/Renderer.php
core/Search.php
core/bootstrap.php
themes/luxury/theme.css
```
---

## 1.6.1 · 2026-11-27

A tidy-up release from a visual check of every theme and every Studio screen on desktops, tablets and phones.

### Fixed
- **Narrow pages keep a tidy layout.** Sections now arrange themselves by the width of your page, not the width of the browser window. With a narrow site width (Style → width, or the Bio theme), headings no longer break in the middle of words, and pricing, steps and products stack neatly.
- **No more sideways scrolling on phones.** Very long words, web addresses and email addresses now wrap inside their section instead of making the whole page wider than the screen.
- **Pricing on phones** now shows one plan per row. Four plans show two per row on tablets.
- **Even rows on phones.** In galleries, team lists and numbers, an odd last item now fills its row instead of sitting alone.
- **Easier to read.** The Luxury theme's buttons and grey text are a shade deeper, call-to-action text is no longer faded, and table ticks are easier to see in light and dark mode.
- **Buttons and menus.** Long button labels wrap evenly and stay inside the button. A long page name in the menu no longer splits over two lines. Menu links, news categories, tabs and event buttons are easier to tap on phones.
- **Section titles follow your page.** Newsletter, RSVP and Site search titles now line up with the rest of the page instead of always being centred.
- **Studio on phones.** Lists of pages, posts, team members, subscribers and RSVPs show each row as a small card, so nothing is cut off. The top bar shows which page you're on and fades at the edge when more tabs are off to the side. Buttons and icons are bigger to tap. Long addresses under "Most visited" no longer widen the page.
- **Studio details.** Grey helper text is darker and easier to read. Action icons line up on every row. The RSVP list keeps event names short. Checkboxes show a clear outline when you move through a form with the keyboard.

### Updated downloads
New versions of the **Bio, Soft, Paper, Studio and Handbook** themes and the **Contact buttons** and **Price list** plugins are available in **Style → Get more themes** and **Plugins → Get more plugins**. To update one you already have, remove it and install it again.

### Files to upload
```
admin/assets/admin.css
admin/assets/admin.js
admin/views/inbox.php
assets/site.css
core/bootstrap.php
themes/luxury/theme.css
themes/luxury/theme.json
```
---

## 1.6.0 · 2026-11-27

### Added
- **News (add-on).** A simple blog. Switch it on in **Plugins → Built-in add-ons**, then write posts under **News** in the top bar.
  - Posts use the same editor as pages, plus a date, cover image, summary and category.
  - **Scheduled posts:** give a live post a future date and it appears on that day by itself (in your site's time zone).
  - The list of posts is at **/news**, each post at **/news/your-post**, and categories at /news/category/… with a filter.
  - An **RSS feed** at /news/feed.xml. Posts are in the sitemap and in site search, and use their cover image when shared.
  - A **Latest news** section to show your newest posts on any page, and a **News** layout when creating a page.
- **New page layouts: Shop, Product page and Event.**
  - **Shop:** a product catalog with order buttons, "how ordering works", delivery FAQ and contact.
  - **Product page:** one product with photos, details, an order button and "You might also like".
  - **Event:** for weddings, concerts or camps, with details, schedule, tickets, RSVP, FAQ and gallery.
- **RSVP section.** Guests say whether they're coming, how many people and an optional note. Replies appear in **Messages → RSVPs** with a running total and a spreadsheet download. Set a reply-by date to close replies automatically. Replying again with the same email updates the reply.
- **Order on WhatsApp.** Add your WhatsApp number to a **Products** section: products without their own link open WhatsApp with "Hi, I'd like to order: …" already typed.
- **Table of contents section.** Lists the headings on a page and links to them. Added to the Documentation layout.
- **Get more themes and plugins.** **Style** and **Plugins** now list the official extras with an **Install** button. They download from teenycms.github.io, are checked against a checksum, and go through the same file-by-file checks as an upload.
- **6 new themes, as separate downloads:** Bio (link in bio), Handbook (documentation), Launch (landing pages), Studio (portfolios), Paper (editorial, pairs with News) and Soft (cafés and small shops).
- **5 new plugins, as separate downloads:** Menu or price list, Contact buttons, Location card, Timeline and Image slider.
- **Update notice.** Owners see "Teeny x.y.z is available" in the Studio footer when a new version is out. Teeny checks teenycms.github.io once a day and sends nothing about your site. Switch it off in **Preferences → Advanced**.

### Changed
- The new themes and plugins are separate downloads, so the Teeny download stays under 250 KB.

### Files to upload
```
index.php
install.php                (only if you still need it, for new installs)
core/bootstrap.php
core/Blocks.php
core/Extras.php            (new)
core/Fonts.php
core/helpers.php
core/Inbox.php
core/Menu.php
core/News.php              (new)
core/Pages.php
core/Renderer.php
core/Search.php
core/Store.php
admin/index.php
admin/assets/admin.css
admin/assets/editor.js
admin/views/_extras.php    (new)
admin/views/_layout.php
admin/views/appearance.php
admin/views/editor.php
admin/views/inbox.php
admin/views/news.php       (new)
admin/views/page-new.php
admin/views/plugins.php
admin/views/settings.php
assets/site.css
templates/docs.json
templates/event.json       (new)
templates/news.json        (new)
templates/product.json     (new)
templates/shop.json        (new)
```
---

## 1.5.0 · 2026-11-26

### Added
- **Site search (add-on).** Switch it on in **Plugins → Built-in add-ons**. Add a **Search** section to any page, and optionally show a search icon in your site header. Results show each matching page with a short extract and the search words highlighted. Only live pages are searched: drafts and password-protected pages never appear. It's off by default, needs no database and no JavaScript.
- **Fonts from Google Fonts.** In **Style → Fonts from Google**, type any Google Font name (for example *Playfair Display*). Teeny downloads it once and saves it on your own website, so visitors never connect to Google and no cookie notice is needed. The font then appears in the Heading font and Body font menus. Up to 8 fonts. Fonts are included when you download your library in the Vault.

### Changed
- **Sign-in page:** "Forgot password?" now sits next to "← Back to the website" under the sign-in box.

### Files to upload
```
index.php
core/Fonts.php          (new)
core/Search.php         (new)
core/bootstrap.php
core/Blocks.php
core/Renderer.php
core/Theme.php
admin/index.php
admin/views/appearance.php
admin/views/dashboard.php
admin/views/editor.php
admin/views/login.php
admin/views/plugins.php
admin/assets/admin.css
admin/assets/editor.js
assets/site.css
uploads/.htaccess       (Teeny's own rules file, safe to replace)
uploads/web.config      (Teeny's own rules file, safe to replace)
```
Only replace those two files inside `uploads/`. Never delete or overwrite your images.
---

## 1.4.5 · 2026-11-24

### Fixed
- **Text no longer turns into capitals when you save.** Some themes show small labels, button text and quote names in capital letters. Text typed into those places was saved in capitals too, so "Get started" became "GET STARTED". It's now saved exactly as you type it. Text that was already saved in capitals stays that way until you type it again.

### Files to upload
```
admin/assets/editor.js
core/bootstrap.php
```
---

## 1.4.4 · 2026-11-24

### Added
- **Try Teeny without a server.** An **Open in GitHub Codespaces** button starts a private test copy of Teeny in your browser, ready to install. Nothing to set up.
- **One command to run Teeny on your computer:** `php -S localhost:8000 router.php`, or a Docker command for people without PHP. The new `router.php` makes PHP's built-in server follow the same rules as a real host, so clean page addresses work and private folders stay private. It does nothing on a real web host.

### Files to upload
Nothing to upload for existing sites. `router.php` is only used on your own computer.

---

## 1.4.3 · 2026-11-24

### Changed
- **Tidier footer.** Footer links and social icons now each sit on their own row under the footer text, so the footer stays short and neat, also on phones.
- **Show first.** In the editor's **Footer** panel, choose whether the links or the social icons come first.

### Added
- **Reorder footer links and icons.** Use the ↑ and ↓ buttons next to each link or icon to change the order.

### Files to upload
```
admin/api.php
admin/index.php
admin/views/editor.php
admin/assets/editor.js
admin/assets/admin.css
assets/site.css
core/Renderer.php
core/bootstrap.php
```
---

## 1.4.2 · 2026-11-24

### Added
- **Footer links and social icons.** In the editor's **Footer** panel, add up to 6 links (for example Privacy or Contact) and up to 8 social media icons. They show under the footer text and follow the footer's position.
- **New footer shortcuts:** `{site}` shows your site name and stays correct if you rename the site, and `{teeny}` adds a "Teeny CMS" link. `{year}` still shows the current year.

### Changed
- **New sites start with this footer:** © {year} {site} · Built with {teeny}, which shows as "© 2026 Your Site · Built with Teeny CMS". You can change or remove it any time. Existing sites keep their footer.

### Files to upload
```
install.php                      (only if you still need it, for new installs)
admin/api.php
admin/index.php
admin/views/editor.php
admin/assets/editor.js
admin/assets/admin.css
assets/site.css
core/Renderer.php
core/bootstrap.php
```
---

## 1.4.1 · 2026-11-24

### Added
- **Help and GitHub links in the Studio footer.** The version number now links to its release notes, **Help** opens the wiki, and **GitHub** opens the project page, each in a new tab. Nothing is checked or sent in the background.

### Files to upload
```
admin/views/_layout.php
admin/assets/admin.css
core/bootstrap.php
```

---

## 1.4.0 · 2026-11-24

### Added
- **Popups**, a new kind of section in the editor's **Add** panel (group **Popups**). Three types:
  - **Centered box:** a box in the middle of the screen, with an optional image. On phones it slides up from the bottom.
  - **Bar:** a slim strip across the top or bottom of the screen.
  - **Corner card:** a small card at the bottom right or left.
- **When it appears:** right away, after 5, 10 or 30 seconds, after scrolling halfway down, or when the visitor moves to leave (on computers; on phones this waits for scrolling halfway instead).
- **How often:** every time the page opens, once per visit, once a day, once a week, once a month, or only once. This is remembered in the visitor's own browser, with no cookies and nothing sent to your server.
- Popups close with the × button, the Escape key, or a click outside a centered box. Keyboard focus stays inside a centered box while it's open and returns afterwards, and animations follow the visitor's "reduce motion" setting.

### Fixed
- In the editor, an empty **Small label** in a Hero section showed its placeholder squeezed into a narrow column on the Luxury theme.

### Files to upload
```
admin/assets/editor.js
admin/assets/canvas.css
assets/site.js
assets/site.css
core/Blocks.php
core/Renderer.php
core/bootstrap.php
```
---

## 1.3.0 · 2026-11-24

### Added
- **Edit the footer right on the page.** In the editor, click the footer at the bottom of any page to type in it. A **Footer** panel opens with:
  - the footer text (type `{year}` to always show the current year)
  - **Position:** Auto (follows the page alignment), Left, Center or Right
  - **Hide the footer on this page**

  The text and position are the same on every page. Each page can hide the footer on its own, and leaving the text empty hides it everywhere. You can also open the panel from **Page → Footer settings**.
- Owners can change the footer text and position. Editors can hide the footer on the pages they edit.

### Changed
- The footer text has moved out of **Preferences → General**. Your existing footer is kept.

### Files to upload
```
admin/index.php
admin/api.php
admin/views/editor.php
admin/views/settings.php
admin/assets/editor.js
admin/assets/canvas.css
assets/site.css
core/Pages.php
core/Renderer.php
core/bootstrap.php
```
---

## 1.2.0 · 2026-11-23

A polish and security release.

### Security
- **Plugins can no longer sneak content into the editor.** A plugin's default values are now cleaned and limited to its own fields, the editor no longer lets them replace a section's type, and the editor's preview frame can't run scripts at all. **Please update if you install third-party plugins.**
- **Two-step codes keep their own attempt limit.** Entering the right password no longer resets the count of wrong codes.
- **Nobody can lock you out on purpose.** When a username is locked after wrong passwords, its owner can still sign in from a browser they've used successfully in the last 30 days.
- **Attempts are counted before they're checked**, so sending many requests at once doesn't get extra guesses (sign-in, two-step codes and page passwords).
- **"Forgot password" answers in the same time** whether or not the account exists.
- **Still GIF images are re-saved on upload**, like JPG, PNG and WebP, which removes anything hidden inside them.
- **Custom and plugin CSS:** escaped characters are decoded before checking, and plugin styles can't reach neighbouring sections.
- New optional `TEENY_FORCE_HTTPS` setting in `config.php` for sites behind a proxy that hides https from PHP.
- **More private files are blocked**: `web.config`, `error_log` files, backup and archive files (`.bak`, `.old`, `.zip`, `.sql` and similar), and the Studio's internal `admin/views` folder. Studio views also refuse to run if opened directly, even on servers that ignore `.htaccess`.
- **Very common passwords are refused** when choosing a new password.
- **Sign-in takes the same time** whether or not a username exists, so it can't be used to discover usernames.
- New [SECURITY.md](SECURITY.md) explains how Teeny protects your site and how to report a problem privately.

### Fixed
- **Phones:** long words or web addresses in headings and text no longer push the page sideways, and price lists stack neatly on small screens.
- **Phones:** the sign-in pages and the Style page no longer run off the right edge of the screen on narrow phones.
- **Older browsers:** the Dark theme's main headline no longer disappears on browsers without `color-mix()` support (for example older iPhones). Callouts and highlighted text get plain fallbacks too.
- **After updating, visitors always get the new version.** Pages cached by an older release are no longer served.
- The test email message no longer suggests switching to SMTP when SMTP is already in use.

### Changed
- **New Teeny CMS logo**, used in the Studio, on the sign-in pages, in the installer and as the browser-tab icon.
- **The Studio's top bar shows just the logo icon** in the top-left corner.
- Cleaner wording across the Studio, emails and example content.
- Pages now include `og:type`, `og:site_name`, a Twitter/X card and a `theme-color` that matches your theme, for nicer link previews and a matching browser bar on phones.
- Page names that clash with Teeny's folders (`plugins`, `examples`, `brand`, `part`) get "-page" added automatically.
- Removed leftover styles and code from the old Studio layout.

### Files to upload
Many files changed in this release, so the simplest way is to upload the whole update zip. It contains everything below and nothing from `data/` or `uploads/`.
```
.htaccess
web.config
config.sample.php
index.php
part.php
admin/index.php
admin/api.php
admin/views/                     (the whole folder)
admin/assets/admin.css
admin/assets/admin.js
admin/assets/editor.js
admin/assets/canvas.css
admin/assets/qr.js
assets/                          (the whole folder)
core/                            (the whole folder)
themes/dark/theme.css
themes/luxury/theme.css
themes/minimal/theme.css
themes/.htaccess
plugins/.htaccess
plugins/countdown/
plugins/opening-hours/plugin.json
uploads/.htaccess
templates/landing.json
templates/portfolio.json
```

---

## 1.1.0 · 2026-11-20

### Added
- **Rescue codes: reset a forgotten password without email.**
  - Right after installing, a welcome page asks you to save your password and shows your **rescue code**. You can copy it or download it as a text file.
  - If you forget your password, go to **Forgot password? → Use your rescue code**. Enter your username or email, the code and a new password.
  - Each code works once. After you use it, you get a new code straight away, and you're signed out on every device. Two-factor sign-in stays on.
  - Only a secure hash of the code is stored. Attempts are limited to 5 per hour, per visitor and per account. The page never says whether an account exists.
  - Make a new code any time in **Profile & security → Rescue code**. Existing accounts can create theirs there too.
- **The installer reminds you to save your username and password**, and explains the rescue code.

### Changed
- The Studio reminder now appears for anyone who couldn't get back in after forgetting their password, meaning they have no rescue code and reset emails can't reach them. It links to both fixes.

### Files to upload
```
install.php                      (only if you still need it, for new installs)
admin/index.php
admin/views/welcome.php          (new)
admin/views/recover.php          (new)
admin/views/forgot.php
admin/views/account.php
admin/views/dashboard.php
admin/assets/admin.css
admin/assets/admin.js
core/Reset.php
core/bootstrap.php
```

After updating, open **Profile & security** and click **Create my rescue code**.
---

## 1.0.5 · 2026-11-16

### Changed
- **SMTP is now the recommended way to send email.** It's listed first in Preferences → Email, and new sites start with it selected. Sites that already use the host's built-in mail keep their setting.
- **The Studio reminds owners to set up email** when password reset emails can't be sent yet, or when the last email failed. The reminder links straight to the email settings and disappears once email works.

### Files to upload
```
install.php                      (only if you still need it, for new installs)
admin/views/settings.php
admin/views/dashboard.php
admin/assets/admin.css
core/Reset.php
core/bootstrap.php
```
---

## 1.0.4 · 2026-11-10

### Fixed
- No more "session.sid_length is deprecated" notices in the error log on PHP 8.4 and newer.

### Files to upload
```
core/Auth.php
core/bootstrap.php
```

---

## 1.0.3 · 2026-10-28

### Added
- **Email settings** in Preferences → Email:
  - A status check shows whether your website address is set, whether your account has an email address, and how emails are sent.
  - **Send test email** sends a message to your own address and tells you right away if it failed, and why.
  - **SMTP sending**, through a real mailbox (your host's email account, Gmail, Zoho and others). This is much more reliable than the host's built-in mail. The password is never shown again after saving, and it is left out of Vault downloads.
  - **Recent emails** lists the last few emails: sent, failed (with the reason), or not sent (for example "this account has no email address" or "too many requests").
- Password reset emails and new message alerts now use these settings.

### Fixed
- Password reset emails were skipped without any notice when the website address was empty (sites installed before 1.0.2). The reason now shows in Preferences → Email.

### Files to upload
```
admin/index.php
admin/views/settings.php
admin/assets/admin.css
core/Mailer.php                  (new)
core/Reset.php
core/Inbox.php
core/bootstrap.php
```

After updating, open **Preferences → Email** and click **Save & send test email**.
---

## 1.0.2 · 2026-10-23

### Added
- **Forgot password.**
  - A "Forgot password?" link on the sign-in page emails a reset link to the account's email address.
  - Links work once and expire after 1 hour.
  - The reply is the same whether or not an account exists, and requests are rate-limited.
  - Links always use the site address from Preferences.
- **Change your username.** In Profile & security, after confirming your current password. Owners can rename other team members in Team. Page history and two-factor sign-in keep working, and every rename is logged.
- **Email address on accounts** (optional), used for password resets. It can be set in the installer, in Profile & security, and in Team.

### Changed
- **New sign-in pages.** Sign in, two-step verification, forgot password and reset now use a minimal, light design, with "Teeny Studio" on the left and a simple bordered form.
- **The installer saves your website address** automatically, so reset emails link to the right place.
- **New Teeny CMS logo**, used in the Studio, on the sign-in pages and as the browser-tab icon.

### Files to upload
```
admin/index.php
admin/views/_auth.php            (new)
admin/views/login.php
admin/views/login-2fa.php
admin/views/forgot.php           (new)
admin/views/reset.php            (new)
admin/views/account.php
admin/views/users.php
admin/assets/admin.css
core/Auth.php
core/Reset.php                   (new)
core/Store.php
core/bootstrap.php
core/helpers.php
admin/views/_layout.php
assets/favicon.svg
install.php                      (only if you still keep it on your server)
```

After updating, go to **Profile & security** and add your email address. Then check that **Preferences → Search engines → Website address** shows your site's address (for example `https://your-site.com`). Password-reset emails need both.

---

## 1.0.1 · 2026-10-13

### Fixed
- **Team page:** the edit panel (name, role, new password) was cut off by its card. It now opens in full, in both wide and narrow layouts.

### Files to upload
```
admin/assets/admin.css
core/bootstrap.php        (new version number, so browsers load the fresh styles automatically)
CHANGELOG.md              (optional)
README.md                 (optional)
```

---

## 1.0.0 · 2026-10-10

First public release.

### Highlights
- **Flat-file CMS.** Content is stored as JSON in `data/`. No database, no build step, no external services.
- **Teeny Studio.** A calm editing area with Studio (dashboard), Pages, Library, Messages, Navigation and Style, plus a profile menu for Plugins, Team, Preferences and the Vault.
- **Visual editor.**
  - Click any text on the page and type.
  - 31 section types, including hero, image + text, steps, tabs, callout, table, events, numbers, call to action, logo strip, team, products, before/after slider, announcement, contact form and newsletter.
  - Every section has Position (left, center, right) and Width (narrow, medium, wide, full).
- **Look and layout.**
  - Three themes (Minimal, Dark, Luxury) with colour, font and shape customisation.
  - Four page alignments, plus a light/dark switch for visitors.
- **Custom themes.** Save your current style as a theme, download and share themes as .zip files, and upload new ones. Every file is checked.
- **Section plugins.**
  - New section types made from JSON, templates and CSS.
  - Interactive parts run in a sealed sandbox.
  - Three examples included: Opening hours, Testimonials and Countdown.
- **Messages.** Contact form inbox with optional email alerts, and newsletter subscribers with CSV download.
- **Pages.** Password-protected pages, maintenance ("Coming soon") mode, a custom navigation editor, version history (20 saves per page) and a sitemap.
- **Privacy-friendly visitor stats.** No cookies and no IP addresses stored.
- **Security.**
  - Sign-in and sessions:
    - Argon2id passwords
    - lockout after repeated failed sign-ins
    - optional two-factor sign-in with QR setup and recovery codes
  - Request and content protection:
    - CSRF tokens on every form
    - strict Content-Security-Policy
    - an allow-list cleaner for rich text
  - Files and add-ons:
    - protected data files
    - uploads that are checked file by file
    - safe theme and plugin packages
- **Team roles.** Owners and Editors.
- **Vault.** Save and restore a copy of your site.

### Install
Upload the folder to your website and open `install.php`. See [README.md](README.md).
