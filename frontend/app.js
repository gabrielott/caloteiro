// ── Configuration ──────────────────────────────────────────────────────────────
const API_URL = 'https://tcsdgnqkxvrhq27a6zsmokqeqa0taccz.lambda-url.us-east-1.on.aws/';

// ── Translations ───────────────────────────────────────────────────────────────

const TRANSLATIONS = {
  en: {
    subtitle:        'Track debts with friends',
    tab_login:       'Login',
    tab_register:    'Join / Create group',
    group_name:      'Group name',
    group_code:      'Group code',
    group_code_hint: 'First person to join sets the code. Share it with your friends.',
    username:        'Username',
    password:        'Password',
    btn_login:       'Login',
    btn_register:    'Join / Create group',
    logout:          'Logout',
    refresh:         'Refresh',
    balances:        'Balances',
    record_debt:     'Record a Debt',
    debt_history:    'Debt History',
    owes:            'owes',
    amount:          'Amount',
    description:     'Description (optional)',
    add:             'Add',
    all_settled:     'All settled up!',
    to_settle:       'To settle:',
    pays:            'pays',
    no_debts:        'No debts recorded yet.',
    by:              'by',
    delete:          'Delete',
    currency:        '$',
    tab_debt:        'Debt',
    tab_payment:     'Payment',
    paid:            'paid',
    share:           'Invite',
    copied:          'Copied!',
    prompt_code:     'Enter the group code to include in the link:',
    err_fill_all:        'Please fill in all fields.',
    err_select_users:    'Select debtor and creditor.',
    err_same_user:       'Debtor and creditor must be different.',
    err_invalid_amount:  'Enter a valid positive amount.',
    err_max_amount:      'Amount cannot exceed $10,000,000.',
    owe_you_total:    'People owe you {amount} in total',
    you_owe_total:    'You owe people {amount} in total',
    show_balances:    'Show all balances',
    hide_balances:    'Hide all balances',
    show_all_events:  'Show all events',
    show_all_settlements: 'Show all',
    payment_info_btn:    'Payment',
    payment_modal_title: 'Your payment info',
    payment_modal_hint:  'How others can pay you (Pix key, IBAN, PayPal, etc.). Visible to everyone in the group.',
    save:                'Save',
    cancel:              'Cancel',
    copy:                'Copy',
    no_payment_info:     'No payment info set',
  },
  pt: {
    subtitle:        'Proteja-se do seu amigo caloteiro',
    tab_login:       'Entrar',
    tab_register:    'Entrar / Criar grupo',
    group_name:      'Nome do grupo',
    group_code:      'Código do grupo',
    group_code_hint: 'Quem cria o grupo define o código. Mande o código pros caloteiros.',
    username:        'Usuário',
    password:        'Senha',
    btn_login:       'Entrar',
    btn_register:    'Entrar / Criar grupo',
    logout:          'Sair',
    refresh:         'Atualizar',
    balances:        'Saldos',
    record_debt:     'Registrar Dívida',
    debt_history:    'Histórico',
    owes:            'deve para',
    amount:          'Valor',
    description:     'Descrição (opcional)',
    add:             'Adicionar',
    all_settled:     'Tudo quitado!',
    to_settle:       'Para quitar:',
    pays:            'paga',
    no_debts:        'Nenhuma dívida registrada.',
    by:              'por',
    delete:          'Excluir',
    currency:        'R$\u00a0',
    tab_debt:        'Dívida',
    tab_payment:     'Pagamento',
    paid:            'pagou',
    share:           'Convidar',
    copied:          'Copiado!',
    prompt_code:     'Digite o código do grupo para incluir no link:',
    err_fill_all:        'Preencha todos os campos.',
    err_select_users:    'Selecione devedor e credor.',
    err_same_user:       'Devedor e credor devem ser diferentes.',
    err_invalid_amount:  'Insira um valor positivo válido.',
    err_max_amount:      'O valor não pode exceder R$10.000.000.',
    owe_you_total:    'Te devem {amount} no total',
    you_owe_total:    'Você deve {amount} no total',
    show_balances:    'Mostrar todos os saldos',
    hide_balances:    'Ocultar saldos',
    show_all_events:  'Mostrar todos os eventos',
    show_all_settlements: 'Mostrar todas',
    payment_info_btn:    'Pagamento',
    payment_modal_title: 'Seus dados de pagamento',
    payment_modal_hint:  'Como te pagar (chave Pix, banco, PayPal, etc.). Visível para todos no grupo.',
    save:                'Salvar',
    cancel:              'Cancelar',
    copy:                'Copiar',
    no_payment_info:     'Sem dados de pagamento',
  },
};

