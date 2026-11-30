<?php
declare(strict_types=1);
defined('TEENY_VERSION') || exit; // views only run through admin/index.php
admin_header('Vault', 'vault');
?>
<p class="muted lead">Keep a safe copy of your website on your own computer, or bring one back.</p>
<div class="grid-2">
  <section class="card">
    <h3 class="card-title">Save a copy</h3>
    <p class="muted">One small file with all your pages, preferences and style choices. Team members and passwords are never included.</p>
    <form method="post"><?= Auth::csrfField() ?><input type="hidden" name="action" value="export"><button class="btn btn-primary"><?= icon('backup') ?> Download site copy (.json)</button></form>
    <form method="post" class="mt"><?= Auth::csrfField() ?><input type="hidden" name="action" value="media_zip"><button class="btn btn-ghost"><?= icon('media') ?> Download library images (.zip)</button></form>
    <?php if (!class_exists('ZipArchive')): ?><small class="hint">Your server can't create zip files. Copy the <code>uploads</code> folder by FTP to keep your images.</small><?php endif; ?>
  </section>
  <section class="card">
    <h3 class="card-title">Bring back a copy</h3>
    <p class="muted">Replaces <strong>all current pages</strong> and preferences with the saved copy. Your team stays as it is.</p>
    <form method="post" enctype="multipart/form-data" data-confirm="Bring back this copy? All current pages will be replaced.">
      <?= Auth::csrfField() ?><input type="hidden" name="action" value="import">
      <label class="field"><span>Site copy file (.json)</span><input type="file" name="backup" accept="application/json,.json" required></label>
      <button class="btn btn-ghost danger">Restore from copy</button>
    </form>
  </section>
</div>

<section class="card mt" id="bin">
  <h3 class="card-title">Bin</h3>
  <p class="muted">Deleted pages wait here for <?= Pages::TRASH_DAYS ?> days, then clear on their own. Restore one to put it back among your pages, with its history.</p>
  <?php if (!$trashed): ?>
    <p class="muted">The Bin is empty.</p>
  <?php else: ?>
    <ul class="bin-list">
      <?php foreach ($trashed as $t):
        $days = max(0, (int)floor((time() - (int)$t['trashedAt']) / 86400));
        $left = max(0, Pages::TRASH_DAYS - $days); ?>
      <li>
        <span class="bin-info">
          <strong><?= e($t['title'] !== '' ? $t['title'] : 'Untitled') ?></strong><?php if (($t['kind'] ?? '') === 'post'): ?> <span class="badge">News post</span><?php endif; ?>
          <small class="muted"><?= $days === 0 ? 'Deleted today' : 'Deleted ' . $days . ' day' . ($days === 1 ? '' : 's') . ' ago' ?> · <?= $left ?> day<?= $left === 1 ? '' : 's' ?> left</small>
        </span>
        <span class="bin-actions">
          <form method="post"><?= Auth::csrfField() ?><input type="hidden" name="action" value="untrash"><input type="hidden" name="id" value="<?= e($t['id']) ?>"><button class="btn btn-ghost">Restore</button></form>
          <form method="post" data-confirm="Delete &ldquo;<?= e($t['title'] !== '' ? $t['title'] : 'Untitled') ?>&rdquo; for good? This cannot be undone."><?= Auth::csrfField() ?><input type="hidden" name="action" value="purge"><input type="hidden" name="id" value="<?= e($t['id']) ?>"><button class="icon-btn danger" title="Delete for good"><?= icon('trash') ?></button></form>
        </span>
      </li>
      <?php endforeach; ?>
    </ul>
    <form method="post" class="mt" data-confirm="Empty the Bin? Every page in it will be deleted for good."><?= Auth::csrfField() ?><input type="hidden" name="action" value="empty_trash"><button class="btn btn-ghost danger">Empty the Bin</button></form>
  <?php endif; ?>
</section>
<?php admin_footer();
