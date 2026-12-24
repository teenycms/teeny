/* Teeny CMS: admin helpers (no dependencies) */
(() => {
  'use strict';
  const cfgEl = document.getElementById('teeny-config');
  const config = cfgEl ? JSON.parse(cfgEl.textContent) : {};

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  async function api(action, body, method) {
    const opts = { method: method || (body ? 'POST' : 'GET'), headers: { 'X-CSRF-Token': config.csrf }, credentials: 'same-origin' };
    if (body instanceof FormData) {
      body.append('_csrf', config.csrf);
      opts.body = body;
    } else if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    let res, data;
    try {
      res = await fetch(config.api + '?action=' + encodeURIComponent(action), opts);
      data = await res.json();
    } catch (e) {
      return { ok: false, error: 'Network error. Please check your connection.' };
    }
    if (res.status === 401) data.error = data.error || 'Session expired.';
    return data;
  }

  let toastTimer;
  function toast(msg, type) {
    let el = $('[data-toast]');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('data-toast', '');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'toast' + (type === 'error' ? ' toast-error' : '');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, type === 'error' ? 6000 : 2600);
  }

  async function uploadFiles(files, onEach) {
    for (const file of files) {
      const fd = new FormData();
      fd.append('file', file);
      const r = await api('upload', fd);
      if (r.ok && r.item) onEach && onEach(r.item);
      else toast((file.name ? file.name + ': ' : '') + (r.error || 'Upload failed'), 'error');
    }
  }

  /* ---------- media picker modal ---------- */
  const modal = $('#media-modal');
  let pickCallback = null;

  function thumbEl(item) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'media-pick';
    b.title = item.original;
    const img = document.createElement('img');
    img.src = item.thumb;
    img.alt = item.alt || '';
    img.loading = 'lazy';
    b.appendChild(img);
    b.addEventListener('click', () => choose(item));
    return b;
  }

  async function openPicker(cb) {
    if (!modal) return;
    pickCallback = cb;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    const grid = $('[data-media-grid]', modal);
    grid.innerHTML = '<p class="muted">Loading…</p>';
    const r = await api('media');
    grid.innerHTML = '';
    const items = (r.ok ? r.items : []).filter(it => it.kind !== 'file');
    items.forEach(it => grid.appendChild(thumbEl(it)));
    $('[data-media-empty]', modal).hidden = items.length > 0;
  }

  function closePicker() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    pickCallback = null;
  }

  function choose(item) {
    const cb = pickCallback;
    closePicker();
    cb && cb(item);
  }

  if (modal) {
    $$('[data-close]', modal).forEach(el => el.addEventListener('click', closePicker));
    $('[data-remove]', modal).addEventListener('click', () => choose(null));
    const up = $('[data-upload]', modal);
    if (up) up.addEventListener('change', async () => {
      const grid = $('[data-media-grid]', modal);
      const files = Array.from(up.files);
      up.value = '';
      toast('Uploading ' + files.length + ' image(s)…');
      let last = null;
      await uploadFiles(files, item => { last = item; grid.prepend(thumbEl(item)); $('[data-media-empty]', modal).hidden = true; });
      if (last && files.length === 1) choose(last);
      else if (last) toast('Uploaded. Click an image to use it.');
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closePicker(); });
  }

  /* ---------- generic UI ---------- */
  document.addEventListener('submit', e => {
    const msg = e.target.getAttribute('data-confirm');
    if (msg && !window.confirm(msg)) e.preventDefault();
  });
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-confirm-click]');
    if (c && !window.confirm(c.getAttribute('data-confirm-click'))) e.preventDefault();
    // close user popovers when clicking elsewhere
    $$('details.pop[open]').forEach(d => { if (!d.contains(e.target)) d.removeAttribute('open'); });
  });

  /* media fields in forms (settings: logo, favicon…) */
  $$('[data-media-field]').forEach(field => {
    const input = $('input[type=hidden]', field);
    const preview = $('.media-field-preview', field);
    $('[data-pick]', field).addEventListener('click', () => openPicker(item => {
      input.value = item ? item.ref : '';
      preview.innerHTML = '';
      if (item) { const img = document.createElement('img'); img.src = item.thumb; img.alt = ''; preview.appendChild(img); }
    }));
  });

  /* ---------- media library page ---------- */
  const library = $('[data-library]');
  if (library) {
    const tpl = $('#media-item-tpl');
    const empty = $('[data-library-empty]');
    const status = $('[data-upload-status]');
    const trashSvg = tpl.content.querySelector('[data-delete]').innerHTML;
    const render = item => item.kind === 'file' ? renderFile(item) : renderImage(item);
    function renderFile(item) {
      const fig = document.createElement('figure');
      fig.className = 'media-item media-item--file';
      const chip = document.createElement('div');
      chip.className = 'file-chip';
      const ext = document.createElement('span');
      ext.className = 'file-ext';
      ext.textContent = (item.ext || 'file').toUpperCase();
      const nm = document.createElement('span');
      nm.className = 'file-name';
      nm.textContent = item.original || item.name;
      chip.append(ext, nm);
      const cap = document.createElement('figcaption');
      const meta = document.createElement('div');
      meta.className = 'media-meta';
      const sz = document.createElement('small');
      sz.className = 'muted';
      sz.textContent = item.size;
      const acts = document.createElement('span');
      acts.className = 'file-actions';
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'btn btn-ghost btn-sm';
      copy.textContent = 'Copy link';
      copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(item.url); toast('Link copied'); }
        catch (e) { toast('Could not copy. The link is ' + item.url, 'error'); }
      });
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn danger';
      del.title = 'Delete';
      del.innerHTML = trashSvg;
      del.addEventListener('click', async () => {
        if (!confirm('Delete this file? Links to it will stop working.')) return;
        const r = await api('media_delete', { name: item.name });
        if (r.ok) { fig.remove(); empty.hidden = library.children.length > 0; toast('File deleted'); }
      });
      acts.append(copy, del);
      meta.append(sz, acts);
      cap.append(meta);
      fig.append(chip, cap);
      return fig;
    }
    const renderImage = item => {
      const node = tpl.content.firstElementChild.cloneNode(true);
      $('img', node).src = item.thumb;
      $('img', node).alt = item.alt || '';
      $('small', node).textContent = item.w + '×' + item.h + ' · ' + item.size;
      const alt = $('.media-alt', node);
      alt.value = item.alt || '';
      let t;
      alt.addEventListener('input', () => {
        clearTimeout(t);
        t = setTimeout(async () => {
          const r = await api('media_alt', { name: item.name, alt: alt.value });
          if (r.ok) toast('Description saved');
        }, 700);
      });
      $('[data-delete]', node).addEventListener('click', async () => {
        if (!confirm('Delete this image? Pages using it will show nothing in its place.')) return;
        const r = await api('media_delete', { name: item.name });
        if (r.ok) { node.remove(); empty.hidden = library.children.length > 0; toast('Image deleted'); }
      });
      // Focus point: click the photo to choose the part that stays in view when it is cropped.
      const thumbBox = $('.media-thumb', node);
      const dot = document.createElement('span');
      dot.className = 'focus-dot';
      const m = /(\d+)%\s+(\d+)%/.exec(item.focal || '');
      if (m) { dot.style.left = m[1] + '%'; dot.style.top = m[2] + '%'; } else { dot.hidden = true; }
      thumbBox.appendChild(dot);
      const focusBtn = document.createElement('button');
      focusBtn.type = 'button';
      focusBtn.className = 'icon-btn';
      focusBtn.title = 'Set focus point';
      focusBtn.textContent = '⊹';
      focusBtn.addEventListener('click', () => {
        const on = node.classList.toggle('focusing');
        toast(on ? 'Click the photo to set its focus point' : 'Focus point off');
      });
      $('.media-meta', node).insertBefore(focusBtn, $('[data-delete]', node));
      thumbBox.addEventListener('click', async e => {
        if (!node.classList.contains('focusing')) return;
        const r = thumbBox.getBoundingClientRect();
        const x = Math.max(0, Math.min(100, Math.round((e.clientX - r.left) / r.width * 100)));
        const y = Math.max(0, Math.min(100, Math.round((e.clientY - r.top) / r.height * 100)));
        dot.hidden = false; dot.style.left = x + '%'; dot.style.top = y + '%';
        const res = await api('media_focal', { name: item.name, x, y });
        if (res.ok) toast('Focus point saved');
      });
      return node;
    };
    api('media').then(r => {
      (r.items || []).forEach(it => library.appendChild(render(it)));
      empty.hidden = (r.items || []).length > 0;
    });
    const fileExt = /\.(pdf|zip|docx?|xlsx?|pptx?|csv|txt|od[tsp]|mp3|mp4|m4a)$/i;
    const doUpload = async files => {
      files = Array.from(files).filter(f => /^image\//.test(f.type) || fileExt.test(f.name));
      if (!files.length) return;
      status.textContent = 'Uploading ' + files.length + ' item(s)…';
      await uploadFiles(files, item => { library.prepend(render(item)); empty.hidden = true; });
      status.textContent = '';
      toast('Upload finished');
    };
    const input = $('[data-library-upload]');
    input.addEventListener('change', () => { doUpload(input.files); input.value = ''; });
    const dz = $('[data-dropzone]');
    ['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => { e.preventDefault(); if (ev === 'drop' || e.target === dz) dz.classList.remove('over'); }));
    document.addEventListener('drop', e => doUpload(e.dataTransfer.files));
  }

  /* ---------- appearance page ---------- */
  const appearance = $('[data-appearance]');
  if (appearance) {
    const customised = $('[data-customised]', appearance);
    const preview = fs => {
      const box = $('[data-preview]', fs);
      const val = n => { const el = $('[data-var="' + n + '"]', fs); return el ? el.value : ''; };
      const stack = n => { const el = $('[data-var="' + n + '"]', fs); return el ? el.selectedOptions[0].dataset.stack : ''; };
      box.style.setProperty('--p-bg', val('bg'));
      box.style.setProperty('--p-surface', val('surface'));
      box.style.setProperty('--p-text', val('text'));
      box.style.setProperty('--p-muted', val('muted'));
      box.style.setProperty('--p-accent', val('accent'));
      box.style.setProperty('--p-accent-text', val('accentText'));
      box.style.setProperty('--p-border', val('border'));
      box.style.setProperty('--p-heading', stack('headingFont'));
      box.style.setProperty('--p-body', stack('bodyFont'));
      box.style.setProperty('--p-radius', val('radius') + 'px');
      box.style.setProperty('--p-size', val('fontSize') + 'px');
      $$('input[type=color]', fs).forEach(c => { c.nextElementSibling.querySelector('small').textContent = c.value; });
      $$('input[type=range]', fs).forEach(r => { r.closest('label').querySelector('output').textContent = r.value + 'px'; });
    };
    $$('[data-customise]').forEach(fs => {
      preview(fs);
      fs.addEventListener('input', () => preview(fs));
    });
    $$('[data-theme-radio]', appearance).forEach(r => r.addEventListener('change', () => {
      $$('[data-customise]').forEach(fs => {
        const on = fs.dataset.customise === r.value;
        fs.hidden = !on;
        fs.disabled = !on;
      });
      customised.value = r.value;
    }));
  }

  /* ---------- copy buttons ---------- */
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); toast('Copied'); }
    catch (e) { toast('Could not copy. Please select and copy it by hand.', 'error'); }
  }));

  /* ---------- download buttons (save text as a file, nothing leaves the browser) ---------- */
  $$('[data-download]').forEach(btn => btn.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([btn.dataset.download.replace(/\n/g, '\r\n')], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = btn.dataset.filename || 'download.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }));

  /* ---------- menu editor ---------- */
  const menuData = $('#menu-data');
  if (menuData) {
    const M = JSON.parse(menuData.textContent);
    const items = M.items.slice();
    const list = $('[data-menu-list]');
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let dragFrom = null;
    const render = () => {
      list.innerHTML = '';
      items.forEach((it, i) => {
        const li = document.createElement('li');
        li.className = 'menu-item';
        li.draggable = true;
        li.dataset.i = i;
        const pg = it.type === 'page' ? M.pages[it.id] : null;
        const meta = it.type === 'page'
          ? 'Page: ' + esc(pg ? pg.title : 'deleted page') + (pg && pg.status !== 'published' ? ' · <em>draft, hidden until published</em>' : '')
          : 'Link: ' + esc(it.url) + (it.newTab ? ' · opens in new tab' : '');
        li.innerHTML = `<span class="grip" aria-hidden="true">⋮⋮</span><div class="mi-body"><input class="mi-label" maxlength="60" aria-label="Menu label"><small class="muted">${meta}</small></div><div class="mi-actions"><button type="button" class="icon-btn" data-mv="-1" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" class="icon-btn" data-mv="1" title="Move down" ${i === items.length - 1 ? 'disabled' : ''}>↓</button><button type="button" class="icon-btn danger" data-rm title="Remove">✕</button></div>`;
        const inp = $('.mi-label', li);
        inp.value = it.label || '';
        inp.placeholder = it.type === 'page' ? (pg ? pg.title : '') : 'Label';
        inp.addEventListener('input', () => { it.label = inp.value; });
        $('[data-rm]', li).addEventListener('click', () => { items.splice(i, 1); render(); });
        $$('[data-mv]', li).forEach(b => b.addEventListener('click', () => {
          const j = i + Number(b.dataset.mv);
          [items[i], items[j]] = [items[j], items[i]];
          render();
        }));
        li.addEventListener('dragstart', e => { dragFrom = i; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); });
        li.addEventListener('dragend', () => { dragFrom = null; render(); });
        li.addEventListener('dragover', e => { if (dragFrom === null) return; e.preventDefault(); li.classList.add('drop-target'); });
        li.addEventListener('dragleave', () => li.classList.remove('drop-target'));
        li.addEventListener('drop', e => {
          e.preventDefault();
          if (dragFrom === null || dragFrom === i) return;
          const [moved] = items.splice(dragFrom, 1);
          items.splice(i, 0, moved);
          dragFrom = null;
          render();
        });
        list.appendChild(li);
      });
      $('[data-menu-empty]').hidden = items.length > 0;
    };
    render();
    $('[data-add-page-btn]').addEventListener('click', () => {
      const sel = $('[data-add-page]');
      if (!sel.value) return;
      items.push({ type: 'page', id: sel.value, label: '' });
      render();
    });
    $('[data-add-link-btn]').addEventListener('click', () => {
      const label = $('[data-link-label]').value.trim();
      const url = $('[data-link-url]').value.trim();
      if (!label || !url) { toast('Please enter a label and an address', 'error'); return; }
      if (/^\s*(javascript|data|vbscript):/i.test(url)) { toast('That kind of link is not allowed', 'error'); return; }
      items.push({ type: 'link', label, url, newTab: $('[data-link-newtab]').checked });
      $('[data-link-label]').value = '';
      $('[data-link-url]').value = '';
      render();
    });
    $('[data-menu-form]').addEventListener('submit', () => {
      $('[data-menu-json]').value = JSON.stringify(items);
    });
  }

  /* top bar on narrow screens: show the current tab, and a fade while more tabs are off to the side */
  const appnav = $('.appnav');
  if (appnav) {
    const cur = $('[aria-current="page"]', appnav);
    if (cur && appnav.scrollWidth > appnav.clientWidth) appnav.scrollLeft = Math.max(0, cur.offsetLeft - 16);
    const fade = () => appnav.classList.toggle('has-more', appnav.scrollLeft + appnav.clientWidth < appnav.scrollWidth - 4);
    fade();
    appnav.addEventListener('scroll', fade, { passive: true });
    window.addEventListener('resize', fade);
  }

  /* Quick jump: Ctrl / Cmd + K opens a search over pages, posts and sections. */
  (function () {
    const items = Array.isArray(config.jump) ? config.jump : [];
    if (!items.length) return;
    const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let box, input, list, rows = [], sel = 0, open = false;
    function build() {
      box = document.createElement('div');
      box.className = 'qjump';
      box.hidden = true;
      box.innerHTML = '<div class="qjump__panel" role="dialog" aria-label="Quick jump"><input class="qjump__input" type="text" placeholder="Jump to a page or section…" autocomplete="off" spellcheck="false" aria-label="Jump to a page or section"><ul class="qjump__list"></ul></div>';
      document.body.appendChild(box);
      input = box.querySelector('.qjump__input');
      list = box.querySelector('.qjump__list');
      box.addEventListener('mousedown', e => { if (e.target === box) close(); });
      input.addEventListener('input', render);
      input.addEventListener('keydown', onKey);
    }
    function openJump() { if (!box) build(); open = true; box.hidden = false; input.value = ''; sel = 0; render(); input.focus(); }
    function close() { if (box) { open = false; box.hidden = true; } }
    function render() {
      const q = input.value.trim().toLowerCase();
      rows = (q ? items.filter(i => String(i.t).toLowerCase().includes(q)) : items).slice(0, 12);
      if (sel >= rows.length) sel = Math.max(0, rows.length - 1);
      list.innerHTML = rows.length
        ? rows.map((i, n) => '<li class="qjump__row' + (n === sel ? ' is-sel' : '') + '" data-n="' + n + '"><span>' + esc(i.t) + '</span><small>' + esc(i.h) + '</small></li>').join('')
        : '<li class="qjump__empty">Nothing matches</li>';
      $$('.qjump__row', list).forEach(el => {
        el.addEventListener('mousemove', () => { sel = +el.dataset.n; highlight(); });
        el.addEventListener('click', () => go(+el.dataset.n));
      });
    }
    function highlight() { Array.from(list.children).forEach((el, n) => el.classList && el.classList.toggle('is-sel', n === sel)); }
    function go(n) { const r = rows[n]; if (r) location.href = r.u; }
    function onKey(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(rows.length - 1, sel + 1); highlight(); vis(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); highlight(); vis(); }
      else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    }
    function vis() { const el = list.children[sel]; if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open ? close() : openJump(); }
    });
  })();

  /* ---------- SMTP provider presets (Preferences → Email) ---------- */
  (() => {
    const sel = $('.mail-preset');
    if (!sel) return;
    const field = sel.closest('.mail-preset-field');
    const hint = $('.mail-preset-hint');
    const providers = [
      { id: 'gmail', name: 'Gmail / Google Workspace', host: 'smtp.gmail.com', port: 587, sec: 'tls', note: 'Needs an App Password (turn on 2-step verification first), not your normal password.' },
      { id: 'm365', name: 'Microsoft 365', host: 'smtp.office365.com', port: 587, sec: 'tls', note: 'Use your full email and password. Some work accounts have to switch on SMTP AUTH first.' },
      { id: 'outlook', name: 'Outlook.com / Hotmail', host: 'smtp-mail.outlook.com', port: 587, sec: 'tls', note: 'Use an App Password if 2-step verification is on.' },
      { id: 'zoho', name: 'Zoho Mail', host: 'smtp.zoho.com', port: 587, sec: 'tls', note: 'On the EU or India regions use smtp.zoho.eu or smtp.zoho.in instead.' },
      { id: 'brevo', name: 'Brevo', host: 'smtp-relay.brevo.com', port: 587, sec: 'tls', note: 'Username is your Brevo login. The password is an SMTP key from your Brevo account.' },
      { id: 'sendgrid', name: 'SendGrid', host: 'smtp.sendgrid.net', port: 587, sec: 'tls', note: 'Username is the word apikey. The password is your API key.' },
      { id: 'mailgun', name: 'Mailgun', host: 'smtp.mailgun.org', port: 587, sec: 'tls', note: 'Use the SMTP username and password from your sending domain.' },
      { id: 'fastmail', name: 'Fastmail', host: 'smtp.fastmail.com', port: 465, sec: 'ssl', note: 'Needs an app password from your Fastmail settings.' },
      { id: 'icloud', name: 'iCloud Mail', host: 'smtp.mail.me.com', port: 587, sec: 'tls', note: 'Needs an app-specific password from your Apple account.' },
      { id: 'yahoo', name: 'Yahoo Mail', host: 'smtp.mail.yahoo.com', port: 465, sec: 'ssl', note: 'Needs an app password from your Yahoo account security settings.' }
    ];
    providers.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.name; sel.appendChild(o); });
    const other = document.createElement('option'); other.value = 'other'; other.textContent = 'Other (enter the details yourself)'; sel.appendChild(other);
    if (field) field.hidden = false;
    const set = (name, val) => { const el = document.querySelector('[name="' + name + '"]'); if (el) el.value = val; };
    const showHint = text => { if (hint) { hint.textContent = text || ''; hint.hidden = !text; } };
    sel.addEventListener('change', () => {
      const p = providers.find(x => x.id === sel.value);
      const smtp = document.querySelector('input[name="mail_method"][value="smtp"]');
      if (p) {
        if (smtp) smtp.checked = true;
        set('mail_smtpHost', p.host);
        set('mail_smtpPort', String(p.port));
        set('mail_smtpSecure', p.sec);
        showHint(p.note);
      } else {
        if (sel.value === 'other' && smtp) smtp.checked = true;
        showHint('');
      }
    });
  })();

  window.Teeny = { config, api, toast, openPicker, uploadFiles, $, $$ };
})();