let lang = 'en';

function t(key) {
  return (TRANSLATIONS[lang] || TRANSLATIONS.en)[key] || TRANSLATIONS.en[key] || key;
}

function fmt(amount) {
  return t('currency') + Math.abs(amount).toFixed(2);
}

function detectLang() {
  const saved = localStorage.getItem('caloteiro_lang');
  if (saved && TRANSLATIONS[saved]) return saved;
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

function setLang(l) {
  if (!TRANSLATIONS[l]) return;
  lang = l;
  localStorage.setItem('caloteiro_lang', l);
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
  applyLang();
}

function applyLang() {
  // Lang switcher buttons (there are two sets: login + header)
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  // Login card
  $('subtitle').textContent          = t('subtitle');
  $('group-input').placeholder       = t('group_name');
  $('group-code-input').placeholder  = t('group_code');
  $('group-code-hint').textContent   = t('group_code_hint');
  $('username-input').placeholder    = t('username');
  $('password-input').placeholder    = t('password');

  // Mode tabs
  document.querySelector('[data-mode="login"]').textContent    = t('tab_login');
  document.querySelector('[data-mode="register"]').textContent = t('tab_register');

  // Submit button label follows current mode
  $('submit-btn').textContent = authMode === 'login' ? t('btn_login') : t('btn_register');

  // Header buttons
  $('payment-info-btn').textContent = t('payment_info_btn');
  $('share-btn').textContent   = t('share');
  $('logout-btn').textContent  = t('logout');
  $('refresh-btn').textContent = t('refresh');

  // Payment modal
  $('payment-modal-title').textContent = t('payment_modal_title');
  $('payment-modal-hint').textContent  = t('payment_modal_hint');
  $('payment-save-btn').textContent    = t('save');
  $('payment-cancel-btn').textContent  = t('cancel');

  // Section headings
  $('balances-heading').textContent    = t('balances');
  $('record-debt-heading').textContent = t('record_debt');
  $('debt-history-heading').textContent = t('debt_history');

  // Form labels
  $('owes-label').textContent          = t('owes');
  $('amount-input').placeholder        = t('amount');
  $('description-input').placeholder   = t('description');
  $('add-debt-btn').textContent        = t('add');

  // Entry type tabs
  document.querySelector('[data-type="debt"]').textContent    = t('tab_debt');
  document.querySelector('[data-type="payment"]').textContent = t('tab_payment');
  $('owes-label').textContent = entryType === 'payment' ? t('paid') : t('owes');

  // History "show all" checkbox label
  $('show-all-label').textContent = t('show_all_events');

  // Re-render dynamic content so "owes", "by", "Delete", etc. update
  render();
}

// ── State ──────────────────────────────────────────────────────────────────────

const state = {
  group:        '',
  username:     '',
  password:     '',
  group_code:   '',
  users:        [],
  debts:        [],
  payment_info: {},
};

let balancesExpanded   = false;
let showAllHistory     = false;
let showAllSettlements = false;

// ── API ────────────────────────────────────────────────────────────────────────

async function api(body) {
  const res = await fetch(API_URL, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function creds() {
  return { group: state.group, username: state.username, password: state.password };
}

// ── Entry type toggle ──────────────────────────────────────────────────────────

let entryType = 'debt';

function setEntryType(type) {
  entryType = type;
  document.querySelectorAll('.entry-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.type === type);
  });
  $('owes-label').textContent = type === 'payment' ? t('paid') : t('owes');
}

// ── Mode toggle ────────────────────────────────────────────────────────────────

let authMode = 'login';

function setMode(mode) {
  authMode = mode;
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.mode === mode);
  });
  $('group-code-hint').hidden = (mode === 'login');
  $('group-code-wrap').hidden = (mode === 'login');
  $('submit-btn').textContent = mode === 'login' ? t('btn_login') : t('btn_register');
  setError('login-error', '');
}

