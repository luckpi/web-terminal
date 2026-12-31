const tabsEl = document.getElementById('tabs');
const terminalArea = document.getElementById('terminal-area');
const tabs = [];
let activeTabId = null;
let currentGroup = ['pty', 'tmux', 'all'].includes(localStorage.getItem('webterm-group'))
  ? localStorage.getItem('webterm-group') : 'all';
let tmuxAvailable = false;
let ctrlArmed = false;
let altArmed = false;
let shiftArmed = false;
let ctrlBtn = null;
let altBtn = null;
let shiftBtn = null;

const i18n = {
  zh: {
    newTerminal: '新建终端',
    closeTerminal: '关闭终端',
    closeAll: '终止所有会话',
    closeGroup: '关闭当前分组',
    sessions: '会话',
    refresh: '刷新',
    confirmCloseTmux: '结束此 tmux 会话及其中运行的程序？此操作不是断开连接。',
    confirmCloseGroup: '关闭当前分组？PTY 和本项目 tmux 会话会结束；外部 tmux 会话只断开网页连接。',
    detach: '断开网页连接，保留原有 tmux 会话',
    tmuxUnavailable: 'tmux 后端不可用，请启动 web-terminal-tmux.service。',
    connectionError: '连接失败',
    closeError: '关闭会话失败，请重试。',
    renameError: '重命名失败，请检查名称后重试。',
    inputBusy: '粘贴内容过大或连接拥塞，本次输入未发送；请分批输入。',
    settings: '设置',
    terminalSettings: '终端设置',
    general: '常规',
    language: '语言',
    theme: '主题',
    themePreset: '主题预设',
    background: '背景色',
    foreground: '前景色',
    cursor: '光标颜色',
    cursorBlink: '光标闪烁',
    cursorStyle: '光标样式',
    block: '块状',
    bar: '竖线',
    underline: '下划线',
    font: '字体',
    fontSize: '字体大小',
    fontFamily: '字体',
    fontWeight: '字体粗细',
    lineHeight: '行高',
    letterSpacing: '字间距',
    tabWidth: 'Tab 宽度',
    scrollback: '滚动缓冲',
    input: '输入',
    copyOnSelect: '选中即复制',
    rightClickPaste: '右键粘贴',
    pasteHint: '右键粘贴需要 HTTPS 或浏览器剪贴板权限',
    connection: '连接',
    autoReconnect: '自动重连',
    reconnectInterval: '重连间隔 (ms)',
    keepaliveInterval: '保活间隔 (ms)',
    session: '新会话',
    sessionTerm: '终端类型',
    sessionColorterm: '彩色模式',
    autoFit: '自动适应窗口',
    termCols: '列数',
    termRows: '行数',
    sessionHint: '只影响新创建的会话',
    apply: '应用',
    cancel: '取消',
    reset: '重置',
    custom: '自定义',
    close: '终止会话',
    renameTerminal: '重命名终端',
    search: '搜索',
    connecting: '正在连接', connected: '已连接', reconnecting: '正在重连',
    disconnected: '连接已断开', ended: '会话已结束', error: '连接失败',
    retry: '立即重连', createAgain: '新建终端', idle: '未选择终端',
    closeConfirm: '终止会话「{name}」？该会话中的运行任务也会结束。关闭浏览器页面可保留任务。',
    closeAllConfirm: '终止全部 {count} 个会话？这些会话中的运行任务也会结束。',
    maxSessions: '会话数量已达上限，请先终止不再使用的会话。',
    spawnFailed: '无法启动终端，请检查服务端的 shell 与工作目录配置。',
    invalidSession: '会话 ID 无效，请新建终端。', unknownError: '服务器拒绝了连接，请重试。',
    closeFailed: '终止失败，会话仍保留在列表中，请重试。',
    loadFailed: '无法加载会话列表，请检查网络后重试。', reload: '重新加载',
    clipboardFailed: '无法访问剪贴板，请检查浏览器权限或使用系统粘贴。',
    attempt: '第 {count} 次', dimensions: '{cols} 列 × {rows} 行'
  },
  en: {
    newTerminal: 'New Terminal',
    closeTerminal: 'Close Terminal',
    closeAll: 'Terminate all sessions',
    closeGroup: 'Close Group',
    sessions: 'Sessions',
    refresh: 'Refresh',
    confirmCloseTmux: 'End this tmux session and its running programs? This is not a detach.',
    confirmCloseGroup: 'Close this group? PTY and managed tmux sessions will end; external tmux sessions will only be detached.',
    detach: 'Disconnect from the web without ending the external tmux session',
    tmuxUnavailable: 'tmux backend unavailable. Start web-terminal-tmux.service.',
    connectionError: 'Connection failed',
    closeError: 'Failed to close session. Please retry.',
    renameError: 'Failed to rename session. Check the name and retry.',
    inputBusy: 'Paste is too large or the connection is congested. Input was not sent; use smaller batches.',
    settings: 'Settings',
    terminalSettings: 'Terminal Settings',
    general: 'General',
    language: 'Language',
    theme: 'Theme',
    themePreset: 'Theme preset',
    background: 'Background',
    foreground: 'Foreground',
    cursor: 'Cursor',
    cursorBlink: 'Cursor blink',
    cursorStyle: 'Cursor style',
    block: 'Block',
    bar: 'Bar',
    underline: 'Underline',
    font: 'Font',
    fontSize: 'Font size',
    fontFamily: 'Font family',
    fontWeight: 'Font weight',
    lineHeight: 'Line height',
    letterSpacing: 'Letter spacing',
    tabWidth: 'Tab width',
    scrollback: 'Scrollback',
    input: 'Input',
    copyOnSelect: 'Copy on select',
    rightClickPaste: 'Right-click paste',
    pasteHint: 'Right-click paste requires HTTPS or clipboard permission',
    connection: 'Connection',
    autoReconnect: 'Auto reconnect',
    reconnectInterval: 'Reconnect interval (ms)',
    keepaliveInterval: 'Keepalive interval (ms)',
    session: 'New session',
    sessionTerm: 'Terminal type',
    sessionColorterm: 'Color mode',
    autoFit: 'Auto fit to window',
    termCols: 'Columns',
    termRows: 'Rows',
    sessionHint: 'Only affects newly created sessions',
    apply: 'Apply',
    cancel: 'Cancel',
    reset: 'Reset',
    custom: 'Custom',
    close: 'Terminate session',
    renameTerminal: 'Rename terminal',
    search: 'Search',
    connecting: 'Connecting', connected: 'Connected', reconnecting: 'Reconnecting',
    disconnected: 'Disconnected', ended: 'Session ended', error: 'Connection failed',
    retry: 'Reconnect now', createAgain: 'New terminal', idle: 'No terminal selected',
    closeConfirm: 'Terminate “{name}”? Running tasks in this session will also end. Close the browser page to keep tasks running.',
    closeAllConfirm: 'Terminate all {count} sessions? Running tasks in these sessions will also end.',
    maxSessions: 'Session limit reached. Terminate an unused session first.',
    spawnFailed: 'Unable to start terminal. Check the server shell and working directory.',
    invalidSession: 'Invalid session ID. Create a new terminal.', unknownError: 'The server rejected the connection. Please retry.',
    closeFailed: 'Termination failed. The session remains listed; please retry.',
    loadFailed: 'Unable to load sessions. Check your connection and retry.', reload: 'Reload',
    clipboardFailed: 'Clipboard unavailable. Check browser permissions or use system paste.',
    attempt: 'Attempt {count}', dimensions: '{cols} cols × {rows} rows'
  }
};

function t(key) {
  const lang = currentSettings.language || 'zh';
  if (i18n[lang] && i18n[lang][key]) return i18n[lang][key];
  if (i18n.en && i18n.en[key]) return i18n.en[key];
  return key;
}

function updateI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  const settingsBtn = document.getElementById('settings-btn');
  if (settingsBtn) settingsBtn.textContent = t('settings');
  renderStatus();
  const closeAll = document.getElementById('close-all-btn');
  if (closeAll) closeAll.textContent = t('closeGroup');
  tabs.forEach(tab => {
    const close = tab.tabEl.querySelector('.close');
    if (close) {
      close.title = t(tab.managed === false ? 'detach' : 'close');
      close.setAttribute('aria-label', close.title);
    }
  });
  updateGroups();
}

const themePresets = {
  Default: { background: '#1e1e1e', foreground: '#d4d4d4', cursor: '#d4d4d4', selectionBackground: '#264f78' },
  Dracula: { background: '#282a36', foreground: '#f8f8f2', cursor: '#f8f8f2', selectionBackground: '#44475a' },
  'Solarized Dark': { background: '#002b36', foreground: '#839496', cursor: '#93a1a1', selectionBackground: '#073642' },
  'Solarized Light': { background: '#fdf6e3', foreground: '#657b83', cursor: '#586e75', selectionBackground: '#eee8d5' },
  'One Dark': { background: '#282c34', foreground: '#abb2bf', cursor: '#abb2bf', selectionBackground: '#3e4451' },
  Monokai: { background: '#272822', foreground: '#f8f8f2', cursor: '#f8f8f2', selectionBackground: '#49483e' }
};

