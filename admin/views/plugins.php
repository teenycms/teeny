<?php
declare(strict_types=1);
defined('TEENY_VERSION') || exit; // views only run through admin/index.php
$plugins = Plugins::all();
$zip = Packages::zipAvailable();
$typeNames = ['text' => 'Text', 'textarea' => 'Paragraph', 'rich' => 'Formatted text', 'url' => 'Link', 'image' => 'Image', 'select' => 'Choice', 'list' => 'List'];
$pluginUpdates = Extras::updates('plugin');
admin_header('Plugins', 'plugins');
require_once __DIR__ . '/_extras.php';
extras_updates_notice('plugin');
?>
<p class="muted lead">Plugins add new kinds of sections to the editor, like opening hours, testimonials or a countdown. They are built safely: they can't run code on your server, and any interactive part runs in a sealed sandbox.</p>

<div class="plugins-layout">
  <div>
    <?php $searchOn = Search::enabled($site); ?>
    <p class="pane-label plugin-group">Built-in add-ons</p>
    <div class="plugin-list">
      <article class="plugin-card<?= $searchOn ? ' is-on' : '' ?>" id="addon-search">
        <header class="plugin-head">
          <span class="plugin-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></span>
          <div class="plugin-title">
            <h3>Site search <small class="muted">built in</small></h3>
            <p class="muted">Lets visitors search every live page. Drafts and password-protected pages are never shown.</p>
          </div>
          <span class="badge <?= $searchOn ? 'badge-published' : '' ?>"><?= $searchOn ? 'On' : 'Off' ?></span>
        </header>
        <div class="plugin-facts">
          <span><?= icon('pages') ?> Adds the section <strong>“Search”</strong></span>
          <span><?= icon('shield') ?> No JavaScript, no database</span>
        </div>
        <?php if ($searchOn): ?>
        <form method="post" class="addon-option"><?= Auth::csrfField() ?><input type="hidden" name="action" value="addon_search_header">
          <label class="check"><input type="checkbox" name="header" value="1" <?= Search::inHeader($site) ? 'checked' : '' ?>> Show a search icon in the site header</label>
          <button class="btn btn-ghost btn-sm">Save</button>
        </form>
        <?php endif; ?>
        <footer class="plugin-actions">
          <form method="post"><?= Auth::csrfField() ?>
            <?php if ($searchOn): ?>
              <button class="btn btn-ghost btn-sm" name="action" value="addon_search_off">Switch off</button>
              <a class="btn btn-ghost btn-sm" href="<?= e(Search::url()) ?>" target="_blank" rel="noopener"><?= icon('eye') ?> Open the search page</a>
            <?php else: ?>
              <button class="btn btn-primary btn-sm" name="action" value="addon_search_on">Switch on</button>
            <?php endif; ?>
          </form>
        </footer>
      </article>
    </div>
    <?php $newsOn = News::enabled($site); ?>
    <div class="plugin-list addon-next">
      <article class="plugin-card<?= $newsOn ? ' is-on' : '' ?>" id="addon-news">
        <header class="plugin-head">
          <span class="plugin-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M7 9h10M7 12.5h10M7 16h6"/></svg></span>
          <div class="plugin-title">
            <h3>News <small class="muted">built in</small></h3>
            <p class="muted">A simple blog. Write posts in the same editor as pages, with dates, cover images and categories. Posts appear at /news, with an RSS feed.</p>
          </div>
          <span class="badge <?= $newsOn ? 'badge-published' : '' ?>"><?= $newsOn ? 'On' : 'Off' ?></span>
        </header>
        <div class="plugin-facts">
          <span><?= icon('pages') ?> Adds <strong>News</strong> to the top bar and the section <strong>“Latest news”</strong></span>
          <span><?= icon('shield') ?> No database, scheduled posts, RSS feed</span>
        </div>
        <?php if ($newsOn): ?>
        <form method="post" class="addon-option"><?= Auth::csrfField() ?><input type="hidden" name="action" value="addon_news_nav">
          <label class="check"><input type="checkbox" name="nav" value="1" <?= ($site['addons']['newsNav'] ?? true) ? 'checked' : '' ?>> Show News in the site navigation</label>
          <button class="btn btn-ghost btn-sm">Save</button>
        </form>
        <?php endif; ?>
        <footer class="plugin-actions">
          <form method="post"><?= Auth::csrfField() ?>
            <?php if ($newsOn): ?>
              <button class="btn btn-ghost btn-sm" name="action" value="addon_news_off">Switch off</button>
              <a class="btn btn-ghost btn-sm" href="<?= e(admin_url('news')) ?>"><?= icon('edit') ?> Write a post</a>
            <?php else: ?>
              <button class="btn btn-primary btn-sm" name="action" value="addon_news_on">Switch on</button>
            <?php endif; ?>
          </form>
        </footer>
      </article>
    </div>
    <p class="pane-label plugin-group">Plugins</p>
    <?php if (!$plugins): ?>
      <div class="card empty-state"><?= icon('plug') ?><h3 class="card-title">No plugins yet</h3><p class="muted">Upload a plugin .zip to get started.</p></div>
    <?php endif; ?>
    <div class="plugin-list">
    <?php foreach ($plugins as $id => $p): $m = $p['manifest']; $ok = $m && !$p['problems']; ?>
      <article class="plugin-card<?= $p['enabled'] && $ok ? ' is-on' : '' ?>">
        <header class="plugin-head">
          <span class="plugin-icon" aria-hidden="true"><?= e(strtoupper(substr($m['name'] ?? $id, 0, 1))) ?></span>
          <div class="plugin-title">
            <h3><?= e($m['name'] ?? $id) ?><?php if (($m['version'] ?? '') !== ''): ?> <span class="ver"><?= e($m['version']) ?></span><?php endif; ?><?php if (isset($pluginUpdates[$id])): ?> <a class="badge badge-update" href="#get-more-plugins">Update to <?= e($pluginUpdates[$id]['item']['version']) ?></a><?php endif; ?></h3>
            <p class="muted"><?= e($m['description'] ?? '') ?><?= ($m['author'] ?? '') !== '' ? ' · by ' . e($m['author']) : '' ?></p>
          </div>
          <span class="badge <?= $p['enabled'] && $ok ? 'badge-published' : '' ?>"><?= $p['enabled'] && $ok ? 'On' : 'Off' ?></span>
        </header>

        <?php if ($m): ?>
          <div class="plugin-facts">
            <span><?= icon('pages') ?> Adds the section <strong>“<?= e($m['section']['label']) ?>”</strong></span>
            <span><?= icon('shield') ?> <?= isset($m['widget']) ? 'Interactive. Its JavaScript runs in a sealed sandbox' : 'No JavaScript' ?></span>
            <span><?= icon('lock') ?> No server code</span>
          </div>
          <details class="plugin-fields"><summary>Fields editors will fill in (<?= count($m['section']['fields']) ?>)</summary>
            <ul><?php foreach ($m['section']['fields'] as $f): ?><li><?= e($f['label']) ?> <small class="muted"><?= e($typeNames[$f['type']] ?? $f['type']) ?></small></li><?php endforeach; ?></ul>
          </details>
        <?php endif; ?>

        <?php if ($p['problems']): ?>
          <div class="alert alert-error small"><strong>This plugin can't be switched on:</strong><br><?= e(implode(' · ', array_slice($p['problems'], 0, 5))) ?></div>
        <?php endif; ?>

        <footer class="plugin-actions">
          <?php if ($ok): ?>
          <form method="post"><?= Auth::csrfField() ?><input type="hidden" name="id" value="<?= e($id) ?>">
            <?php if ($p['enabled']): ?>
              <button class="btn btn-ghost btn-sm" name="action" value="disable">Switch off</button>
            <?php else: ?>
              <button class="btn btn-primary btn-sm" name="action" value="enable">Switch on</button>
            <?php endif; ?>
          </form>
          <?php endif; ?>
          <?php if ($zip && $m): ?>
          <form method="post"><?= Auth::csrfField() ?><input type="hidden" name="id" value="<?= e($id) ?>"><button class="btn btn-ghost btn-sm" name="action" value="download"><?= icon('backup') ?> Download</button></form>
          <?php endif; ?>
          <form method="post" data-confirm="Remove “<?= e($m['name'] ?? $id) ?>”? Its sections disappear from your pages."><?= Auth::csrfField() ?><input type="hidden" name="id" value="<?= e($id) ?>"><button class="btn btn-ghost btn-sm danger" name="action" value="remove"><?= icon('trash') ?> Remove</button></form>
        </footer>
      </article>
    <?php endforeach; ?>
    </div>
    <?php require_once __DIR__ . '/_extras.php'; extras_card('plugin'); ?>
  </div>

  <aside>
    <section class="card">
      <h3 class="card-title">Add a plugin</h3>
      <?php if ($zip): ?>
        <form method="post" enctype="multipart/form-data">
          <?= Auth::csrfField() ?><input type="hidden" name="action" value="upload">
          <label class="field"><span>Plugin file (.zip)</span><input type="file" name="package" accept=".zip,application/zip" required></label>
          <button class="btn btn-primary btn-block"><?= icon('upload') ?> Upload &amp; check</button>
        </form>
        <p class="hint">Every file is checked before anything is installed. New plugins start switched off so you can review them first.</p>
      <?php else: ?>
        <p class="muted small">Your server can't open zip files. Unzip the plugin on your computer and copy its folder into <code>plugins/</code> by FTP. It will appear here, switched off.</p>
      <?php endif; ?>
    </section>
    <section class="card">
      <h3 class="card-title">Make your own</h3>
      <p class="muted small">A plugin is a folder with <code>plugin.json</code> (name and fields), <code>template.html</code> (layout with <code>{{placeholders}}</code>) and <code>style.css</code>. Add <code>widget.js</code> for interactive parts. See “Make your own plugin” in the README. The three included plugins are good starting points.</p>
    </section>
    <?php $log = Activity::recent(8, 'plugin.'); if ($log): ?>
    <section class="card">
      <h3 class="card-title">Recent changes</h3>
      <ul class="activity">
        <?php foreach ($log as $a): ?>
          <li><span><?= e(['plugin.install' => 'Installed', 'plugin.enable' => 'Switched on', 'plugin.disable' => 'Switched off', 'plugin.remove' => 'Removed', 'plugin.update' => 'Updated'][$a['action']] ?? $a['action']) ?> <strong><?= e($a['detail']) ?></strong></span><small class="muted"><?= e($a['user']) ?> · <?= e(fmt_date((int)$a['time'])) ?></small></li>
        <?php endforeach; ?>
      </ul>
    </section>
    <?php endif; ?>
  </aside>
</div>
<?php admin_footer();