// ── Auth actions ───────────────────────────────────────────────────────────────

async function submitAuth() {
  if (authMode === 'login') await login();
  else await register();
}

async function login() {
  const group    = $('group-input').value.trim().toLowerCase();
  const username = $('username-input').value.trim().toLowerCase();
  const password = $('password-input').value;

  setError('login-error', '');
  if (!group || !username || !password) return setError('login-error', t('err_fill_all'));

  setDisabled('submit-btn', true);
  try {
    await api({ action: 'login', group, username, password });
    applySession(group, username, password);
  } catch (e) {
    setError('login-error', e.message);
  } finally {
    setDisabled('submit-btn', false);
  }
}

async function register() {
  const group      = $('group-input').value.trim().toLowerCase();
  const group_code = $('group-code-input').value;
  const username   = $('username-input').value.trim().toLowerCase();
  const password   = $('password-input').value;

  setError('login-error', '');
  if (!group || !group_code || !username || !password) return setError('login-error', t('err_fill_all'));

  setDisabled('submit-btn', true);
  try {
    await api({ action: 'register', group, group_code, username, password });
    applySession(group, username, password, group_code);
  } catch (e) {
    setError('login-error', e.message);
  } finally {
    setDisabled('submit-btn', false);
  }
}

function applySession(group, username, password, group_code = '') {
  Object.assign(state, { group, username, password, group_code, users: [], debts: [], payment_info: {} });
  localStorage.setItem('caloteiro', JSON.stringify({ group, username, password, group_code }));
  showApp();
  loadData();
}

function logout() {
  localStorage.removeItem('caloteiro');
  Object.assign(state, { group: '', username: '', password: '', group_code: '', users: [], debts: [], payment_info: {} });
  showLogin();
}

function copyInviteLink() {
  let code = state.group_code;

  if (!code) {
    code = window.prompt(t('prompt_code'));
    if (!code) return;
    // Save so the prompt doesn't appear again
    state.group_code = code;
    const saved = JSON.parse(localStorage.getItem('caloteiro') || '{}');
    localStorage.setItem('caloteiro', JSON.stringify({ ...saved, group_code: code }));
  }

  const url = `${location.origin}${location.pathname}#g=${encodeURIComponent(state.group)}&c=${encodeURIComponent(code)}`;
  navigator.clipboard.writeText(url).then(() => {
    const btn = $('share-btn');
    const orig = btn.textContent;
    btn.textContent = t('copied');
    setTimeout(() => { btn.textContent = orig; }, 2000);
  });
}

// ── Data actions ───────────────────────────────────────────────────────────────

async function loadData() {
  setError('app-error', '');
  try {
    const data = await api({ action: 'get_data', ...creds() });
    state.users        = data.users;
    state.debts        = data.debts;
    state.payment_info = data.payment_info || {};
    render();
  } catch (e) {
    flashError('app-error', e.message);
  }
}