const defaultLanguage = (navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en';

const defaultSettings = {
  language: defaultLanguage,
  theme: 'Default',
  fontSize: 14,
  fontFamily: 'Menlo, Monaco, "Courier New", monospace, Consolas, "Liberation Mono"',
  fontWeight: 'normal',
  lineHeight: 1,
  letterSpacing: 0,
  tabStopWidth: 8,
  background: '#1e1e1e',
  foreground: '#d4d4d4',
  cursor: '#d4d4d4',
  selectionBackground: '#264f78',
  cursorStyle: 'block',
  cursorBlink: true,
  scrollback: 10000,
  copyOnSelect: true,
  rightClickPaste: false,
  autoReconnect: true,
  reconnectInterval: 3000,
  keepaliveInterval: 30000,
  term: 'xterm-256color',
  colorterm: 'truecolor',
  autoFit: true,
  termCols: 80,
  termRows: 24
};

function isTouchMobile() {
  return window.matchMedia('(pointer: coarse)').matches;
}

function getSettingsKey() {
  return isTouchMobile() ? 'webterm-settings-mobile' : 'webterm-settings';
}

const mobileDefaults = {
  fontSize: 13,
  scrollback: 5000
};

function loadSettings() {
  const base = isTouchMobile() ? { ...defaultSettings, ...mobileDefaults } : { ...defaultSettings };
  try {
    const saved = JSON.parse(localStorage.getItem(getSettingsKey()));
    if (saved) return { ...base, ...saved };
  } catch (e) {}
  return base;
}

let currentSettings = loadSettings();

function saveSettings() {
  localStorage.setItem(getSettingsKey(), JSON.stringify(currentSettings));
}

function getTabTitle(sessionId, fallback = '') {
  return fallback || sessionId.replace(/^tmux_/, '').slice(0, 8);
}

function updateActiveTitle() {
  const tab = tabs.find(tab => tab.id === activeTabId);
  const title = tab ? tab.title : 'Web Terminal';
  const heading = document.getElementById('terminal-title');
  if (heading) {
    heading.textContent = title;
    heading.title = title;
  }
  document.title = tab ? `${title} — Web Terminal` : 'Web Terminal';
}

function updateTabTitle(tab) {
  tab.title = getTabTitle(tab.id, tab.name || tab.terminalTitle);
  if (!tab.titleEl.isContentEditable) tab.titleEl.textContent = tab.title;
  tab.tabEl.title = tab.title;
  const close = tab.tabEl.querySelector('.close');
  if (close) close.title = t(tab.managed === false ? 'detach' : 'close');
  if (tab.id === activeTabId) updateActiveTitle();
}

function applySessionMetadata(tab, metadata) {
  if (typeof metadata.name === 'string') tab.name = metadata.name;
  if (typeof metadata.managed === 'boolean') tab.managed = metadata.managed;
  if (typeof metadata.owner === 'string') tab.owner = metadata.owner;
  updateTabTitle(tab);
}

function getThemeObject() {
  return {
    background: currentSettings.background,
    foreground: currentSettings.foreground,
    cursor: currentSettings.cursor,
    selectionBackground: currentSettings.selectionBackground
  };
}

function getTerminalOptions() {
  const cols = parseInt(currentSettings.termCols, 10) || 80;
  const rows = parseInt(currentSettings.termRows, 10) || 24;
  const opts = {
    fontSize: currentSettings.fontSize,
    fontFamily: currentSettings.fontFamily,
    fontWeight: currentSettings.fontWeight,
    lineHeight: currentSettings.lineHeight,
    letterSpacing: currentSettings.letterSpacing,
    tabStopWidth: currentSettings.tabStopWidth,
    theme: getThemeObject(),
    scrollback: currentSettings.scrollback
  };
  if (!currentSettings.autoFit) {
    if (cols > 0) opts.cols = cols;
    if (rows > 0) opts.rows = rows;
  }
  return opts;
}

function applyTerminalSettings() {
  tabs.forEach(t => {
    if (!t.term) return;  // lazily-created tabs have no terminal yet
    const opts = t.term.options;
    opts.cursorBlink = currentSettings.cursorBlink;
    opts.fontSize = currentSettings.fontSize;
    opts.fontFamily = currentSettings.fontFamily;
    opts.fontWeight = currentSettings.fontWeight;
    opts.lineHeight = currentSettings.lineHeight;
    opts.letterSpacing = currentSettings.letterSpacing;
    opts.tabStopWidth = currentSettings.tabStopWidth;
    opts.theme = getThemeObject();
    opts.cursorStyle = currentSettings.cursorStyle;
    opts.scrollback = currentSettings.scrollback;
    if (t.id === activeTabId) applyTabSize(t);
    try { t.term.refresh(0, t.term.rows - 1); } catch (e) {}
  });
  const active = tabs.find(t => t.id === activeTabId);
  if (active && active.term) {
    active.term.focus();
  }
}

function applyTabSize(tab) {
  if (!tab || !tab.term) return;
  const term = tab.term;
  const buffer = term.buffer && term.buffer.active;
  const distanceFromBottom = buffer ? Math.max(0, buffer.baseY - buffer.viewportY) : 0;
  const followOutput = distanceFromBottom <= term.rows;
  const previousCols = term.cols;
  const previousRows = term.rows;
  if (currentSettings.autoFit) {
    try { tab.fitAddon.fit(); } catch (e) {}
  } else {
    const cols = parseInt(currentSettings.termCols, 10) || 80;
    const rows = parseInt(currentSettings.termRows, 10) || 24;
    if (term.cols === cols && term.rows === rows) return;
    try { term.resize(cols, rows); } catch (e) {}
  }
  // Reflow keeps an absolute viewport line when the user is even one row
  // above the bottom. Narrowing can then turn that tiny offset into hundreds
  // of wrapped lines to scroll through. Treat positions within one screen of
  // the bottom as still following output and pin them back to the newest row.
  if (followOutput && (term.cols !== previousCols || term.rows !== previousRows)) {
    // xterm updates buffer dimensions before its scrollable DOM area catches
    // up. During that interval scrollToBottom() is clamped to the old maximum,
    // so retry briefly until the viewport can actually reach the newest row.
    const pinToBottom = (attempts = 12) => {
      try { term.scrollToBottom(); } catch (e) {}
      const activeBuffer = term.buffer && term.buffer.active;
      if (!activeBuffer || activeBuffer.viewportY === activeBuffer.baseY || attempts <= 0) return;
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => pinToBottom(attempts - 1));
      } else {
        setTimeout(() => pinToBottom(attempts - 1), 16);
      }
    };
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => pinToBottom());
    } else {
      setTimeout(() => pinToBottom(), 0);
    }
  }
}

// How long a resume-triggered probe waits for a pong before treating the
// socket as dead. Half-open sockets (the OS or NAT dropped the connection
// while the page was backgrounded) otherwise take minutes of TCP
// retransmission timeouts to detect, which is what makes restoring the
// terminal feel slow.
const RESUME_PROBE_MS = 4000;

function probeConnection(tab, timeout = 10000) {
  if (!tab.ws || tab.ws.readyState !== WebSocket.OPEN) return;
  if (tab.awaitingPong) {
    // The previous ping was never answered: the socket is half-open.
    // Reconnect immediately rather than waiting for TCP to give up.
    reconnectTab(tab);
    return;
  }
  tab.awaitingPong = true;
  try { tab.ws.send(JSON.stringify({ type: 'ping' })); } catch (e) {}
  if (tab.probeTimer) clearTimeout(tab.probeTimer);
  tab.probeTimer = setTimeout(() => {
    tab.probeTimer = null;
    if (tab.awaitingPong && tab.ws && tab.ws.readyState === WebSocket.OPEN && !tab.intentionalClose) {
      reconnectTab(tab);
    }
  }, timeout);
}

function scheduleTerminalRefresh(tab) {
  if (!tab || !tab.term || tab.id !== activeTabId || document.hidden || tab.refreshTimer) return;
  tab.refreshTimer = setTimeout(() => {
    tab.refreshTimer = null;
    if (tab.term && tab.id === activeTabId && !document.hidden) {
      tab.term.refresh(0, tab.term.rows - 1);
    }
  }, 100);
}

function sendTabSize(tab, redraw = false, force = false) {
  if (!tab || !tab.term || !tab.ws || tab.ws.readyState !== WebSocket.OPEN) return;
  if (tab.resizeTimer) clearTimeout(tab.resizeTimer);
  tab.resizeTimer = null;
  const cols = tab.term.cols;
  const rows = tab.term.rows;
  if (!force && !redraw && tab.lastSentCols === cols && tab.lastSentRows === rows) return;
  tab.lastSentCols = cols;
  tab.lastSentRows = rows;
  tab.ws.send(JSON.stringify({
    type: 'resize', cols, rows, redraw
  }));
}

