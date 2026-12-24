<?php
declare(strict_types=1);
defined('TEENY_VERSION') || exit; // views only run through admin/index.php

$site = site();
$me   = Auth::user();
$mail = Mailer::settings();

// Each row: ['ok' => bool, 'level' => 'warn'|'bad', 'yes' => shown when ok, 'no' => shown when not].
// 'level' only matters when a row is not ok: 'bad' is a real problem, 'warn' is worth a look.
$groups = [];

/* ---- PHP ---- */
$groups['PHP'] = [
    [
        'ok'    => PHP_VERSION_ID >= 80100,
        'level' => 'bad',
        'yes'   => 'PHP ' . PHP_VERSION . ', which is 8.1 or newer',
        'no'    => 'PHP ' . PHP_VERSION . ' is too old. Teeny needs PHP 8.1 or newer, so ask your host to update it.',
    ],
];

/* ---- Extensions ---- */
$ext = [
    ['ok' => function_exists('json_encode'), 'req' => true,  'name' => 'JSON',                          'fix' => 'Ask your host to switch on the json extension. Teeny stores everything as JSON.'],
    ['ok' => function_exists('mb_strlen'),   'req' => true,  'name' => 'Multibyte text (mbstring)',      'fix' => 'Ask your host to switch on the mbstring extension.'],
    ['ok' => class_exists('ZipArchive'),     'req' => true,  'name' => 'Zip (ZipArchive)',              'fix' => 'Ask your host to switch on the zip extension. Installing themes and plugins needs it.'],
    ['ok' => extension_loaded('openssl'),    'req' => true,  'name' => 'OpenSSL',                        'fix' => 'Ask your host to switch on OpenSSL. Secure email over TLS or SSL needs it.'],
    ['ok' => function_exists('imagewebp'),   'req' => false, 'name' => 'WebP images (GD)',               'fix' => 'Without this, new uploads are not converted to the smaller WebP format. Everything else still works.'],
    ['ok' => function_exists('finfo_open'),  'req' => false, 'name' => 'File type checks (fileinfo)',    'fix' => 'Without this, uploads fall back to a simpler file-type check.'],
    ['ok' => function_exists('curl_init'),   'req' => false, 'name' => 'cURL',                           'fix' => 'Without this, update checks use a built-in fallback.'],
];
foreach ($ext as $e) {
    $groups['Extensions'][] = [
        'ok'    => $e['ok'],
        'level' => $e['req'] ? 'bad' : 'warn',
        'yes'   => $e['name'] . ' is available',
        'no'    => $e['name'] . ' is missing. ' . $e['fix'],
    ];
}

/* ---- Folders ---- */
$writable = static function (string $path): bool {
    return is_dir($path) ? is_writable($path) : is_writable(dirname($path));
};
$folders = [
    ['path' => TEENY_DATA,              'name' => 'Content folder (data)'],
    ['path' => TEENY_UPLOADS,           'name' => 'Uploads folder'],
    ['path' => TEENY_DATA . '/locks',   'name' => 'Locks folder (data/locks)'],
];
foreach ($folders as $f) {
    $ok = $writable($f['path']);
    $groups['Folders'][] = [
        'ok'    => $ok,
        'level' => 'bad',
        'yes'   => $f['name'] . ' can be written to',
        'no'    => $f['name'] . ' is not writable. Give the web server write access to it, or Teeny cannot save.',
    ];
}

/* ---- Security ---- */
$siteUrl = trim((string)($site['siteUrl'] ?? ''));
$groups['Security'] = [
    [
        'ok'    => is_https(),
        'level' => 'warn',
        'yes'   => 'Your site is served over HTTPS',
        'no'    => 'This page is not over HTTPS. A live site should use HTTPS so logins and passwords stay private.',
    ],
    [
        'ok'    => $siteUrl !== '' && stripos($siteUrl, 'https://') === 0,
        'level' => 'warn',
        'yes'   => 'Website address is set and uses https',
        'no'    => $siteUrl === '' ? 'Website address is empty. Set it under Preferences, so reset links and share previews work.' : 'Website address does not start with https. Update it under Preferences.',
    ],
    [
        'ok'    => !(defined('TEENY_DEBUG') && TEENY_DEBUG),
        'level' => 'bad',
        'yes'   => 'Debug mode is off',
        'no'    => 'Debug mode is on. Turn it off on a live site so errors are not shown to visitors.',
    ],
    [
        'ok'    => empty($site['maintenance']['on']),
        'level' => 'warn',
        'yes'   => 'Maintenance mode is off',
        'no'    => 'Maintenance mode is on, so visitors see your “Coming soon” page.',
    ],
];