async function addDebt() {
  const debtor      = $('debtor-select').value;
  const creditor    = $('creditor-select').value;
  const amount      = parseFloat($('amount-input').value);
  const description = $('description-input').value.trim();

  setError('add-error', '');
  if (!debtor || !creditor)   return setError('add-error', t('err_select_users'));
  if (debtor === creditor)    return setError('add-error', t('err_same_user'));
  if (!amount || amount <= 0) return setError('add-error', t('err_invalid_amount'));
  if (amount > 10_000_000)    return setError('add-error', t('err_max_amount'));

  setDisabled('add-debt-btn', true);
  try {
    const result = await api({ action: 'add_debt', ...creds(), debtor, creditor, amount, description, type: entryType });
    state.debts.unshift({
      id: result.id,
      debtor,
      creditor,
      amount: Math.round(amount * 100) / 100,
      description,
      type: entryType,
      created_by: state.username,
      created_at: Math.floor(Date.now() / 1000),
    });
    $('amount-input').value      = '';
    $('description-input').value = '';
    render();
  } catch (e) {
    setError('add-error', e.message);
  } finally {
    setDisabled('add-debt-btn', false);
  }
}

function openPaymentInfo() {
  $('payment-info-input').value = state.payment_info[state.username] || '';
  setError('payment-modal-error', '');
  $('payment-modal').hidden = false;
  $('payment-info-input').focus();
}

function closePaymentInfo() {
  $('payment-modal').hidden = true;
}

async function savePaymentInfo() {
  const value = $('payment-info-input').value.trim();
  setError('payment-modal-error', '');
  setDisabled('payment-save-btn', true);
  try {
    await api({ action: 'set_payment_info', ...creds(), payment_info: value });
    if (value) state.payment_info[state.username] = value;
    else       delete state.payment_info[state.username];
    closePaymentInfo();
    render();
  } catch (e) {
    setError('payment-modal-error', e.message);
  } finally {
    setDisabled('payment-save-btn', false);
  }
}

let openPopover = null;

function closeOpenPopover() {
  if (openPopover) {
    openPopover.remove();
    openPopover = null;
  }
}

function togglePaymentPopover(wrap, user) {
  if (openPopover && openPopover.dataset.user === user) {
    closeOpenPopover();
    return;
  }
  closeOpenPopover();

  const info = state.payment_info[user] || '';
  const pop  = document.createElement('div');
  pop.className   = 'payment-popover';
  pop.dataset.user = user;

  const infoEl = document.createElement('div');
  infoEl.className = 'payment-popover-info';
  if (info) {
    infoEl.textContent = info;
  } else {
    infoEl.textContent = t('no_payment_info');
    infoEl.classList.add('empty');
  }
  pop.appendChild(infoEl);

  if (info) {
    const copy = document.createElement('button');
    copy.className   = 'payment-popover-copy';
    copy.type        = 'button';
    copy.textContent = t('copy');
    copy.addEventListener('click', () => {
      navigator.clipboard.writeText(info).then(() => {
        copy.textContent = t('copied');
        setTimeout(closeOpenPopover, 1000);
      });
    });
    pop.appendChild(copy);
  }

  wrap.appendChild(pop);
  openPopover = pop;
}

function makeUserBlock(name) {
  const wrap   = document.createElement('span');
  wrap.className = 'username-wrap';
  const strong = document.createElement('strong');
  strong.textContent = name;
  const btn    = document.createElement('button');
  btn.className   = 'payment-pop-btn';
  btn.type        = 'button';
  btn.textContent = 'i';
  btn.setAttribute('aria-label', `${t('payment_info_btn')} — ${name}`);
  btn.addEventListener('click', e => {
    e.stopPropagation();
    togglePaymentPopover(wrap, name);
  });
  wrap.append(strong, btn);
  return wrap;
}

async function deleteDebt(id) {
  try {
    await api({ action: 'delete_debt', ...creds(), debt_id: id });
    state.debts = state.debts.filter(d => d.id !== id);
    render();
  } catch (e) {
    flashError('app-error', e.message);
  }
}

// ── Calculations ───────────────────────────────────────────────────────────────