function setupKeepalive(tab) {
  if (tab.keepaliveTimer) clearInterval(tab.keepaliveTimer);
  tab.keepaliveTimer = null;
  if (currentSettings.keepaliveInterval > 0) {
    tab.keepaliveTimer = setInterval(() => probeConnection(tab), currentSettings.keepaliveInterval);
  }
}

// Recover connections when the page returns to the foreground or the
// network comes back: unpark tabs disconnected by pagehide, and for the
// active tab either reconnect a dead socket immediately (skipping the
// reconnect interval) or probe one that claims to be open.
function recoverConnections() {
  tabs.forEach(tab => {
    if (!tab.parked) return;
    tab.parked = false;
    tab.intentionalClose = false;
    tab.ws = null;
    if (tab.id !== activeTabId) setConnectionState(tab, 'disconnected');
  });
  const tab = tabs.find(t => t.id === activeTabId);
  if (!tab || tab.closing || tab.intentionalClose || tab.state === 'ended') return;
  if (tab.reconnectTimer) { clearTimeout(tab.reconnectTimer); tab.reconnectTimer = null; }
  if (!tab.ws || tab.ws.readyState === WebSocket.CLOSING || tab.ws.readyState === WebSocket.CLOSED) {
    reconnectTab(tab);
  } else {
    probeConnection(tab, RESUME_PROBE_MS);
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) recoverConnections(); });
window.addEventListener('online', recoverConnections);
window.addEventListener('pageshow', (e) => { if (e.persisted) recoverConnections(); });

function applyConnectionSettings() {
  tabs.forEach(t => setupKeepalive(t));
}

function copyToClipboard(text) {
  if (!text) return;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(err => console.warn('copy failed', err));
  } else {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.setAttribute('readonly', '');
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
  }
}

async function pasteFromClipboard() {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        const tab = tabs.find(t => t.id === activeTabId);
        if (tab && tab.term && tab.ws && tab.ws.readyState === WebSocket.OPEN) {
          tab.term.paste(text);
          tab.term.focus();
        }
      }
    } catch (e) {
      showNotice('clipboardFailed');
    }
  } else {
    showNotice('clipboardFailed');
  }
}

function showNotice(message = '') {
  const notice = document.getElementById('notice');
  if (!notice) return;
  notice.textContent = message ? t(message) : '';
  notice.hidden = !message;
  updateLayout();
}

function visibleTabs() {
  return tabs.filter(tab => currentGroup === 'all' || tab.backend === currentGroup);
}

function updateGroups() {
  for (const group of ['pty', 'tmux', 'all']) {
    const button = document.getElementById('group-' + group);
    if (!button) continue;
    const count = tabs.filter(tab => group === 'all' || tab.backend === group).length;
    button.textContent = `${group === 'pty' ? 'PTY' : group === 'tmux' ? 'tmux' : 'All'} (${count})`;
    button.setAttribute('aria-selected', String(currentGroup === group));
  }
  tabs.forEach(tab => { tab.tabEl.hidden = currentGroup !== 'all' && tab.backend !== currentGroup; });
  const closeAll = document.getElementById('close-all-btn');
  if (closeAll) closeAll.disabled = visibleTabs().length === 0;
}

function setGroup(group) {
  if (!['pty', 'tmux', 'all'].includes(group)) return;
  currentGroup = group;
  localStorage.setItem('webterm-group', group);
  updateGroups();
  if (!visibleTabs().some(tab => tab.id === activeTabId)) {
    const next = visibleTabs()[0];
    if (next) switchTab(next.id);
    else {
      activeTabId = null;
      tabs.forEach(tab => tab.container.classList.remove('active'));
      clearSessionFromUrl();
    }
  }
  updateEmptyState();
}

function toggleSidebar() {
  const mobile = window.matchMedia('(max-width: 640px)').matches;
  document.body.classList.toggle(mobile ? 'sidebar-open' : 'sidebar-collapsed');
  updateSidebarState();
  updateLayout();
}

function updateSidebarState() {
  const mobile = window.matchMedia('(max-width: 640px)').matches;
  const expanded = mobile ? document.body.classList.contains('sidebar-open')
    : !document.body.classList.contains('sidebar-collapsed');
  const toggle = document.getElementById('sidebar-toggle');
  if (toggle) toggle.setAttribute('aria-expanded', String(expanded));
}

function genSessionId() {
  const b = new Uint8Array(12);
  crypto.getRandomValues(b);
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}

function getDeviceId() {
  let id = localStorage.getItem('webterm-device-id') || '';
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    id = genSessionId();
    localStorage.setItem('webterm-device-id', id);
  }
  return id;
}

const deviceId = getDeviceId();

function getQuerySession() {
  const m = /[?&]session=([^&]+)/.exec(location.search);
  return m ? decodeURIComponent(m[1]) : null;
}

function getToken() {
  const m = /[?&]token=([^&]+)/.exec(location.search);
  return m ? decodeURIComponent(m[1]) : null;
}

function appendToken(url) {
  const token = getToken();
  if (!token) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}token=${encodeURIComponent(token)}`;
}

function debounce(fn, wait) {
  let timer = null;
  return (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

function getWsUrl(sessionId, backend = 'pty', shared = false) {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const term = encodeURIComponent(currentSettings.term || 'xterm-256color');
  const colorterm = currentSettings.colorterm ? encodeURIComponent(currentSettings.colorterm) : '';
  const rows = parseInt(currentSettings.termRows, 10) || 24;
  const cols = parseInt(currentSettings.termCols, 10) || 80;
  let url = `${proto}//${location.host}/ws?session=${encodeURIComponent(sessionId)}&backend=${backend}&term=${term}&colorterm=${colorterm}&rows=${rows}&cols=${cols}&owner=${encodeURIComponent(deviceId)}`;
  if (shared) url += '&share=1';
  return appendToken(url);
}

function updateUrl(sessionId) {
  if (!sessionId) return;
  const params = new URLSearchParams(location.search);
  params.set('session', sessionId);
  const tab = tabs.find(tab => tab.id === sessionId);
  if (tab) params.set('backend', tab.backend);
  history.replaceState({}, '', '?' + params.toString());
}

function clearSessionFromUrl() {
  const params = new URLSearchParams(location.search);
  params.delete('session');
  params.delete('backend');
  const qs = params.toString();
  history.replaceState({}, '', qs ? '?' + qs : location.pathname);
}

function newTerminal(backend = currentGroup === 'tmux' ? 'tmux' : 'pty') {
  if (!['pty', 'tmux'].includes(backend)) return;
  if (backend === 'tmux' && !tmuxAvailable) {
    showNotice(t('tmuxUnavailable'));
    return;
  }
  showNotice();
  const sid = (backend === 'tmux' ? 'tmux_' : '') + genSessionId();
  createTab(sid, true, backend);
}

function updateEmptyState() {
  const empty = document.getElementById('empty-state');
  if (!empty) return;
  empty.classList.toggle('visible', visibleTabs().length === 0);
  updateGroups();
  updateActiveTitle();
  renderStatus();
}

let loadError = false;

function setConnectionState(tab, state, errorKey = '') {
  tab.state = state;
  tab.errorKey = errorKey;
  tab.tabEl.dataset.state = state;
  tab.tabEl.title = `${tab.title} · ${t(errorKey || state)}`;
  renderStatus();
}

function renderStatus() {
  const bar = document.getElementById('connection-status');
  if (!bar) return;
  const tab = tabs.find(t => t.id === activeTabId);
  const state = tab ? tab.state : (loadError ? 'error' : 'idle');
  bar.dataset.state = state;
  const parts = [t(tab && tab.errorKey ? tab.errorKey : (loadError && !tab ? 'loadFailed' : state))];
  if (tab && state === 'reconnecting') parts.push(t('attempt').replace('{count}', tab.reconnectAttempts || 1));
  if (tab && tab.term && state === 'connected') {
    parts.push(t('dimensions').replace('{cols}', tab.term.cols).replace('{rows}', tab.term.rows));
  }
  document.getElementById('connection-text').textContent = parts.join(' · ');
  const retry = document.getElementById('reconnect-btn');
  retry.hidden = !(['disconnected', 'reconnecting', 'ended', 'error'].includes(state));
  retry.textContent = t(!tab && loadError ? 'reload' : ((state === 'ended' && tab?.backend !== 'tmux') || (tab && tab.errorKey === 'invalidSession') ? 'createAgain' : 'retry'));
  retry.disabled = !!(tab && tab.closing);
  document.getElementById('close-all-btn').disabled = visibleTabs().length === 0 || closingAll;
  // A wrapped error message or retry button can change the terminal's available height.
  if (tab && currentSettings.autoFit) applyTabSize(tab);
}

