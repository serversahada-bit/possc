// Builder script injected into the iframe for interactive canvas editing
export const builderScript = `
<script>
(function() {
  let selectedEl = null;
  let hoverEl = null;
  let dragEl = null;
  let dragPlaceholder = null;

  const style = document.createElement('style');
  style.id = 'builder-styles';
  style.textContent = \`
    * { cursor: default; }
    [data-b-hover] {
      outline: 2px dashed #a78bfa !important;
      outline-offset: 2px;
      cursor: pointer;
    }
    [data-b-sel] {
      outline: 2px solid #7c3aed !important;
      outline-offset: 2px;
    }
    [data-b-sel]::before {
      content: attr(data-b-label);
      position: absolute;
      top: -22px; left: -2px;
      background: #7c3aed;
      color: white;
      font-size: 10px;
      padding: 1px 8px;
      border-radius: 4px 4px 0 0;
      font-family: ui-monospace, monospace;
      pointer-events: none;
      z-index: 10000;
      white-space: nowrap;
    }
    .b-toolbar {
      position: absolute;
      top: -22px;
      right: -2px;
      display: flex;
      gap: 2px;
      z-index: 10001;
    }
    .b-toolbar button {
      width: 22px; height: 22px;
      display: flex; align-items: center; justify-content: center;
      background: #7c3aed;
      border: none;
      border-radius: 3px;
      font-size: 11px;
      cursor: pointer;
      color: white;
      line-height: 1;
      padding: 0;
    }
    .b-toolbar button:hover { background: #6d28d9; }
    .b-toolbar .b-del:hover { background: #dc2626; }
    [contenteditable=true] {
      outline: 2px solid #2563eb !important;
      outline-offset: 2px;
      cursor: text;
    }
    .b-drag-placeholder {
      border: 2px dashed #7c3aed;
      background: rgba(124,58,237,0.05);
      border-radius: 4px;
      min-height: 40px;
      margin: 4px 0;
      transition: all 0.2s;
    }
    .b-dragging { opacity: 0.4; pointer-events: none; }
    [data-b-sel] .b-handle {
      position: absolute;
      left: -24px; top: 50%;
      transform: translateY(-50%);
      width: 18px; height: 18px;
      background: #7c3aed;
      border-radius: 3px;
      cursor: grab;
      display: flex; align-items: center; justify-content: center;
      font-size: 10px; color: white;
      z-index: 10001;
    }
    .b-handle:active { cursor: grabbing; }
    .b-add-child {
      position: absolute;
      bottom: 4px; left: 50%;
      transform: translateX(-50%);
      width: 28px; height: 28px;
      background: #7c3aed;
      border: 2px solid white;
      border-radius: 50%;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; color: white;
      z-index: 10001;
      box-shadow: 0 2px 8px rgba(124,58,237,0.4);
      transition: all 0.15s;
    }
    .b-add-child:hover { background: #6d28d9; transform: translateX(-50%) scale(1.15); }
    .b-empty-container {
      min-height: 60px;
      border: 2px dashed #d1d5db;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #9ca3af;
      font-size: 12px;
      font-family: sans-serif;
    }
    .b-insert-mode {
      outline: 2px dashed #7c3aed !important;
      outline-offset: 2px;
      background: rgba(124,58,237,0.03) !important;
    }
  \`;
  document.head.appendChild(style);

  function idx() {
    document.body.querySelectorAll('*:not(.b-toolbar):not(.b-toolbar *)').forEach((el, i) => {
      el.setAttribute('data-b-i', i);
      if (!el.style.position || el.style.position === 'static') {
        el.style.position = 'relative';
      }
    });
  }
  idx();

  const containerTags = ['div','section','main','article','aside','nav','header','footer','ul','ol','form','fieldset'];
  function isContainer(el) {
    return containerTags.includes(el.tagName.toLowerCase());
  }

  // Mark empty containers
  function markEmpty() {
    document.body.querySelectorAll(containerTags.join(',')).forEach(el => {
      if (!el.children.length && !el.textContent.trim() && !el.classList.contains('b-toolbar')) {
        el.classList.add('b-empty-container');
        if (!el.dataset.emptyLabel) {
          el.dataset.emptyLabel = '1';
          el.textContent = '+ Tambah widget di sini';
        }
      }
    });
  }
  markEmpty();

  function clear() {
    if (selectedEl) {
      selectedEl.removeAttribute('data-b-sel');
      selectedEl.removeAttribute('data-b-label');
      selectedEl.querySelectorAll('.b-toolbar,.b-handle,.b-add-child').forEach(t => t.remove());
    }
    selectedEl = null;
  }

  function getStyles(el) {
    const cs = window.getComputedStyle(el);
    return {
      color: cs.color,
      backgroundColor: cs.backgroundColor,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      fontFamily: cs.fontFamily,
      textAlign: cs.textAlign,
      lineHeight: cs.lineHeight,
      letterSpacing: cs.letterSpacing,
      marginTop: cs.marginTop, marginRight: cs.marginRight,
      marginBottom: cs.marginBottom, marginLeft: cs.marginLeft,
      paddingTop: cs.paddingTop, paddingRight: cs.paddingRight,
      paddingBottom: cs.paddingBottom, paddingLeft: cs.paddingLeft,
      borderWidth: cs.borderWidth,
      borderColor: cs.borderColor,
      borderStyle: cs.borderStyle,
      borderRadius: cs.borderRadius,
      width: cs.width, height: cs.height,
      opacity: cs.opacity,
      display: cs.display,
      textDecoration: cs.textDecoration,
      textTransform: cs.textTransform,
    };
  }

  function select(el) {
    clear();
    selectedEl = el;
    const tag = el.tagName.toLowerCase();
    const cls = el.className ? '.' + el.className.split(' ')[0] : '';
    el.setAttribute('data-b-sel', '');
    el.setAttribute('data-b-label', '<' + tag + '>' + (cls || ''));

    // Ekstrak teks SEBELUM elemen toolbar disisipkan agar teks murni tidak tercampur icon
    const cleanText = el.textContent.trim().slice(0, 80);

    const tb = document.createElement('div');
    tb.className = 'b-toolbar';
    tb.innerHTML = '<button class="b-edit" title="Edit teks">✎</button>'
      + '<button class="b-dup" title="Duplikat">⧉</button>'
      + '<button class="b-up" title="Pindah atas">↑</button>'
      + '<button class="b-down" title="Pindah bawah">↓</button>'
      + '<button class="b-del" title="Hapus">✕</button>';
    el.appendChild(tb);

    // Drag handle
    const handle = document.createElement('div');
    handle.className = 'b-handle';
    handle.innerHTML = '⠿';
    handle.draggable = true;
    handle.addEventListener('dragstart', function(e) {
      dragEl = el;
      el.classList.add('b-dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    el.appendChild(handle);

    // Add child button for containers
    if (isContainer(el)) {
      const addBtn = document.createElement('div');
      addBtn.className = 'b-add-child';
      addBtn.innerHTML = '+';
      addBtn.title = 'Tambah widget ke dalam container ini';
      addBtn.onclick = function(e) {
        e.stopPropagation();
        notify({ type: 'b-request-widget', idx: parseInt(el.getAttribute('data-b-i') || '0'), tag: el.tagName.toLowerCase() });
      };
      el.appendChild(addBtn);
    }

    // Edit
    tb.querySelector('.b-edit').onclick = function(e) {
      e.stopPropagation();
      el.contentEditable = 'true';
      el.focus();
      // Select all text
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      el.onblur = function() {
        el.contentEditable = 'false';
        el.onblur = null;
        sendUpdate();
      };
    };

    // Duplicate
    tb.querySelector('.b-dup').onclick = function(e) {
      e.stopPropagation();
      const c = el.cloneNode(true);
      c.removeAttribute('data-b-sel');
      c.removeAttribute('data-b-label');
      c.querySelectorAll('.b-toolbar,.b-handle').forEach(t => t.remove());
      el.parentNode.insertBefore(c, el.nextSibling);
      idx();
      sendUpdate();
    };

    // Move up
    tb.querySelector('.b-up').onclick = function(e) {
      e.stopPropagation();
      const prev = el.previousElementSibling;
      if (prev && !prev.classList.contains('b-toolbar')) {
        el.parentNode.insertBefore(el, prev);
        idx();
        sendUpdate();
      }
    };

    // Move down
    tb.querySelector('.b-down').onclick = function(e) {
      e.stopPropagation();
      const next = el.nextElementSibling;
      if (next && !next.classList.contains('b-toolbar')) {
        el.parentNode.insertBefore(next, el);
        idx();
        sendUpdate();
      }
    };

    // Delete
    tb.querySelector('.b-del').onclick = function(e) {
      e.stopPropagation();
      el.remove();
      selectedEl = null;
      sendUpdate();
      notify({ type: 'b-deselect' });
    };

    notify({
      type: 'b-select',
      tag: tag,
      text: cleanText,
      styles: getStyles(el),
      attrs: {
        src: el.getAttribute('src') || '',
        alt: el.getAttribute('alt') || '',
        href: el.getAttribute('href') || ''
      },
      html: el.innerHTML,
      idx: parseInt(el.getAttribute('data-b-i') || '0')
    });
  }

  function cleanClone() {
    const c = document.documentElement.cloneNode(true);
    c.querySelectorAll('[data-b-i]').forEach(e => e.removeAttribute('data-b-i'));
    c.querySelectorAll('[data-b-sel]').forEach(e => {
      e.removeAttribute('data-b-sel');
      e.removeAttribute('data-b-label');
    });
    c.querySelectorAll('[data-b-hover]').forEach(e => e.removeAttribute('data-b-hover'));
    c.querySelectorAll('.b-toolbar,.b-handle,.b-drag-placeholder,.b-add-child').forEach(e => e.remove());
    c.querySelectorAll('[contenteditable]').forEach(e => e.removeAttribute('contenteditable'));
    c.querySelectorAll('[draggable]').forEach(e => e.removeAttribute('draggable'));
    c.querySelectorAll('.b-empty-container').forEach(e => {
      e.classList.remove('b-empty-container');
      if (e.dataset.emptyLabel) {
        e.textContent = '';
        delete e.dataset.emptyLabel;
      }
    });
    c.querySelectorAll('.b-insert-mode').forEach(e => e.classList.remove('b-insert-mode'));
    // Remove builder styles and script
    const bs = c.querySelector('#builder-styles');
    if (bs) bs.remove();
    c.querySelectorAll('script').forEach(s => {
      if (s.textContent.includes('data-b-i')) s.remove();
    });
    // Clean empty style attrs
    c.querySelectorAll('[style=""]').forEach(e => e.removeAttribute('style'));
    return c;
  }

  function sendUpdate() {
    const c = cleanClone();
    notify({ type: 'b-update', html: '<!DOCTYPE html>\\n' + c.outerHTML });
  }

  function notify(data) {
    window.parent.postMessage(data, '*');
  }

  // Click
  document.body.addEventListener('click', function(e) {
    if (e.target.closest('.b-toolbar')) return;
    e.preventDefault();
    e.stopPropagation();
    const t = e.target.closest('[data-b-i]');
    if (t) select(t);
  });

  // Prevent form submission in builder
  document.body.addEventListener('submit', function(e) {
    e.preventDefault();
  });

  // Double click = edit
  document.body.addEventListener('dblclick', function(e) {
    if (e.target.closest('.b-toolbar')) return;
    e.preventDefault();
    const t = e.target.closest('[data-b-i]');
    if (t) {
      select(t);
      t.contentEditable = 'true';
      t.focus();
      t.onblur = function() {
        t.contentEditable = 'false';
        t.onblur = null;
        sendUpdate();
      };
    }
  });

  // Hover
  document.body.addEventListener('mouseover', function(e) {
    const t = e.target.closest('[data-b-i]');
    if (hoverEl && hoverEl !== t) hoverEl.removeAttribute('data-b-hover');
    if (t && t !== selectedEl && !t.closest('.b-toolbar')) {
      t.setAttribute('data-b-hover', '');
      hoverEl = t;
    }
  });
  document.body.addEventListener('mouseout', function(e) {
    if (hoverEl) { hoverEl.removeAttribute('data-b-hover'); hoverEl = null; }
  });

  // Drag reorder
  document.body.addEventListener('dragover', function(e) {
    if (!dragEl) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const t = e.target.closest('[data-b-i]');
    if (t && t !== dragEl && !t.contains(dragEl)) {
      const rect = t.getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      if (!dragPlaceholder) {
        dragPlaceholder = document.createElement('div');
        dragPlaceholder.className = 'b-drag-placeholder';
      }
      if (e.clientY < mid) {
        t.parentNode.insertBefore(dragPlaceholder, t);
      } else {
        t.parentNode.insertBefore(dragPlaceholder, t.nextSibling);
      }
    }
  });

  document.body.addEventListener('drop', function(e) {
    e.preventDefault();
    if (dragEl && dragPlaceholder && dragPlaceholder.parentNode) {
      dragPlaceholder.parentNode.insertBefore(dragEl, dragPlaceholder);
      dragPlaceholder.remove();
      dragEl.classList.remove('b-dragging');
      dragEl = null;
      dragPlaceholder = null;
      idx();
      sendUpdate();
    }
  });

  document.body.addEventListener('dragend', function() {
    if (dragEl) dragEl.classList.remove('b-dragging');
    if (dragPlaceholder && dragPlaceholder.parentNode) dragPlaceholder.remove();
    dragEl = null;
    dragPlaceholder = null;
  });

  // Listen for parent commands
  window.addEventListener('message', function(e) {
    const d = e.data;
    if (!d || !d.type) return;

    if (d.type === 'b-set-style' && selectedEl) {
      if (d.prop === 'textAlign' && ['A', 'IMG', 'SPAN'].includes(selectedEl.tagName)) {
        if (selectedEl.parentElement) {
          selectedEl.parentElement.style.textAlign = d.value;
        } else {
          selectedEl.style.textAlign = d.value;
        }
      } else {
        selectedEl.style[d.prop] = d.value;
      }
      sendUpdate();
      // Re-send selection with updated styles
      const cleanTextForUpdate = selectedEl.cloneNode(true);
      cleanTextForUpdate.querySelectorAll('.b-toolbar,.b-handle,.b-add-child').forEach(t => t.remove());

      notify({
        type: 'b-select',
        tag: selectedEl.tagName.toLowerCase(),
        text: cleanTextForUpdate.textContent.trim().slice(0, 80),
        styles: getStyles(selectedEl),
        html: selectedEl.innerHTML,
        idx: parseInt(selectedEl.getAttribute('data-b-i') || '0')
      });
    }

    if (d.type === 'b-set-text' && selectedEl) {
      const el = selectedEl;
      // Hapus elemen UI builder bawaan (toolbar, handle)
      el.querySelectorAll('.b-toolbar,.b-handle,.b-add-child').forEach(t => t.remove());
      
      // Timpa semua isi teksnya
      el.textContent = d.value;
      
      sendUpdate();
      // Panggil ulang select agar toolbar kembali muncul
      select(el);
    }

    if (d.type === 'b-set-attr' && selectedEl) {
      selectedEl.setAttribute(d.prop, d.value);
      sendUpdate();
      // Re-send selection with updated attrs
      const cleanTextForUpdate = selectedEl.cloneNode(true);
      cleanTextForUpdate.querySelectorAll('.b-toolbar,.b-handle,.b-add-child').forEach(t => t.remove());

      notify({
        type: 'b-select',
        tag: selectedEl.tagName.toLowerCase(),
        text: cleanTextForUpdate.textContent.trim().slice(0, 80),
        styles: getStyles(selectedEl),
        attrs: {
          src: selectedEl.getAttribute('src') || '',
          alt: selectedEl.getAttribute('alt') || '',
          href: selectedEl.getAttribute('href') || ''
        },
        html: selectedEl.innerHTML,
        idx: parseInt(selectedEl.getAttribute('data-b-i') || '0')
      });
    }

    if (d.type === 'b-select-idx') {
      const el = document.querySelector('[data-b-i="' + d.idx + '"]');
      if (el) select(el);
    }

    if (d.type === 'b-delete') {
      if (selectedEl) {
        selectedEl.remove();
        selectedEl = null;
        sendUpdate();
        notify({ type: 'b-deselect' });
      }
    }

    if (d.type === 'b-duplicate') {
      if (selectedEl) {
        const c = selectedEl.cloneNode(true);
        c.removeAttribute('data-b-sel');
        c.removeAttribute('data-b-label');
        c.querySelectorAll('.b-toolbar,.b-handle,.b-add-child').forEach(t => t.remove());
        selectedEl.parentNode.insertBefore(c, selectedEl.nextSibling);
        idx();
        markEmpty();
        sendUpdate();
      }
    }

    if (d.type === 'b-insert-child') {
      const container = document.querySelector('[data-b-i="' + d.idx + '"]');
      if (container) {
        // Clear empty label if present
        if (container.classList.contains('b-empty-container')) {
          container.classList.remove('b-empty-container');
          container.textContent = '';
          delete container.dataset.emptyLabel;
        }
        container.classList.remove('b-insert-mode');
        // Insert HTML
        const temp = document.createElement('div');
        temp.innerHTML = d.html;
        while (temp.firstChild) {
          container.appendChild(temp.firstChild);
        }
        idx();
        markEmpty();
        sendUpdate();
        select(container);
      }
    }

    if (d.type === 'b-highlight-container') {
      const container = document.querySelector('[data-b-i="' + d.idx + '"]');
      if (container) container.classList.add('b-insert-mode');
    }

    if (d.type === 'b-cancel-insert') {
      document.querySelectorAll('.b-insert-mode').forEach(e => e.classList.remove('b-insert-mode'));
    }
  });
})();
<\/script>`;