function computeBalances() {
  const net = {};
  state.users.forEach(u => { net[u] = 0; });
  state.debts.forEach(d => {
    if (d.type === 'payment') {
      // A payment reduces existing debt: payer's balance improves, recipient's decreases
      net[d.debtor]   = (net[d.debtor]   || 0) + d.amount;
      net[d.creditor] = (net[d.creditor] || 0) - d.amount;
    } else {
      net[d.creditor] = (net[d.creditor] || 0) + d.amount;
      net[d.debtor]   = (net[d.debtor]   || 0) - d.amount;
    }
  });
  return net;
}

function computeSettlements() {
  // Net each pair of users along their actual transaction edge, so settlements
  // are only ever suggested between people who have a debt history together.
  const pairs = new Map();
  state.debts.forEach(d => {
    const [a, b] = d.debtor < d.creditor ? [d.debtor, d.creditor] : [d.creditor, d.debtor];
    const sign   = d.debtor === a ? 1 : -1;
    const value  = (d.type === 'payment' ? -d.amount : d.amount) * sign;
    const key    = `${a}|${b}`;
    const cur    = pairs.get(key) || { a, b, net: 0 };
    cur.net += value;
    pairs.set(key, cur);
  });

  const settlements = [];
  for (const { a, b, net } of pairs.values()) {
    if (net >  0.005) settlements.push({ from: a, to: b, amount:  net });
    else if (net < -0.005) settlements.push({ from: b, to: a, amount: -net });
  }
  settlements.sort((x, y) => y.amount - x.amount);
  return settlements;
}

// ── Rendering ──────────────────────────────────────────────────────────────────

function render() {
  renderSelects();
  renderBalances();
  renderDebts();
}

function renderSelects() {
  ['debtor-select', 'creditor-select'].forEach((id, idx) => {
    const sel  = $(id);
    const prev = sel.value;
    sel.replaceChildren();
    state.users.forEach(u => {
      const opt = document.createElement('option');
      opt.value       = u;
      opt.textContent = u;
      sel.appendChild(opt);
    });
    if (prev && state.users.includes(prev)) {
      sel.value = prev;
    } else if (idx === 0) {
      sel.value = state.username;
    } else {
      const other = state.users.find(u => u !== state.username);
      if (other) sel.value = other;
    }
  });
}

function makeSummaryLine(key, amount, cls) {
  const [before, after = ''] = t(key).split('{amount}');
  const line   = document.createElement('div');
  line.className = `summary-line ${cls}`;
  const strong = document.createElement('strong');
  strong.textContent = fmt(amount);
  line.append(document.createTextNode(before), strong, document.createTextNode(after));
  return line;
}