function retryActiveConnection() {
  const tab = tabs.find(t => t.id === activeTabId);
  if (!tab) { if (loadError) location.reload(); return; }
  if ((tab.state === 'ended' && tab.backend !== 'tmux') || tab.errorKey === 'invalidSession') newTerminal(tab.backend);
  else reconnectTab(tab);
}

function syncTerminalSize(tab) {
  sendTabSize(tab, true, true);
  renderStatus();
}

function reconnectTab(tab) {
  if (tab.closing) return;
  tab.reconnectAttempts = (tab.reconnectAttempts || 0) + 1;
  setConnectionState(tab, tab.hasConnected || tab.reconnectAttempts > 1 ? 'reconnecting' : 'connecting');

  if (tab.reconnectTimer) {
    clearTimeout(tab.reconnectTimer);
    tab.reconnectTimer = null;
  }
  if (tab.keepaliveTimer) {
    clearInterval(tab.keepaliveTimer);
    tab.keepaliveTimer = null;
  }
  if (tab.probeTimer) {
    clearTimeout(tab.probeTimer);
    tab.probeTimer = null;
  }
  tab.awaitingPong = false;
  if (tab.ws) {
    try { tab.ws.onclose = null; } catch (e) {}
    try { tab.ws.onerror = null; } catch (e) {}
    try { tab.ws.onopen = null; } catch (e) {}
    try { tab.ws.onmessage = null; } catch (e) {}
    try { tab.ws.close(); } catch (e) {}
  }
  const ws = new WebSocket(getWsUrl(tab.id, tab.backend, tab.shared));
  ws.binaryType = 'arraybuffer';
  tab.ws = ws;
  tab.lastSentCols = null;
  tab.lastSentRows = null;
  tab.initialSync = true;
  tab.receivingReplay = false;
  tab.intentionalClose = false;

  ws.onopen = () => {
    if (tab.intentionalClose) {
      if (tab.ws && tab.ws.readyState <= WebSocket.OPEN) tab.ws.close();
      return;
    }
    if (tab.id === activeTabId) {
      ensureTerm(tab);
      applyTabSize(tab);
      syncTerminalSize(tab);
      if (!document.getElementById('settings-modal')?.classList.contains('active')) tab.term.focus();
    }
  };

  ws.onmessage = (e) => {
    if (typeof e.data === 'string') {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === 'pong') {
          tab.awaitingPong = false;
          if (tab.probeTimer) { clearTimeout(tab.probeTimer); tab.probeTimer = null; }
        }
        if (msg.type === 'session_ready') {
          tab.reconnectAttempts = 0;
          tab.hasConnected = true;
          setConnectionState(tab, 'connected');
          if (tab.id === activeTabId) syncTerminalSize(tab);
        }
        if (msg.type === 'replay_begin') tab.receivingReplay = true;
        if (msg.type === 'replay_end') tab.receivingReplay = false;
        if (msg.type === 'session_info') {
          const target = msg.id ? tabs.find(tab => tab.id === msg.id) : tab;
          if (target) applySessionMetadata(target, msg);
          if (!msg.id || msg.id === tab.id) {
            tab.hasConnected = true;
            tab.reconnectAttempts = 0;
            setConnectionState(tab, 'connected');
          }
        }
        if (msg.type === 'request_error') showNotice(msg.message || t('connectionError'));
        if (msg.type === 'session_closed' || msg.type === 'error') {
          const errors = { 'max sessions reached': 'maxSessions', 'failed to spawn session': 'spawnFailed', 'invalid session id': 'invalidSession' };
          setConnectionState(tab, msg.type === 'session_closed' ? 'ended' : 'error',
            msg.type === 'error' ? (errors[msg.message] || 'unknownError') : '');
          if (tab.keepaliveTimer) clearInterval(tab.keepaliveTimer);
          // A probe armed just before the socket ended must not reconnect
          // later: it would spawn a fresh shell under the ended id.
          if (tab.probeTimer) { clearTimeout(tab.probeTimer); tab.probeTimer = null; }
          tab.awaitingPong = false;
          if (msg.type === 'error') showNotice(`${t('connectionError')}: ${msg.message || ''}`);
          tab.intentionalClose = true;
          if (tab.ws && (tab.ws.readyState === WebSocket.OPEN || tab.ws.readyState === WebSocket.CONNECTING)) {
            tab.ws.close();
          }
          // Expired/invalid auth: go back to the login page.
          if (msg.type === 'error' && /token/i.test(msg.message || '')) {
            location.href = '/login';
          }
        }
      } catch (err) {}
      return;
    }
    if (!tab.term) return;
    const replay = tab.receivingReplay;
    tab.term.write('', () => {
      tab.parsingReplay = replay;
      tab.responseSocket = ws;
    });
    if (tab.initialSync) {
      // In-band RIS (Reset to Initial State) instead of term.reset().
      // This clears the buffer and resets the parser synchronously with
      // the incoming data, avoiding the race that can display xterm
      // device-attributes replies like "1;2c" / "1R" as plain text.
      tab.term.write('\x1bc');
      tab.initialSync = false;
    }
    if (tab.cancelInertia) tab.cancelInertia();
    tab.term.write(new Uint8Array(e.data));
  };

  ws.onclose = () => {
    if (tab.keepaliveTimer) clearInterval(tab.keepaliveTimer);
    // The socket the probe was watching is gone; whatever happens next is
    // decided below (intentionalClose stops here, otherwise auto-reconnect
    // schedules its own attempt).
    if (tab.probeTimer) { clearTimeout(tab.probeTimer); tab.probeTimer = null; }
    tab.awaitingPong = false;
    if (tab.intentionalClose || tab.closing) return;
    setConnectionState(tab, 'disconnected');
    if (tab.reconnectTimer) clearTimeout(tab.reconnectTimer);
    if (currentSettings.autoReconnect && currentSettings.reconnectInterval > 0) {
      setConnectionState(tab, 'reconnecting');
      tab.reconnectTimer = setTimeout(() => reconnectTab(tab), currentSettings.reconnectInterval);
    }
  };

  ws.onerror = () => {
    if (!tab.intentionalClose && !tab.closing) setConnectionState(tab, 'disconnected');
  };

  setupKeepalive(tab);
}

function getRowHeight(host, terminal) {
  if (terminal.rows > 0 && host.clientHeight > 0) return host.clientHeight / terminal.rows;
  const canvas = host.querySelector('.xterm-screen canvas');
  if (canvas && terminal.rows > 0) return canvas.clientHeight / terminal.rows;
  return 20;
}