/* ---- Email ---- (same checks as Preferences → Email) */
$groups['Email'] = [
    [
        'ok'    => $siteUrl !== '',
        'level' => 'warn',
        'yes'   => 'Website address is set (reset links need it)',
        'no'    => 'Website address is empty. Password reset links need it. Set it under Preferences.',
    ],
    [
        'ok'    => filter_var((string)($me['email'] ?? ''), FILTER_VALIDATE_EMAIL) !== false,
        'level' => 'warn',
        'yes'   => 'Your account has an email address',
        'no'    => 'Your account has no email address. Add one in Profile & security.',
    ],
    $mail['method'] === 'smtp'
        ? [
            'ok'    => $mail['smtpHost'] !== '',
            'level' => 'warn',
            'yes'   => 'Sending through SMTP (' . $mail['smtpHost'] . ')',
            'no'    => 'SMTP is chosen but the server is blank. Fill it in under Preferences → Email, then send a test.',
        ]
        : [
            'ok'    => function_exists('mail'),
            'level' => 'warn',
            'yes'   => 'Sending with your host’s built-in mail. If emails don’t arrive, switch to SMTP.',
            'no'    => 'Your host has switched off PHP mail. Use SMTP under Preferences → Email.',
        ],
];

/* ---- Updates ---- */
$groups['Updates'] = [
    [
        'ok'    => true,
        'level' => 'warn',
        'yes'   => 'Running Teeny ' . TEENY_VERSION,
        'no'    => '',
    ],
    [
        'ok'    => Extras::checksEnabled($site),
        'level' => 'warn',
        'yes'   => 'Update checks are on',
        'no'    => 'Update checks are off, so you won’t be told when a new Teeny version is out. Turn them on under Preferences.',
    ],
];

$issues = 0;
foreach ($groups as $rows) {
    foreach ($rows as $r) { if (!$r['ok']) $issues++; }
}

admin_header('Health', 'health');
?>
<div class="settings">
  <section class="card">
    <h3 class="card-title">Site health</h3>
    <?php if ($issues === 0): ?>
      <p class="health-summary is-ok"><span aria-hidden="true">✓</span> Everything looks good.</p>
    <?php else: ?>
      <p class="health-summary is-bad"><span aria-hidden="true">!</span> <?= (int)$issues ?> <?= $issues === 1 ? 'thing' : 'things' ?> to look at below.</p>
    <?php endif; ?>
    <p class="muted">A quick check that your server can run Teeny well. Nothing here changes your site.</p>
  </section>

  <?php foreach ($groups as $title => $rows): ?>
    <section class="card">
      <h3 class="card-title"><?= e($title) ?></h3>
      <ul class="health-checks">
        <?php foreach ($rows as $r): ?>
          <?php
            $state = $r['ok'] ? 'is-ok' : ('is-' . $r['level']);
            $mark  = $r['ok'] ? '✓' : ($r['level'] === 'bad' ? '✕' : '!');
          ?>
          <li class="<?= $state ?>"><span aria-hidden="true"><?= $mark ?></span> <?= e($r['ok'] ? $r['yes'] : $r['no']) ?></li>
        <?php endforeach; ?>
      </ul>
      <?php if ($title === 'Email'): ?>
        <p class="hint"><a href="<?= e(admin_url('preferences')) ?>#email">Open email settings</a></p>
      <?php endif; ?>
    </section>
  <?php endforeach; ?>
</div>
<?php admin_footer();