function renderBalances() {
  const net         = computeBalances();
  const settlements = computeSettlements();

  // Top-level summary: gross totals owed to and by the logged-in user.
  // Use pair-level settlements so the figures reflect actual debt edges,
  // not a single netted-across-the-group number.
  const owedToMe = settlements
    .filter(s => s.to === state.username)
    .reduce((sum, s) => sum + s.amount, 0);
  const owedByMe = settlements
    .filter(s => s.from === state.username)
    .reduce((sum, s) => sum + s.amount, 0);

  const summary = $('balance-summary');
  summary.replaceChildren();
  if (owedToMe < 0.005 && owedByMe < 0.005) {
    summary.textContent = t('all_settled');
    summary.className   = 'balance-summary zero';
  } else {
    summary.className = 'balance-summary';
    if (owedToMe >= 0.005) summary.appendChild(makeSummaryLine('owe_you_total', owedToMe, 'positive'));
    if (owedByMe >= 0.005) summary.appendChild(makeSummaryLine('you_owe_total', owedByMe, 'negative'));
  }

  // Per-user chips live behind the toggle
  const balDiv = $('balances');
  balDiv.replaceChildren();
  Object.entries(net).forEach(([user, bal]) => {
    const cls  = bal >  0.005 ? 'positive' : bal < -0.005 ? 'negative' : 'zero';
    const sign = bal >  0.005 ? '+' : '';
    const chip = document.createElement('span');
    chip.className   = `chip ${cls}`;
    chip.textContent = `${user}: ${sign}${fmt(bal)}`;
    balDiv.appendChild(chip);
  });
  balDiv.hidden = !balancesExpanded;

  const toggle = $('balances-toggle');
  toggle.hidden      = state.users.length <= 1;
  toggle.textContent = balancesExpanded ? t('hide_balances') : t('show_balances');

  const setDiv = $('settlements');
  setDiv.replaceChildren();
  openPopover = null;  // any prior popover lived inside the cleared subtree
  if (settlements.length === 0) {
    setDiv.textContent = t('all_settled');
    return;
  }

  const visible = showAllSettlements
    ? settlements
    : settlements.filter(s => s.from === state.username || s.to === state.username);

  const header = document.createElement('div');
  header.className  = 'settle-header';
  const label = document.createElement('span');
  label.className   = 'settle-label';
  label.textContent = t('to_settle');

  const cbWrap = document.createElement('label');
  cbWrap.className = 'show-all-toggle';
  const cb = document.createElement('input');
  cb.type    = 'checkbox';
  cb.checked = showAllSettlements;
  cb.addEventListener('change', e => {
    showAllSettlements = e.target.checked;
    renderBalances();
  });
  const cbText = document.createElement('span');
  cbText.textContent = t('show_all_settlements');
  cbWrap.append(cb, cbText);

  header.append(label, cbWrap);
  setDiv.appendChild(header);

  visible.forEach(s => {
    const row = document.createElement('div');
    row.className = 'settle-row';
    row.append(makeUserBlock(s.from), ` ${t('pays')} `, makeUserBlock(s.to), ` ${fmt(s.amount)}`);
    setDiv.appendChild(row);
  });
}

function renderDebts() {
  const list = $('debts-list');
  list.replaceChildren();

  const visible = showAllHistory
    ? state.debts
    : state.debts.filter(d => d.debtor === state.username || d.creditor === state.username);

  if (visible.length === 0) {
    const msg = document.createElement('div');
    msg.className   = 'empty-msg';
    msg.textContent = t('no_debts');
    list.appendChild(msg);
    return;
  }

  visible.forEach(d => {
    const isPayment = d.type === 'payment';

    const item = document.createElement('div');
    item.className = isPayment ? 'debt-item payment-item' : 'debt-item';

    const title    = document.createElement('div');
    title.className = 'debt-title';
    const debtor   = document.createElement('span');
    debtor.className   = 'person';
    debtor.textContent = d.debtor;
    const creditor = document.createElement('span');
    creditor.className   = 'person';
    creditor.textContent = d.creditor;
    const amountEl = document.createElement('span');
    amountEl.className   = 'amount';
    amountEl.textContent = fmt(d.amount);
    const verb = isPayment ? t('paid') : t('owes');
    title.append(debtor, ` ${verb} `, creditor, ' ', amountEl);

    if (isPayment) {
      const badge = document.createElement('span');
      badge.className   = 'payment-badge';
      badge.textContent = t('tab_payment');
      title.prepend(badge);
    }

    const date = new Date(d.created_at * 1000).toLocaleDateString(
      lang === 'pt' ? 'pt-BR' : 'en-US',
      { month: 'short', day: 'numeric', year: 'numeric' }
    );
    const meta = document.createElement('div');
    meta.className   = 'debt-meta';
    meta.textContent = `${date} · ${t('by')} ${d.created_by}`;

    if (d.description) {
      const desc = d.description.length > 150 ? d.description.slice(0, 150) + '…' : d.description;
      const descEl = document.createElement('div');
      descEl.className   = 'debt-desc';
      descEl.textContent = desc;
      meta.appendChild(descEl);
    }

    const main = document.createElement('div');
    main.className = 'debt-main';
    main.append(title, meta);
    item.appendChild(main);

    if (d.created_by === state.username) {
      const btn = document.createElement('button');
      btn.className   = 'btn danger';
      btn.textContent = t('delete');
      btn.addEventListener('click', () => deleteDebt(d.id));
      item.appendChild(btn);
    }

    list.appendChild(item);
  });
}