function setupTouchScroll(host, terminal, sessionId, tabObj) {
  if (!isTouchMobile()) return null;
  let startX = 0, startY = 0, startTime = 0;
  let lastX = 0, lastY = 0, lastMoveTime = 0;
  let scrollActive = false, swipeActive = false, ignore = false;
  let remainder = 0, rowHeight = 0;
  let velocity = 0, inertiaRaf = 0;
  let startViewportHeight = 0;
  const TAKEOVER_PX = 16;
  const SWIPE_THRESHOLD = 60;
  const TAP_TIME = 300;
  const TAP_DIST = 12;
  const FLING_MIN_V = 0.12;
  const STOP_V = 0.02;
  const FRICTION = 0.94;

  function scrollByPx(px) {
    const total = remainder + px;
    if (rowHeight <= 0) return;
    const lines = Math.trunc(total / rowHeight);
    remainder = total - lines * rowHeight;
    if (lines !== 0) {
      if (tabObj && tabObj.backend === 'tmux' && terminal.buffer.active.type === 'alternate'
          && terminal.modes.mouseTrackingMode !== 'none') {
        if (tabObj.ws && tabObj.ws.readyState === WebSocket.OPEN) {
          tabObj.ws.send(JSON.stringify({
            type: 'input', data: `\x1b[<${lines > 0 ? 64 : 65};1;1M`.repeat(Math.min(Math.abs(lines), 100))
          }));
        }
      } else terminal.scrollLines(-lines);
    }
  }

  function cancelInertia() {
    if (inertiaRaf) {
      cancelAnimationFrame(inertiaRaf);
      inertiaRaf = 0;
    }
  }
  if (tabObj) tabObj.cancelInertia = cancelInertia;

  function inertiaStep(now) {
    const dt = Math.max(now - lastMoveTime, 1);
    lastMoveTime = now;
    velocity *= Math.pow(FRICTION, dt / 16.6667);
    if (Math.abs(velocity) < STOP_V) { inertiaRaf = 0; return; }
    scrollByPx(velocity * dt);
    inertiaRaf = requestAnimationFrame(inertiaStep);
  }

  function onTouchStart(e) {
    cancelInertia();
    scrollActive = false;
    swipeActive = false;
    ignore = e.touches.length !== 1;
    if (ignore) return;
    const t = e.touches[0];
    startX = lastX = t.clientX;
    startY = lastY = t.clientY;
    startTime = lastMoveTime = performance.now();
    startViewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    velocity = 0;
    remainder = 0;
  }

  function onTouchMove(e) {
    if (ignore) return;
    if (e.touches.length !== 1) { ignore = true; scrollActive = false; swipeActive = false; return; }
    const t = e.touches[0];
    const currentHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (currentHeight !== startViewportHeight) {
      // visualViewport changed mid-gesture (e.g. keyboard popped up);
      // reset the coordinate baseline to avoid a fake scroll jump.
      startViewportHeight = currentHeight;
      lastX = t.clientX;
      lastY = t.clientY;
      return;
    }
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);

    if (!scrollActive && !swipeActive) {
      if (Math.max(adx, ady) <= TAKEOVER_PX) return;
      if (ady > adx) {
        scrollActive = true;
        rowHeight = getRowHeight(host, terminal);
      } else {
        swipeActive = true;
      }
    }

    if (scrollActive) {
      e.preventDefault();
      const now = performance.now();
      const moveDy = t.clientY - lastY;
      const dt = Math.max(now - lastMoveTime, 1);
      velocity = velocity * 0.2 + (moveDy / dt) * 0.8;
      lastMoveTime = now;
      lastY = t.clientY;
      scrollByPx(moveDy);
    } else if (swipeActive) {
      e.preventDefault();
    }
  }

  function onTouchEnd(e) {
    if (ignore) return;
    const now = performance.now();
    const t = e.changedTouches[0];
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    if (swipeActive) {
      swipeActive = false;
      if (Math.abs(dx) > SWIPE_THRESHOLD) {
        const idx = tabs.findIndex(tt => tt.id === sessionId);
        if (idx !== -1) {
          if (dx < 0 && idx < tabs.length - 1) switchTab(tabs[idx + 1].id);
          else if (dx > 0 && idx > 0) switchTab(tabs[idx - 1].id);
        }
      }
      return;
    }
    if (scrollActive) {
      scrollActive = false;
      if (e.touches.length > 0) return;
      if (now - lastMoveTime > 60) return;
      if (Math.abs(velocity) < FLING_MIN_V) return;
      lastMoveTime = performance.now();
      inertiaRaf = requestAnimationFrame(inertiaStep);
      return;
    }
    if (now - startTime < TAP_TIME && Math.max(Math.abs(dx), Math.abs(dy)) < TAP_DIST) {
      try { terminal.focus(); } catch (err) {}
    }
  }

  function onTouchCancel() {
    scrollActive = false;
    swipeActive = false;
    cancelInertia();
  }

  host.addEventListener('touchstart', onTouchStart, { passive: true });
  host.addEventListener('touchmove', onTouchMove, { passive: false });
  host.addEventListener('touchend', onTouchEnd, { passive: true });
  host.addEventListener('touchcancel', onTouchCancel, { passive: true });

  return cancelInertia;
}

// xterm instances are created lazily: a freshly loaded page may list many
// persisted sessions, but only the tab the user actually opens gets a
// terminal (DOM-heavy) allocated.
function ensureTerm(tab) {
  if (tab.term) return;
  const container = tab.container;
  const sessionId = tab.id;

  const term = tab.term = new Terminal(getTerminalOptions());
  const fitAddon = tab.fitAddon = new FitAddon.FitAddon();
  const searchAddon = tab.searchAddon = new SearchAddon.SearchAddon();
  term.loadAddon(fitAddon);
  term.loadAddon(searchAddon);
  term.open(container);
  // Set cursor options only after the terminal is attached to the DOM
  // to work around xterm.js not picking them up from the constructor.
  term.options.cursorBlink = currentSettings.cursorBlink;
  term.options.cursorStyle = currentSettings.cursorStyle;

  // Android soft keyboards and IMEs deliver text through xterm's hidden
  // helper textarea, which upstream keeps accumulating (it is only cleared
  // on Enter/Ctrl+C/blur). xterm's deferred textarea diff can then re-emit
  // the whole accumulated value, duplicating input (xterm.js #3600/#6045/
  // #6078). Keep the textarea empty between data emissions, skipping while
  // a composition is active or while a compositionend finalizer is still
  // queued to read the pending composition text (the .composition-view
  // class mirrors xterm's own _isComposing flag).
  const helperTextarea = term.textarea;
  let pendingCompositionSend = false;
  if (helperTextarea) {
    helperTextarea.addEventListener('compositionend', () => {
      pendingCompositionSend = true;
      // xterm's own compositionend listener is registered first, so this
      // timer is queued after the one that emits the composed text.
      setTimeout(() => { pendingCompositionSend = false; }, 0);
    });
  }
  const helperTextareaBusy = () => pendingCompositionSend ||
    !!(term.element && term.element.querySelector('.composition-view.active'));

  term.onWriteParsed(() => scheduleTerminalRefresh(tab));
  term.onTitleChange(title => {
    tab.terminalTitle = title;
    updateTabTitle(tab);
  });

  term.onData((data) => {
    const tab = tabs.find(t => t.id === sessionId);
    if (!tab || !tab.ws || tab.ws.readyState !== WebSocket.OPEN) return;
    if (/^\x1b\[[0-?]*[ -/]*[cnRty]$/.test(data) || /^\x1bP[^\x1b]*\x1b\\$/.test(data)) {
      if (!tab.parsingReplay && (!tab.responseSocket || tab.responseSocket === tab.ws)) {
        sendTerminalInput(tab, data, true, true);
      }
      return;
    }
    // Stop any fling scroll so user input (e.g. virtual keyboard) does
    // not fight the viewport.
    if (tab.cancelInertia) tab.cancelInertia();
    // xterm.js may respond to OSC 10/11/12 color queries by sending the
    // reply back through onData. Over a network PTY that reply can arrive
    // too late and be echoed as visible text. Suppress it here.
    if (data.startsWith('\x1b]10;') || data.startsWith('\x1b]11;') || data.startsWith('\x1b]12;')) {
      return;
    }
    sendTerminalInput(tab, data);
    if (helperTextarea && helperTextarea.value && !helperTextareaBusy()) helperTextarea.value = '';
  });

  term.onResize(() => {
    const tab = tabs.find(t => t.id === sessionId);
    if (!tab) return;
    if (tab.resizeTimer) clearTimeout(tab.resizeTimer);
    tab.resizeTimer = setTimeout(() => {
      tab.resizeTimer = null;
      sendTabSize(tab);
      renderStatus();
    }, 100);
  });

  term.onSelectionChange(() => {
    if (!currentSettings.copyOnSelect) return;
    const tab = tabs.find(t => t.id === sessionId);
    if (!tab) return;
    if (tab.copyTimer) clearTimeout(tab.copyTimer);
    tab.copyTimer = setTimeout(() => {
      const text = term.getSelection();
      if (text) copyToClipboard(text);
    }, 100);
  });

  term.element.addEventListener('contextmenu', (e) => {
    if (!currentSettings.rightClickPaste) return;
    if (!navigator.clipboard || !window.isSecureContext) return;
    e.preventDefault();
    pasteFromClipboard();
  });

  // On touch devices, handle terminal scroll with momentum and left/right
  // swipe to switch tabs. Tapping focuses the terminal.
  tab.cancelInertia = setupTouchScroll(container, term, sessionId, tab);
}

function createTab(sessionId, active = false, backend = 'pty', metadata = {}) {
  const existing = tabs.find(t => t.id === sessionId);
  if (existing) {
    applySessionMetadata(existing, metadata);
    existing.shared = existing.shared || (getQuerySession() === sessionId && !!existing.owner && existing.owner !== deviceId);
    if (active) switchTab(sessionId);
    return existing;
  }

  const tabEl = document.createElement('div');
  tabEl.className = 'tab' + (active ? ' active' : '');
  tabEl.setAttribute('role', 'tab');
  tabEl.tabIndex = 0;
  tabEl.onkeydown = e => {
    if (e.target === tabEl && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); switchTab(sessionId);
    }
  };
  const titleEl = document.createElement('span');
  titleEl.className = 'title';
  titleEl.textContent = getTabTitle(sessionId);
  const closeEl = document.createElement('button');
  closeEl.type = 'button';
  closeEl.setAttribute('aria-label', t('close'));
  closeEl.className = 'close';
  closeEl.title = t('close');
  closeEl.textContent = '×';
  tabEl.appendChild(titleEl);
  const badge = document.createElement('span');
  badge.className = 'backend-badge';
  badge.textContent = backend === 'tmux' ? 'tmux' : 'PTY';
  tabEl.appendChild(badge);
  tabEl.appendChild(closeEl);
  tabEl.onclick = (e) => {
    if (e.target.classList.contains('close')) {
      closeTab(sessionId);
    } else if (e.target.isContentEditable || e.detail > 1) {
      // ignore clicks while editing title or during double-clicks
    } else {
      switchTab(sessionId);
    }
  };
  tabsEl.appendChild(tabEl);

  const container = document.createElement('div');
  container.className = 'term-container' + (active ? ' active' : '');
  terminalArea.appendChild(container);

  const tab = { state: 'disconnected', reconnectAttempts: 0, id: sessionId, sessionId, backend, tabEl, titleEl, container, term: null, fitAddon: null, searchAddon: null, searchTerm: '', ws: null, initialSync: true, intentionalClose: false, parked: false, awaitingPong: false, probeTimer: null, resizeTimer: null, copyTimer: null, lastSentCols: null, lastSentRows: null, title: getTabTitle(sessionId), cancelInertia: null, name: '', terminalTitle: '', managed: true, owner: '', shared: false };
  tabs.push(tab);
  applySessionMetadata(tab, metadata);
  tab.shared = getQuerySession() === sessionId && !!tab.owner && tab.owner !== deviceId;

  titleEl.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    startInlineRename(titleEl, tab);
  });

  if (active) {
    ensureTerm(tab);
    reconnectTab(tab);
    switchTab(sessionId);
  }

  updateEmptyState();
  return tab;
}

