(() => {
  'use strict';
  // Keep real anchors and their native navigation. No popup or assumed host API.
  let pending = 0, returnFocus = null;
  const esc = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function clearHint() {
    clearTimeout(pending);
    document.querySelector('#externalLinkHint')?.remove();
  }
  function closeHelp() {
    const dialog = document.querySelector('#externalLinkDialog');
    if (dialog) { dialog.close(); dialog.remove(); }
    if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    returnFocus = null;
  }
  function showHelp(href, label, trigger) {
    clearHint();
    closeHelp();
    returnFocus = trigger;
    const dialog = document.createElement('dialog');
    dialog.id = 'externalLinkDialog';
    dialog.className = 'external-link-dialog';
    dialog.setAttribute('aria-labelledby', 'externalLinkTitle');
    dialog.innerHTML = `<header><h2 id="externalLinkTitle">${esc(label || '開啟連結')}</h2><button type="button" data-link-close aria-label="關閉連結視窗">×</button></header>
      <p>可選擇在目前視窗或新視窗開啟。若仍無反應，可長按下方連結，或複製網址到 Safari／Chrome。</p>
      <p class="external-link-domain">${esc(new URL(href).hostname)}</p>
      <div class="external-link-actions"><a href="${esc(href)}" target="_top" rel="noopener noreferrer">在目前視窗開啟</a><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">在新視窗開啟</a><button type="button" data-link-copy>複製連結</button></div>
      <label for="externalLinkAddress">連結網址</label><textarea id="externalLinkAddress" readonly rows="4" spellcheck="false">${esc(href)}</textarea>
      <p data-link-status role="status">連結支援長按選單。</p>`;
    document.body.append(dialog);
    dialog.addEventListener('keydown', event => event.stopPropagation());
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeHelp(); });
    dialog.querySelector('[data-link-close]').addEventListener('click', closeHelp);
    dialog.querySelector('[data-link-copy]').addEventListener('click', async () => {
      const input = dialog.querySelector('textarea');
      let copied = false;
      try { await navigator.clipboard.writeText(href); copied = true; }
      catch (_) { input.focus(); input.select(); input.setSelectionRange(0, input.value.length); try { copied = document.execCommand('copy'); } catch (_) {} }
      dialog.querySelector('[data-link-status]').textContent = copied ? '已複製。請到 Safari 或 Chrome 貼上開啟。' : '請長按下方網址，選擇全選與複製。';
    });
    dialog.showModal();
  }
  function offerHelp(href, label, trigger) {
    if (!trigger.isConnected || document.visibilityState === 'hidden') return;
    const hint = document.createElement('div');
    hint.id = 'externalLinkHint';
    hint.className = 'external-link-hint';
    hint.innerHTML = '<button type="button" data-link-help>連結未開啟？</button><button type="button" data-link-dismiss aria-label="關閉連結提示">×</button>';
    hint.querySelector('[data-link-help]').addEventListener('click', () => showHelp(href, label, trigger));
    hint.querySelector('[data-link-dismiss]').addEventListener('click', clearHint);
    document.body.append(hint);
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest?.('a[href]');
    if (!anchor || anchor.hasAttribute('download') || anchor.closest('#externalLinkDialog')) return;
    let url;
    try { url = new URL(anchor.href, document.baseURI); } catch (_) { return; }
    if (!/^https?:$/.test(url.protocol) || url.origin === location.origin) return;
    clearHint();
    pending = setTimeout(() => offerHelp(url.href, anchor.textContent.replace(/\s*↗\s*$/, '').trim(), anchor), 1800);
  });
  window.addEventListener('pagehide', clearHint);
  window.addEventListener('popstate', clearHint);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') clearHint(); });
})();