// ── Invite link ────────────────────────────────────────────────────────────────

function checkInviteHash() {
  if (!location.hash) return;
  const params = new URLSearchParams(location.hash.slice(1));
  const g = params.get('g');
  const c = params.get('c');
  if (!g || !c) return;

  // Pre-fill join form and switch to register tab
  setMode('register');
  $('group-input').value      = decodeURIComponent(g);
  $('group-code-input').value = decodeURIComponent(c);

  // Clean hash from URL so refreshing doesn't re-trigger
  history.replaceState(null, '', location.pathname + location.search);
}

// ── View switching ─────────────────────────────────────────────────────────────

function showLogin() {
  $('app-view').hidden   = true;
  $('login-view').hidden = false;
  $('group-input').value      = '';
  $('group-code-input').value = '';
  $('username-input').value   = '';
  $('password-input').value   = '';
  setMode('login');
}

function showApp() {
  $('login-view').hidden = true;
  const appView = $('app-view');
  appView.hidden = false;
  appView.animate(
    [
      { opacity: 0, transform: 'translateY(20px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 320, easing: 'cubic-bezier(0.22, 0.68, 0, 1.1)', fill: 'forwards' }
  );
  window.scrollTo({ top: 0, behavior: 'instant' });
  $('header-group').textContent = state.group;
  $('header-user').textContent  = state.username;
}

// ── DOM helpers ────────────────────────────────────────────────────────────────

function $(id) { return document.getElementById(id); }
function setDisabled(id, val) { $(id).disabled = val; }

function setError(id, msg) {
  const el    = $(id);
  el.textContent = msg;
  el.hidden      = !msg;
}

function flashError(id, msg) {
  setError(id, msg);
  if (msg) setTimeout(() => setError(id, ''), 6000);
}

// ── Event wiring ───────────────────────────────────────────────────────────────

function wireEvents() {
  document.querySelectorAll('.mode-tab').forEach(tab => {
    tab.addEventListener('click', () => setMode(tab.dataset.mode));
  });
  document.querySelectorAll('.entry-tab').forEach(tab => {
    tab.addEventListener('click', () => setEntryType(tab.dataset.type));
  });
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });
  $('submit-btn').addEventListener('click', submitAuth);
  $('share-btn').addEventListener('click', copyInviteLink);
  $('logout-btn').addEventListener('click', logout);
  $('refresh-btn').addEventListener('click', loadData);
  $('payment-info-btn').addEventListener('click', openPaymentInfo);
  $('payment-save-btn').addEventListener('click', savePaymentInfo);
  $('payment-cancel-btn').addEventListener('click', closePaymentInfo);
  $('payment-modal').addEventListener('click', e => {
    if (e.target.id === 'payment-modal') closePaymentInfo();
  });
  $('add-debt-btn').addEventListener('click', addDebt);
  $('balances-toggle').addEventListener('click', () => {
    balancesExpanded = !balancesExpanded;
    renderBalances();
  });
  $('show-all-history').addEventListener('change', e => {
    showAllHistory = e.target.checked;
    renderDebts();
  });
  $('password-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') submitAuth();
  });
  document.addEventListener('click', e => {
    if (!openPopover) return;
    if (openPopover.contains(e.target)) return;
    closeOpenPopover();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeOpenPopover();
  });
}

// ── Initialisation ─────────────────────────────────────────────────────────────

function init() {
  wireEvents();
  lang = detectLang();
  setLang(lang);       // applies lang + renders all text
  setEntryType('debt'); // initialize entry type tabs

  try {
    const saved = JSON.parse(localStorage.getItem('caloteiro') || 'null');
    if (saved && saved.group && saved.username && saved.password) {
      Object.assign(state, { group_code: '', ...saved });
      showApp();
      loadData();
      return;
    }
  } catch (_) { /* ignore */ }

  showLogin();
  checkInviteHash();
}

init();