function switchTab(sessionId) {
  const target = tabs.find(tab => tab.id === sessionId);
  if (!target) return;
  if (currentGroup !== 'all' && currentGroup !== target.backend) {
    currentGroup = target.backend;
    localStorage.setItem('webterm-group', currentGroup);
  }
  ctrlArmed = false;
  altArmed = false;
  shiftArmed = false;
  updateModifierButtons();
  for (const t of tabs) {
    const isActive = t.id === sessionId;
    t.tabEl.classList.toggle('active', isActive);
    t.tabEl.setAttribute('aria-selected', String(isActive));
    t.container.classList.toggle('active', isActive);
  }
  activeTabId = sessionId;
  const tab = tabs.find(t => t.id === sessionId);
  if (tab) {
    ensureTerm(tab);
    if (!tab.ws || tab.ws.readyState === WebSocket.CLOSED) {
      if (!tab.intentionalClose) reconnectTab(tab);
    } else if (tab.ws.readyState === WebSocket.OPEN) {
      applyTabSize(tab);
      sendTabSize(tab, true);
      // Switching to a tab is also a good moment to detect a socket that
      // silently died while it was offscreen.
      probeConnection(tab, RESUME_PROBE_MS);
    }
    scheduleTerminalRefresh(tab);
    tab.term.focus();
  }
  updateUrl(sessionId);
  if (tab) tab.tabEl.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  renderStatus();
  updateEmptyState();
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.body.classList.remove('sidebar-open');
    updateSidebarState();
  }
}

async function renameTab(tab, name) {
  const response = await fetch(appendToken(`/api/sessions/${encodeURIComponent(tab.id)}?backend=${tab.backend}`), {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name })
  });
  if (!response.ok) throw new Error(t('renameError'));
  applySessionMetadata(tab, await response.json());
}

function startInlineRename(titleEl, tab) {
  if (titleEl.isContentEditable || tab.renaming) return;
  titleEl.contentEditable = 'true';
  titleEl.classList.add('editing');
  titleEl.focus();
  try {
    const range = document.createRange();
    range.selectNodeContents(titleEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  } catch (e) {}

  const finish = async (save) => {
    const newTitle = titleEl.textContent.trim();
    titleEl.contentEditable = 'false';
    titleEl.classList.remove('editing');
    titleEl.removeEventListener('blur', onBlur);
    titleEl.removeEventListener('keydown', onKeydown);
    if (save && newTitle !== tab.title) {
      tab.renaming = true;
      try {
        await renameTab(tab, newTitle);
      } catch (err) {
        showNotice(t('renameError'));
      } finally {
        tab.renaming = false;
      }
    }
    updateTabTitle(tab);
  };
  const onBlur = () => finish(true);
  const onKeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      titleEl.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      finish(false);
    }
  };
  titleEl.addEventListener('blur', onBlur);
  titleEl.addEventListener('keydown', onKeydown);
}

let closingAll = false;

async function closeSession(sessionId, backend) {
  const url = appendToken(`/api/sessions/${encodeURIComponent(sessionId)}?backend=${backend}`);
  const resp = await fetch(url, { method: 'DELETE' });
  if (!resp.ok && resp.status !== 404) throw new Error(`HTTP ${resp.status}`);
}

async function closeTab(sessionId, confirmed = false) {
  const tab = tabs.find(t => t.id === sessionId);
  if (!tab || tab.closing) return;
  if (!confirmed && tab.managed && tab.state !== 'ended'
      && !confirm(t('closeConfirm').replace('{name}', tab.title))) return;
  tab.closing = true;
  if (tab.reconnectTimer) clearTimeout(tab.reconnectTimer);
  // Cancel an in-flight handshake before deleting; it must not create a new PTY afterwards.
  if (tab.ws && tab.ws.readyState === WebSocket.CONNECTING) tab.ws.close();
  renderStatus();
  try {
    await closeSession(sessionId, tab.backend);
  } catch (err) {
    tab.closing = false;
    showNotice('closeFailed');
    renderStatus();
    return;
  }
  tab.intentionalClose = true;
  if (tab.keepaliveTimer) clearInterval(tab.keepaliveTimer);
  if (tab.probeTimer) clearTimeout(tab.probeTimer);
  if (tab.resizeTimer) clearTimeout(tab.resizeTimer);
  if (tab.copyTimer) clearTimeout(tab.copyTimer);
  if (tab.refreshTimer) clearTimeout(tab.refreshTimer);
  tab.refreshTimer = null;

  if (tab.ws) {
    if (tab.ws.readyState <= WebSocket.OPEN) {
      tab.ws.close();
    }
  }

  tab.closing = false;

  if (tab.cancelInertia) tab.cancelInertia();
  if (tab.term) {
    tab.term.dispose();
    tab.term = null;
  }
  tab.tabEl.remove();
  tab.container.remove();
  tabs.splice(tabs.indexOf(tab), 1);

  if (activeTabId === sessionId) {
    if (visibleTabs().length) {
      switchTab(visibleTabs()[0].id);
    } else {
      activeTabId = null;
      clearSessionFromUrl();
    }
  }
  updateEmptyState();
  renderStatus();
}

async function closeAllTabs() {
  const targets = visibleTabs();
  if (!targets.length || closingAll) return;
  if (!confirm(t('confirmCloseGroup'))) return;
  closingAll = true;
  renderStatus();
  try {
    for (const tab of [...targets].reverse()) await closeTab(tab.id, true);
  } finally {
    closingAll = false;
    renderStatus();
  }
}

function syncViewportHeight() {
  // Fixed elements are laid out against the layout viewport, while the
  // keyboard only shrinks and shifts the visual viewport on several mobile
  // browsers. Pin the whole application to that visible rectangle instead of
  // relying on document coordinates, which browser-driven scrolling can move.
  const viewport = window.visualViewport;
  const viewportTop = viewport ? (viewport.offsetTop || 0) : 0;
  const h = viewport ? viewport.height : window.innerHeight;
  document.body.style.position = 'fixed';
  document.body.style.top = viewportTop + 'px';
  document.body.style.left = '0';
  document.body.style.right = '0';
  document.body.style.height = h + 'px';
}

function updateLayout() {
  syncViewportHeight();
  const tab = tabs.find(t => t.id === activeTabId);
  if (currentSettings.autoFit) applyTabSize(tab);
  scheduleTerminalRefresh(tab);
  updateSidebarState();
}
window.addEventListener('resize', debounce(updateLayout, 150));
function restoreTerminal() {
  updateLayout();
  sendTabSize(tabs.find(t => t.id === activeTabId), true);
}
window.addEventListener('focus', restoreTerminal);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) restoreTerminal();
});
if (window.visualViewport) {
  const scheduleViewportLayout = debounce(updateLayout, 100);
  window.visualViewport.addEventListener('resize', () => {
    syncViewportHeight();
    scheduleViewportLayout();
    // Keyboard or address-bar changes can shift touch coordinates and
    // cause in-flight fling scrolls to feel jumpy; stop them.
    tabs.forEach(t => t.cancelInertia && t.cancelInertia());
  });
  window.visualViewport.addEventListener('scroll', syncViewportHeight);
}

function sendTerminalInput(tab, data, literal = false, preserveModifiers = false) {
  if (!tab || !tab.ws || tab.ws.readyState !== WebSocket.OPEN) return;
  if (typeof data !== 'string' || data.length > 262144 || tab.ws.bufferedAmount > 1048576) {
    showNotice(t('inputBusy'));
    return;
  }
  let out = data;
  if (!literal && (ctrlArmed || altArmed || shiftArmed)) {
    const modifier = 1 + Number(shiftArmed) + 2 * Number(altArmed) + 4 * Number(ctrlArmed);
    const cursor = /^\x1b(?:\[|O)([ABCDHF])$/.exec(data);
    const navigation = /^\x1b\[(\d+)~$/.exec(data);
    if (cursor) out = `\x1b[1;${modifier}${cursor[1]}`;
    else if (navigation) out = `\x1b[${navigation[1]};${modifier}~`;
    else if (data === '\t' && shiftArmed && !ctrlArmed && !altArmed) out = '\x1b[Z';
    else {
      if (shiftArmed && data.length === 1) {
        const shifted = { '1': '!', '2': '@', '3': '#', '4': '$', '5': '%', '6': '^', '7': '&', '8': '*', '9': '(', '0': ')', '-': '_', '=': '+', '[': '{', ']': '}', '\\': '|', ';': ':', "'": '"', ',': '<', '.': '>', '/': '?', '`': '~' };
        out = shifted[data] || data.toUpperCase();
      }
      if (ctrlArmed && out.length === 1) {
        const code = out.toUpperCase().charCodeAt(0);
        if (code >= 64 && code <= 95) out = String.fromCharCode(code - 64);
        else if (out === ' ') out = '\x00';
        else if (out === '?') out = '\x7f';
      }
      if (altArmed) out = '\x1b' + out;
    }
  }
  if (!preserveModifiers) {
    ctrlArmed = altArmed = shiftArmed = false;
    updateModifierButtons();
  }
  let chunk = '';
  for (const character of out) {
    if (chunk.length + character.length > 16384) {
      tab.ws.send(JSON.stringify({ type: 'input', data: chunk }));
      chunk = '';
    }
    chunk += character;
  }
  if (chunk) tab.ws.send(JSON.stringify({ type: 'input', data: chunk }));
}

function sendToActiveTerminal(text, literal = false) {
  const tab = tabs.find(t => t.id === activeTabId);
  sendTerminalInput(tab, text, literal);
}

function updateModifierButtons() {
  if (ctrlBtn) { ctrlBtn.classList.toggle('active', ctrlArmed); ctrlBtn.setAttribute('aria-pressed', String(ctrlArmed)); }
  if (altBtn) { altBtn.classList.toggle('active', altArmed); altBtn.setAttribute('aria-pressed', String(altArmed)); }
  if (shiftBtn) { shiftBtn.classList.toggle('active', shiftArmed); shiftBtn.setAttribute('aria-pressed', String(shiftArmed)); }
}

function renderShortcutBar() {
  const bar = document.getElementById('shortcut-bar');
  if (!bar) return;
  const shortcuts = [
    { label: 'Esc', text: '\x1B' },
    { label: 'Tab', text: '\t' },
    { label: 'Ctrl+C', text: '\x03', literal: true },
    { label: 'Ctrl', modifier: 'ctrl' },
    { label: '←', text: '\x1b[D' },
    { label: '→', text: '\x1b[C' },
    { label: '↑', text: '\x1b[A' },
    { label: '↓', text: '\x1b[B' },
    { label: 'Alt', modifier: 'alt' },
    { label: 'Shift', modifier: 'shift' },
    { label: 'Home', text: '\x1b[H' },
    { label: 'End', text: '\x1b[F' },
    { label: 'PgUp', text: '\x1b[5~' },
    { label: 'PgDn', text: '\x1b[6~' },
    { label: '|', text: '|' },
    { label: '~', text: '~' },
    { label: '_', text: '_' },
    { label: '`', text: '`' },
    { label: '!', text: '!' },
    { label: '$', text: '$' }
  ];
  bar.innerHTML = '';
  for (const s of shortcuts) {
    const btn = document.createElement('button');
    btn.textContent = s.label;
    // Keep the terminal focused and the mobile keyboard open while tapping keys.
    btn.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') e.preventDefault();
    });
    btn.addEventListener('mousedown', e => e.preventDefault());
    if (s.modifier) {
      btn.dataset.modifier = s.modifier;
      if (s.modifier === 'ctrl') ctrlBtn = btn;
      if (s.modifier === 'alt') altBtn = btn;
      if (s.modifier === 'shift') shiftBtn = btn;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (s.modifier === 'ctrl') {
          ctrlArmed = !ctrlArmed;
        } else if (s.modifier === 'alt') {
          altArmed = !altArmed;
        } else if (s.modifier === 'shift') {
          shiftArmed = !shiftArmed;
        }
        updateModifierButtons();
        const tab = tabs.find(t => t.id === activeTabId);
        if (tab && tab.term) tab.term.focus();
      });
    } else {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        sendToActiveTerminal(s.text, s.literal);
        const tab = tabs.find(t => t.id === activeTabId);
        if (tab && tab.term) tab.term.focus();
      });
    }
    bar.appendChild(btn);
  }
  updateModifierButtons();
}

function disconnectAllTabs() {
  // Closing the browser page/tab must NOT kill the backend PTYs.
  tabs.forEach(t => {
    // Mark live connections as parked so a bfcache restore (pageshow with
    // persisted=true) knows it must reconnect them — intentionalClose
    // alone would suppress that. Tabs never activated have no socket yet
    // and are marked too, or switchTab could never connect them again.
    if (!t.intentionalClose && (!t.ws || t.ws.readyState <= WebSocket.OPEN)) t.parked = true;
    t.intentionalClose = true;
    if (t.keepaliveTimer) clearInterval(t.keepaliveTimer);
    if (t.reconnectTimer) clearTimeout(t.reconnectTimer);
    if (t.probeTimer) clearTimeout(t.probeTimer);
    if (t.resizeTimer) clearTimeout(t.resizeTimer);
    if (t.copyTimer) clearTimeout(t.copyTimer);
    if (t.refreshTimer) clearTimeout(t.refreshTimer);
    t.refreshTimer = null;
    if (t.ws) t.ws.close();
  });
}
window.addEventListener('beforeunload', disconnectAllTabs);
window.addEventListener('pagehide', disconnectAllTabs);

function toggleColorRows(show) {
  document.querySelectorAll('.color-row').forEach(el => {
    el.style.display = show ? '' : 'none';
  });
}

function populateThemeSelect() {
  const sel = document.getElementById('setting-theme');
  sel.innerHTML = '';
  Object.keys(themePresets).forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    sel.appendChild(opt);
  });
  const custom = document.createElement('option');
  custom.value = 'Custom';
  custom.textContent = t('custom');
  sel.appendChild(custom);

  sel.onchange = () => {
    const name = sel.value;
    if (themePresets[name]) {
      const p = themePresets[name];
      document.getElementById('setting-bg').value = p.background;
      document.getElementById('setting-fg').value = p.foreground;
      document.getElementById('setting-cursor').value = p.cursor;
    }
    toggleColorRows(name === 'Custom');
  };

  ['setting-bg', 'setting-fg', 'setting-cursor'].forEach(id => {
    document.getElementById(id).oninput = () => {
      sel.value = 'Custom';
      toggleColorRows(true);
    };
  });
}

function populateSelects() {
  populateThemeSelect();

  const styleSel = document.getElementById('setting-cursor-style');
  styleSel.innerHTML = '';
  ['block', 'bar', 'underline'].forEach(k => {
    const opt = document.createElement('option');
    opt.value = k;
    opt.textContent = t(k);
    styleSel.appendChild(opt);
  });

  const weightSel = document.getElementById('setting-font-weight');
  weightSel.innerHTML = '';
  ['normal', 'bold', '100', '200', '300', '400', '500', '600', '700', '800', '900'].forEach(k => {
    const opt = document.createElement('option');
    opt.value = k;
    opt.textContent = k;
    weightSel.appendChild(opt);
  });
}

function toggleFixedSizeFields() {
  const autoFit = document.getElementById('setting-auto-fit').checked;
  const fixed = document.getElementById('fixed-size-fields');
  if (fixed) fixed.style.display = autoFit ? 'none' : '';
}

let settingsReturnFocus = null;

function openSettings() {
  if (!document.getElementById('settings-modal').classList.contains('active')) {
    settingsReturnFocus = document.activeElement;
  }
  populateSelects();
  document.getElementById('setting-language').value = currentSettings.language;

  const themeSel = document.getElementById('setting-theme');
  themeSel.value = currentSettings.theme || 'Custom';
  if (!themeSel.value) themeSel.value = 'Custom';

  document.getElementById('setting-bg').value = currentSettings.background;
  document.getElementById('setting-fg').value = currentSettings.foreground;
  document.getElementById('setting-cursor').value = currentSettings.cursor;
  toggleColorRows(themeSel.value === 'Custom');
  document.getElementById('setting-cursor-blink').checked = currentSettings.cursorBlink;
  document.getElementById('setting-cursor-style').value = currentSettings.cursorStyle;
  document.getElementById('setting-font-size').value = currentSettings.fontSize;
  document.getElementById('setting-font-family').value = currentSettings.fontFamily;
  document.getElementById('setting-font-weight').value = currentSettings.fontWeight;
  document.getElementById('setting-line-height').value = currentSettings.lineHeight;
  document.getElementById('setting-letter-spacing').value = currentSettings.letterSpacing;
  document.getElementById('setting-tab-width').value = currentSettings.tabStopWidth;
  document.getElementById('setting-scrollback').value = currentSettings.scrollback;
  document.getElementById('setting-copy-select').checked = currentSettings.copyOnSelect;
  document.getElementById('setting-right-click-paste').checked = currentSettings.rightClickPaste;
  document.getElementById('setting-auto-reconnect').checked = currentSettings.autoReconnect;
  document.getElementById('setting-reconnect-interval').value = currentSettings.reconnectInterval;
  document.getElementById('setting-keepalive-interval').value = currentSettings.keepaliveInterval;
  document.getElementById('setting-term').value = currentSettings.term;
  document.getElementById('setting-colorterm').value = currentSettings.colorterm;
  document.getElementById('setting-auto-fit').checked = currentSettings.autoFit;
  toggleFixedSizeFields();
  document.getElementById('setting-term-cols').value = currentSettings.termCols;
  document.getElementById('setting-term-rows').value = currentSettings.termRows;
  document.getElementById('settings-modal').classList.add('active');
  document.getElementById('setting-language').focus();
}

function closeSettings() {
  document.getElementById('settings-modal').classList.remove('active');
  if (settingsReturnFocus && settingsReturnFocus.isConnected) settingsReturnFocus.focus();
}

function applySettings() {
  const newLang = document.getElementById('setting-language').value;
  const themeSel = document.getElementById('setting-theme');
  const themeName = themeSel.value;
  currentSettings.language = newLang;
  currentSettings.theme = themeName;

  const pickedTheme = themePresets[themeName];
  if (pickedTheme) {
    currentSettings.background = pickedTheme.background;
    currentSettings.foreground = pickedTheme.foreground;
    currentSettings.cursor = pickedTheme.cursor;
    currentSettings.selectionBackground = pickedTheme.selectionBackground;
  } else {
    currentSettings.background = document.getElementById('setting-bg').value;
    currentSettings.foreground = document.getElementById('setting-fg').value;
    currentSettings.cursor = document.getElementById('setting-cursor').value;
  }

  currentSettings.cursorBlink = document.getElementById('setting-cursor-blink').checked;
  currentSettings.cursorStyle = document.getElementById('setting-cursor-style').value;
  currentSettings.fontSize = parseInt(document.getElementById('setting-font-size').value, 10) || defaultSettings.fontSize;
  currentSettings.fontFamily = document.getElementById('setting-font-family').value || defaultSettings.fontFamily;
  currentSettings.fontWeight = document.getElementById('setting-font-weight').value;
  currentSettings.lineHeight = parseFloat(document.getElementById('setting-line-height').value) || defaultSettings.lineHeight;
  currentSettings.letterSpacing = parseFloat(document.getElementById('setting-letter-spacing').value) || defaultSettings.letterSpacing;
  currentSettings.tabStopWidth = parseInt(document.getElementById('setting-tab-width').value, 10) || defaultSettings.tabStopWidth;
  currentSettings.scrollback = parseInt(document.getElementById('setting-scrollback').value, 10);
  if (isNaN(currentSettings.scrollback)) currentSettings.scrollback = defaultSettings.scrollback;

  currentSettings.copyOnSelect = document.getElementById('setting-copy-select').checked;
  currentSettings.rightClickPaste = document.getElementById('setting-right-click-paste').checked;
  currentSettings.autoReconnect = document.getElementById('setting-auto-reconnect').checked;
  currentSettings.reconnectInterval = parseInt(document.getElementById('setting-reconnect-interval').value, 10) || defaultSettings.reconnectInterval;
  currentSettings.keepaliveInterval = parseInt(document.getElementById('setting-keepalive-interval').value, 10);
  if (isNaN(currentSettings.keepaliveInterval)) currentSettings.keepaliveInterval = defaultSettings.keepaliveInterval;

  currentSettings.term = document.getElementById('setting-term').value;
  currentSettings.colorterm = document.getElementById('setting-colorterm').value;
  currentSettings.autoFit = document.getElementById('setting-auto-fit').checked;
  currentSettings.termCols = parseInt(document.getElementById('setting-term-cols').value, 10) || defaultSettings.termCols;
  currentSettings.termRows = parseInt(document.getElementById('setting-term-rows').value, 10) || defaultSettings.termRows;

  saveSettings();
  updateI18n();
  applyTerminalSettings();
  applyConnectionSettings();
  closeSettings();
}

function resetSettings() {
  currentSettings = { ...defaultSettings };
  saveSettings();
  updateI18n();
  applyTerminalSettings();
  applyConnectionSettings();
  openSettings();
}

async function refreshSessions() {
  try {
    const [response, capabilities] = await Promise.all([
      fetch(appendToken('/api/sessions')), fetch(appendToken('/api/backends'))
    ]);
    if ([response.status, capabilities.status].some(status => status === 401 || status === 403)) {
      location.href = '/login';
      return;
    }
    if (!response.ok || (!capabilities.ok && capabilities.status !== 404)) throw new Error(t('connectionError'));
    tmuxAvailable = capabilities.ok && (await capabilities.json()).tmux === true;
    const tmuxButton = document.getElementById('new-tmux-btn');
    if (tmuxButton) {
      tmuxButton.disabled = !tmuxAvailable;
      tmuxButton.title = tmuxAvailable ? '+ tmux' : t('tmuxUnavailable');
    }
    const sessList = await response.json();
    const querySid = getQuerySession();
    const queryBackend = new URLSearchParams(location.search).get('backend') === 'tmux' ? 'tmux' : 'pty';
    if (querySid && !sessList.some(session => session.id === querySid)) {
      sessList.push({ id: querySid, backend: queryBackend });
    }
    sessList
      .filter(session => !session.owner || session.owner === deviceId || session.id === querySid)
      .forEach(session => createTab(session.id, false, session.backend || 'pty', session));
    const initial = tabs.find(tab => tab.id === querySid)
      || visibleTabs().find(tab => tab.id === activeTabId) || visibleTabs()[0];
    if (initial) switchTab(initial.id);
    loadError = false;
    updateI18n();
    updateEmptyState();
  } catch (err) {
    loadError = true;
    showNotice('loadFailed');
    renderStatus();
  }
}

async function init() {
  // Drop ?token= from the address bar: the server has already issued an
  // auth cookie for this session, so the token does not need to stay in
  // browser history.
  const urlParams = new URLSearchParams(location.search);
  if (urlParams.has('token')) {
    urlParams.delete('token');
    const qs = urlParams.toString();
    history.replaceState({}, '', qs ? '?' + qs : location.pathname);
  }
  try {
    await refreshSessions();
    updateI18n();
  } catch (e) {
    loadError = true;
    console.error('init failed', e);
    updateI18n();
  }
  updateEmptyState();
  renderStatus();
}

// Capture phase: xterm consumes (stopPropagation) keys it handles on its
// textarea, so a bubble-phase listener never sees them while a terminal is
// focused. Handling at window-capture intercepts before that happens; keys
// we don't claim must continue propagating to xterm untouched.
window.addEventListener('keydown', (e) => {
  const modal = document.getElementById('settings-modal');
  if (modal.classList.contains('active')) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSettings(); }
    else if (e.key === 'Tab') {
      const focusable = [...modal.querySelectorAll('button, input, select')].filter(el => !el.disabled && el.getClientRects().length);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    return;
  }
  if (e.target && e.target.isContentEditable) return;
  const swallow = () => { e.preventDefault(); e.stopPropagation(); };
  if (e.key === 'F3') {
    const tab = tabs.find(t => t.id === activeTabId);
    if (tab && tab.searchAddon && tab.searchTerm) {
      swallow();
      if (e.shiftKey) tab.searchAddon.findPrevious(tab.searchTerm);
      else tab.searchAddon.findNext(tab.searchTerm);
    }
    return;
  }
  // Alt+N / Alt+W reach the page in every mainstream browser, unlike
  // Ctrl+Shift+T / Ctrl+Shift+W which Chrome/Firefox handle natively
  // (reopen closed tab / close the whole window) before the page sees them.
  if (e.altKey && !e.ctrlKey && !e.shiftKey) {
    if (e.code === 'KeyN') {
      swallow();
      newTerminal();
    } else if (e.code === 'KeyW') {
      swallow();
      if (activeTabId) closeTab(activeTabId);
    }
    return;
  }
  if (!e.ctrlKey || !e.shiftKey) return;
  // Fallback for contexts that do deliver Ctrl+Shift+T/W (e.g. installed PWA).
  if (e.key === 'T' || e.key === 't') {
    swallow();
    newTerminal();
  } else if (e.key === 'W' || e.key === 'w') {
    swallow();
    if (activeTabId) closeTab(activeTabId);
  } else if (e.key === 'F' || e.key === 'f') {
    swallow();
    const tab = tabs.find(t => t.id === activeTabId);
    if (!tab || !tab.searchAddon) return;
    const needle = prompt(t('search'), tab.searchTerm);
    if (needle === null) return;
    tab.searchTerm = needle.trim();
    if (tab.searchTerm) tab.searchAddon.findNext(tab.searchTerm);
  }
}, true);

init();
updateLayout();
renderShortcutBar();
