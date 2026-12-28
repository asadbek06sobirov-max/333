'use strict';
const R2 = 'https://i.ibb.co/';
const SHOP_LAT = '56.082198';
const SHOP_LON = '37.923593';

const ZONES = {
  lesnoy: { id: 'lesnoy', name: 'Лесной', freeFrom: 1000, fee: 199, time: '35–45 мин' },
  zelenogradskiy: { id: 'zelenogradskiy', name: 'Зеленоградский', freeFrom: 2000, fee: 299, time: '40–55 мин' },
  sofrino: { id: 'sofrino', name: 'Софрино', freeFrom: 2500, fee: 399, time: '50–65 мин' },
  pravdinskiy: { id: 'pravdinskiy', name: 'Правдинский', freeFrom: 2500, fee: 399, time: '45–60 мин' },
  tishkovo: { id: 'tishkovo', name: 'Тишково', freeFrom: 3000, fee: 399, time: '55–75 мин' }
};

const PROMOS = {
  LOVE10: { code: 'LOVE10', type: 'percent', value: 10, label: 'Скидка 10% по промокоду LOVE10' },
  SUSHI200: { code: 'SUSHI200', type: 'fixed', value: 200, minSum: 1500, label: 'Скидка 200 ₽ от 1 500 ₽' }
};

const SETS = [
  ['ilya','Илья Муромец',1500,3199,'gFPRX6cw/IMG-9203','Крабовый альянс, Крем-рыба, Черная жемчужина гриль, Лазурный, Дар океана гриль, Золотой петушок гриль, Морская искра гриль',true],
  ['dobrynya','Добрыня Никитич',1100,2129,'1JMBfT1h/IMG-9205.jpg','Крабовый альянс, Филадельфия, Золотой петушок гриль, Розовый бриз гриль, Морская искра гриль',false],
  ['alesha','Алёша Попович',720,1099,'Q3tFtfDR/IMG-9206.jpg','Лазурный, Дар океана гриль, Золотой петушок гриль',false],
  ['svidanie','Первое свидание',980,2199,'LXSt6B52/IMG-9208','Филадельфия премиум, Креветка грин, Курочка гриль, Сэндвич калифорния',false],
  ['feierverk','Сет «Фейерверк» + «Новогодний»',0,3299,'RpTrNdgR/IMG-9209','Филадельфия, Крабовый, Коралловый гриль, Дабл гриль, Калифорния гриль, хосомаки с огурцом. В подарок «Новогодний»: Сливочная мидия, Чикен лава, хосомаки с кальмаром гриль и с крабом гриль. Декабрь и январь, кроме 31 декабря',false],
  ['novogodniy','Сет «Новогодний»',0,1119,'GQwVm944/IMG-9210','Сливочная мидия, Чикен лава, хосомаки с кальмаром гриль и с крабом',false],
  ['ivan','Иван да Марья',2100,3499,'5h7dbLyh/IMG-9211','Филадельфия, Калифорния гриль, Чикен лава, Коралл, хосомаки лосось гриль, Калифорния смайл гриль, Смак гриль, Филадельфия гриль, Курочка гриль, хосомаки кальмар гриль',true],
  ['aristokrat','Аристократ',1130,1649,'S4BjR5sq/IMG-9212','Калифорния смайл гриль, Калифорния в кунжуте, Смак гриль, Безумец гриль, хосомаки с огурцом и с тамаго',false],
  ['lyubimka','Любимка',1200,2699,'SwTQz6G8/IMG-9213','Черная жемчужина, Угорь спайси гриль, Филадельфия спайси, Креветка грин, Кальмар унаги гриль',false]
].map(([id,name,weight,price,img,text,hit]) => ({id,name,weight,price,img,text,hit,cat:'СЕТЫ'}));

const CATEGORIES = ['СЕТЫ','БЕНТО LOVE','ПРЕМИУМ СЕТЫ','РОЛЛЫ','СУШИ','ПИЦЦА','КОМБО','ВОК И ПОКЕ','ВЕГЕТАРИАНСКОЕ','ЗАКУСКИ','СУПЫ','СОУСЫ'];
const SET_CATS = new Set(['СЕТЫ','ПРЕМИУМ СЕТЫ']);

const EXTRAS = [
  {id:'extra-set', name:'Набор топпингов', price:95},
  {id:'sauce-soy', name:'Соевый соус', price:40},
  {id:'ginger', name:'Имбирь', price:40},
  {id:'wasabi', name:'Васаби', price:40},
  {id:'sauce-cheese', name:'Сырный соус', price:90},
  {id:'upsell-roll', name:'Ролл «Калифорния гриль» (Акция)', price:249, isUpsell:true}
];

const STORIES = [
  {
    id: 's1', cls: 'story-card--1', tag: 'Акция', cardTitle: 'Сет в подарок к «Фейерверку»',
    title: 'Два сета по цене одного!',
    text: 'Закажите большой праздничный сет «Фейерверк» и получите сет «Новогодний» в подарок автоматически в составе.',
    actionLabel: 'Смотреть сет', itemId: 'feierverk'
  },
  {
    id: 's2', cls: 'story-card--2', tag: 'Доставка', cardTitle: 'Бесплатно по Лесному от 1 000 ₽',
    title: 'Честные тарифы по районам',
    text: 'Лесной — бесплатно от 1 000 ₽ (иначе 199 ₽). Зеленоградский — от 2 000 ₽. Софрино и Правдинский — от 2 500 ₽. Тишково — от 3 000 ₽.',
    actionLabel: 'Выбрать мой район', openZones: true
  },
  {
    id: 's3', cls: 'story-card--3', tag: 'Промокод', cardTitle: 'Скидка 10% по коду LOVE10',
    title: 'Промокод LOVE10 на первый заказ',
    text: 'Введите LOVE10 в корзине перед оформлением заказа и получите скидку 10% на всё меню.',
    actionLabel: 'Применить LOVE10', applyCode: 'LOVE10'
  },
  {
    id: 's4', cls: 'story-card--4', tag: 'Самовывоз', cardTitle: 'Забрать самому — 0 ₽ всегда',
    title: 'Самовывоз с ул. Пушкина, 8Б',
    text: 'Забирайте горячие сеты без минимальной суммы и платы за доставку. Построим маршрут прямо в навигаторе!',
    actionLabel: 'Открыть адрес и карты', openInfo: 'shops'
  }
];

const ALL = [...SETS, ...EXTRAS];
const byId = id => ALL.find(p => p.id === id);

const $ = id => document.getElementById(id);
const tg = window.Telegram && window.Telegram.WebApp;
const inTg = !!tg && tg.platform !== 'unknown';
const money = n => Math.max(0, Math.round(n)).toLocaleString('ru-RU') + ' ₽';
const haptic = (type = 'light') => {
  try {
    if (type === 'success' || type === 'error') tg.HapticFeedback.notificationOccurred(type);
    else tg.HapticFeedback.impactOccurred(type);
  } catch (e) {}
};
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v !== null ? v : d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

const cart = load('sl_cart', {});
Object.keys(cart).forEach(id => { if (!byId(id)) delete cart[id]; });
const favs = load('sl_fav', []);
let ordersHistory = load('sl_orders', []);
let currentZoneId = load('sl_zone', 'lesnoy');
if (!ZONES[currentZoneId]) currentZoneId = 'lesnoy';

let category = 'СЕТЫ';
let activeFilter = 'all';
let persons = 1;
let opened = null;
let detailId = null;
let receiveMode = 'Доставка';
let activePromo = null;
const MAX_QTY = 30;
let lastRemoved = null;
let undoTimer = null;

const getZone = () => ZONES[currentZoneId] || ZONES.lesnoy;
const isFav = id => favs.includes(id);
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const rawSum = () => Object.entries(cart).reduce((t, [id, q]) => t + (byId(id) ? byId(id).price * q : 0), 0);

function getDiscount() {
  const s = rawSum();
  if (!activePromo || !s) return 0;
  if (activePromo.minSum && s < activePromo.minSum) return 0;
  if (activePromo.type === 'percent') return Math.round(s * (activePromo.value / 100));
  return Math.min(s, activePromo.value);
}

const sum = () => Math.max(0, rawSum() - getDiscount());

function fee() {
  const s = sum();
  if (!s || receiveMode === 'Самовывоз') return 0;
  const z = getZone();
  return s < z.freeFrom ? z.fee : 0;
}

const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#F8FAFC"/><circle cx="200" cy="200" r="88" fill="#1F2937"/><circle cx="200" cy="200" r="74" fill="#FFFFFF"/><circle cx="200" cy="200" r="34" fill="#F47B20"/><circle cx="188" cy="188" r="10" fill="#52BD48"/></svg>');

function photo(p) {
  const img = document.createElement('img');
  let step = 0;
  img.className = 'product__img';
  img.alt = p.name;
  img.loading = 'lazy';
  img.onerror = () => {
    step += 1;
    if (step === 1 && p.img) img.src = R2 + p.img.replace(/\.jpg$/i, '') + '.jpg';
    else { img.onerror = null; img.src = PLACEHOLDER; }
  };
  img.src = 'images/' + p.id + '.jpg';
  return img;
}

function getNavHtml() {
  const yandexDeep = `yandexnavi://build_route_on_map?lat_to=${SHOP_LAT}&lon_to=${SHOP_LON}`;
  const yandexWeb = `https://yandex.ru/maps/?rtext=~${SHOP_LAT}%2C${SHOP_LON}&rtt=auto`;
  const dgisDeep = `dgis://2gis.ru/routeSearch/rsType/car/to/${SHOP_LON},${SHOP_LAT}`;
  const dgisWeb = `https://2gis.ru/geo/${SHOP_LON},${SHOP_LAT}`;
  const gmapsDeep = `comgooglemaps://?daddr=${SHOP_LAT},${SHOP_LON}&directionsmode=driving`;
  const gmapsWeb = `https://www.google.com/maps/dir/?api=1&destination=${SHOP_LAT},${SHOP_LON}`;

  return `
    <a class="nav-app-btn" href="${yandexDeep}" data-deep="${yandexDeep}" data-fallback="${yandexWeb}">Яндекс.Карты</a>
    <a class="nav-app-btn" href="${dgisDeep}" data-deep="${dgisDeep}" data-fallback="${dgisWeb}">2ГИС</a>
    <a class="nav-app-btn" href="${gmapsDeep}" data-deep="${gmapsDeep}" data-fallback="${gmapsWeb}">Google Карты</a>
  `;
}

function openNativeNavigator(deepUrl, fallbackUrl) {
  haptic('light');
  let appOpened = false;
  const onVis = () => {
    if (document.hidden) appOpened = true;
  };
  document.addEventListener('visibilitychange', onVis, { once: true });

  window.location.href = deepUrl;

  setTimeout(() => {
    document.removeEventListener('visibilitychange', onVis);
    if (!appOpened) {
      if (inTg && tg.openLink) tg.openLink(fallbackUrl);
      else window.open(fallbackUrl, '_blank', 'noopener');
    }
  }, 1100);
}

function updateKitchenStatus() {
  const now = new Date();
  const h = now.getHours();
  const isOpen = h >= 10 && h < 23;
  const dot = $('kitchenDot');
  if (dot) dot.classList.toggle('closed', !isOpen);
}

function renderZoneUI() {
  const z = getZone();
  if ($('headerZoneName')) $('headerZoneName').textContent = z.name;
  if ($('cartZoneLabel')) $('cartZoneLabel').textContent = `${z.name} · бесплатно от ${money(z.freeFrom)}`;

  const list = $('zoneList');
  if (list) {
    list.innerHTML = Object.values(ZONES).map(item => `
      <button type="button" class="zone-card ${item.id === currentZoneId ? 'active' : ''}" data-select-zone="${item.id}">
        <div>
          <span class="zone-card__name">${item.name}</span>
          <span class="zone-card__desc">Бесплатно от ${money(item.freeFrom)} · ~${item.time}</span>
        </div>
        <span class="zone-card__badge">${money(item.fee)}</span>
      </button>
    `).join('');
  }
}

function renderStories() {
  const strip = $('storiesStrip');
  if (!strip) return;
  strip.innerHTML = STORIES.map(s => `
    <button type="button" class="story-card ${s.cls}" data-story="${s.id}">
      <span class="story-card__tag">${s.tag}</span>
      <span class="story-card__title">${s.cardTitle}</span>
    </button>
  `).join('');
}

function openStory(storyId) {
  const s = STORIES.find(x => x.id === storyId);
  if (!s) return;
  haptic('light');
  $('storyBody').innerHTML = `
    <span class="story-card__tag">${s.tag}</span>
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    <button type="button" class="btn" id="storyActionBtn">${s.actionLabel}</button>
  `;
  $('storyModal').hidden = false;
  $('storyActionBtn').onclick = () => {
    $('storyModal').hidden = true;
    if (s.itemId) {
      detailId = s.itemId;
      renderDetail();
      openSheet('productSheet');
    } else if (s.openZones) {
      renderZoneUI();
      openSheet('zoneSheet');
    } else if (s.applyCode) {
      openSheet('cartSheet');
      if ($('promoInput')) $('promoInput').value = s.applyCode;
      applyPromoCode(s.applyCode);
    } else if (s.openInfo) {
      openInfo(s.openInfo);
    }
  };
}

function renderLiveTracker() {
  const box = $('liveTracker');
  if (!box) return;
  const active = ordersHistory[0];
  if (!active || !active.createdAt) {
    box.hidden = true;
    return;
  }
  const minsPassed = Math.floor((Date.now() - active.createdAt) / 60000);
  if (minsPassed > 120) {
    box.hidden = true;
    return;
  }
  let stage = 1;
  let stageTitle = 'Заказ передан на кухню';
  let stageSub = 'Администратор подтверждает детали · ~40 мин';
  if (minsPassed >= 3 && minsPassed < 22) {
    stage = 2;
    stageTitle = 'Сушисты готовят ваш заказ';
    stageSub = 'Свежие роллы уже крутятся на кухне';
  } else if (minsPassed >= 22 && minsPassed < 45) {
    stage = 3;
    stageTitle = active.receiveMode === 'Самовывоз' ? 'Заказ упакован и ждёт вас' : 'Курьер выехал к вам';
    stageSub = active.receiveMode === 'Самовывоз' ? 'Лесной, ул. Пушкина, 8Б' : 'Скоро позвоним в домофон';
  } else if (minsPassed >= 45) {
    stage = 4;
    stageTitle = 'Приятного аппетита!';
    stageSub = 'Оцените заказ в разделе «Заказы»';
  }

  box.hidden = false;
  box.innerHTML = `
    <div class="live-tracker__top">
      <span class="live-tracker__badge"><i class="live-tracker__pulse"></i>Активный заказ</span>
      <span class="live-tracker__num">${active.orderNum || ''} · ${money(active.total)}</span>
    </div>
    <div class="live-tracker__title">${stageTitle}</div>
    <div class="live-tracker__sub">${stageSub}</div>
    <div class="live-tracker__steps">
      <i class="${stage >= 1 ? 'on' : ''}"></i>
      <i class="${stage >= 2 ? 'on' : ''}"></i>
      <i class="${stage >= 3 ? 'on' : ''}"></i>
      <i class="${stage >= 4 ? 'on' : ''}"></i>
    </div>
  `;
  box.onclick = () => {
    renderOrders();
    openSheet('ordersSheet');
  };
}

function stepper(id) {
  const q = cart[id] || 0;
  const plusDisabled = q >= MAX_QTY ? ' disabled aria-disabled="true"' : '';
  return `<div class="stepper"><button type="button" data-act="-1" data-id="${id}" aria-label="Уменьшить">−</button><span>${q}</span><button type="button" data-act="1" data-id="${id}"${plusDisabled} aria-label="Увеличить">+</button></div>`;
}
const control = id => cart[id] ? stepper(id) : `<button type="button" class="add" data-act="1" data-id="${id}" aria-label="Добавить"></button>`;
const weight = p => p.weight ? p.weight + ' г' : '';

function clearUndo() {
  clearTimeout(undoTimer);
  undoTimer = null;
  lastRemoved = null;
  const bar = $('undoBar');
  if (bar) bar.hidden = true;
}

function showUndo(id, qty) {
  const p = byId(id);
  if (!p) return;
  lastRemoved = { id, qty };
  let bar = $('undoBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'undoBar';
    bar.className = 'undo-bar';
    $('cartSheet').prepend(bar);
  }
  bar.innerHTML = `<span>Удалили «${p.name}» (${qty} шт)</span><button type="button" id="undoBtn">Вернуть</button>`;
  bar.hidden = false;
  $('undoBtn').onclick = () => {
    if (!lastRemoved) return;
    cart[lastRemoved.id] = Math.min(MAX_QTY, (cart[lastRemoved.id] || 0) + lastRemoved.qty);
    save('sl_cart', cart);
    clearUndo();
    haptic('light');
    refresh();
  };
  clearTimeout(undoTimer);
  undoTimer = setTimeout(clearUndo, 4500);
}

function renderCategories() {
  $('categories').innerHTML = CATEGORIES
    .map(c => `<button type="button" class="chip ${c === category ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('');
}

function renderSideMenu() {
  const icon = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5"/></svg>';
  $('sideGrid').innerHTML = CATEGORIES.map(c => `<button type="button" class="side-menu__cat" data-cat="${c}" data-side="1"><span class="side-menu__icon">${icon}</span>${c}</button>`).join('');
}

function matchesFilter(p) {
  if (activeFilter === 'hit') return !!p.hit;
  if (activeFilter === 'grill') return /гриль|запеч|лава/i.test(p.text || '');
  if (activeFilter === 'big') return (p.weight >= 1100) || p.id === 'feierverk';
  if (activeFilter === 'budget') return p.price <= 2200;
  return true;
}

function renderGrid() {
  const q = $('search').value.trim().toLowerCase().replace(/ё/g, 'е');
  const list = SETS.filter(p => {
    const matchCatOrSearch = q
      ? (p.name + ' ' + p.text).toLowerCase().replace(/ё/g, 'е').includes(q)
      : p.cat === category;
    return matchCatOrSearch && matchesFilter(p);
  });

  $('grid').replaceChildren(...list.map(p => {
    const card = document.createElement('article');
    const isSetCard = SET_CATS.has(p.cat);
    card.className = isSetCard ? 'product product--set' : 'product';
    card.dataset.open = p.id;
    const heart = isFav(p.id)
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
    const descHtml = p.text ? `<p class="product__desc">${p.text}</p>` : '';
    const metaText = weight(p) || 'Фирменный сет';
    card.innerHTML = `${p.hit ? '<span class="hit">Хит</span>' : ''}<span class="fav" data-fav-toggle="${p.id}" aria-hidden="true">${heart}</span><div class="product__body"><h2 class="product__title">${p.name}</h2>${descHtml}<p class="product__meta">${metaText}</p><div class="product__foot"><b class="product__price">${money(p.price)}</b><div data-control="${p.id}">${control(p.id)}</div></div></div>`;
    card.prepend(photo(p));
    return card;
  }));
  $('empty').hidden = list.length > 0;
}

function renderDetail() {
  const p = byId(detailId);
  if (!p) return;
  const box = document.createElement('div');
  box.className = 'detail';
  box.innerHTML = `
    <h2 class="sheet__title">${p.name}</h2>
    <b>${money(p.price)} · ${weight(p) || 'Сет'}</b>
    <p>${p.text || ''}</p>
    <div class="detail__actions">
      <div data-control="${p.id}">${control(p.id)}</div>
      <button type="button" class="share-btn" id="shareProductBtn">Поделиться</button>
    </div>
  `;
  box.prepend(photo(p));
  $('productContent').replaceChildren(box);
  $('shareProductBtn').onclick = () => {
    const shareText = `${p.name} (${money(p.price)}) в Суши Love!`;
    if (navigator.share) {
      navigator.share({ title: p.name, text: shareText }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).then(() => {
        $('shareProductBtn').textContent = 'Скопировано ✓';
        setTimeout(() => { if ($('shareProductBtn')) $('shareProductBtn').textContent = 'Поделиться'; }, 2000);
      });
    }
  };
}

function renderFav() {
  const list = SETS.filter(p => isFav(p.id));
  $('favItems').innerHTML = list.length
    ? list.map(p => `<div class="item"><div><b>${p.name}</b><small>${money(p.price)}</small></div><button type="button" class="fav-remove" data-fav-toggle="${p.id}" aria-label="Убрать">✕</button></div>`).join('')
    : '<p class="empty">Пока ничего не добавлено</p>';
}

function toggleFav(id) {
  const i = favs.indexOf(id);
  if (i >= 0) favs.splice(i, 1); else favs.push(id);
  save('sl_fav', favs);
  haptic('light');
  renderGrid();
  if (opened === 'favSheet') renderFav();
  updateButtons();
}

function applyPromoCode(rawCode) {
  const code = (rawCode || '').trim().toUpperCase();
  const statusEl = $('promoStatus');
  if (!code) {
    activePromo = null;
    if (statusEl) { statusEl.textContent = ''; }
    renderCart();
    updateButtons();
    return;
  }
  const found = PROMOS[code];
  if (!found) {
    activePromo = null;
    if (statusEl) {
      statusEl.style.color = 'var(--red)';
      statusEl.textContent = 'Промокод не найден';
    }
    renderCart();
    updateButtons();
    return;
  }
  if (found.minSum && rawSum() < found.minSum) {
    activePromo = null;
    if (statusEl) {
      statusEl.style.color = 'var(--orange)';
      statusEl.textContent = `Промокод действует от ${money(found.minSum)}`;
    }
    renderCart();
    updateButtons();
    return;
  }
  activePromo = found;
  if (statusEl) {
    statusEl.style.color = 'var(--green-dark)';
    statusEl.textContent = `✓ ${found.label}`;
  }
  haptic('success');
  renderCart();
  updateButtons();
}

function renderCart() {
  const s = sum();
  const z = getZone();
  const cartEntries = Object.entries(cart).filter(([id, q]) => byId(id) && q > 0);
  $('cartItems').innerHTML = cartEntries.length
    ? cartEntries.map(([id, q]) => {
        const p = byId(id);
        return `<div class="item"><div><b>${p.name}</b><small>${money(p.price)} × ${q} = ${money(p.price * q)}</small></div>${stepper(id)}</div>`;
      }).join('')
    : '<p class="empty" style="padding:20px">Корзина пока пуста</p>';

  $('extras').innerHTML = EXTRAS.filter(e => !e.isUpsell).map(e => {
    const q = cart[e.id] || 0;
    const isSplit = e.id === 'extra-set';
    const cls = ['extra', q ? 'on' : '', isSplit ? 'extra--split' : ''].filter(Boolean).join(' ');
    const badge = isSplit ? '<i class="extra__split" aria-hidden="true">50/50</i>' : '';
    const btn = q
      ? `<div class="extra__stepper"><button type="button" data-act="-1" data-id="${e.id}" aria-label="Уменьшить">−</button><span>${q}</span><button type="button" data-act="1" data-id="${e.id}" aria-label="Увеличить">+</button></div>`
      : `<button type="button" class="extra__add" data-act="1" data-id="${e.id}">+${money(e.price)}</button>`;
    return `<div class="${cls}">${badge}<span class="extra__title">${e.name}</span>${btn}</div>`;
  }).join('');

  if (receiveMode === 'Самовывоз') {
    $('deliveryText').textContent = 'Самовывоз из магазина · бесплатно 🎉';
    $('deliveryProgress').style.width = '100%';
  } else {
    $('deliveryText').textContent = s >= z.freeFrom
      ? `${z.name}: доставка бесплатно 🎉`
      : `${z.name}: до бесплатной доставки ${money(z.freeFrom - s)}`;
    $('deliveryProgress').style.width = Math.min(100, (s / z.freeFrom) * 100) + '%';
  }

  $('persons').textContent = persons;

  const disc = getDiscount();
  const f = fee();
  let sumLabel = 'Итого';
  if (disc > 0) sumLabel += ` (скидка −${money(disc)})`;
  if (receiveMode === 'Самовывоз') sumLabel += ' · Самовывоз';
  else if (f > 0) sumLabel += ` + доставка ${money(f)}`;

  $('summary').innerHTML = `<span>${sumLabel}</span><span>${money(s + f)}</span>`;
  $('submitBtn').disabled = !s;

  const upBox = $('upsellBox');
  if (upBox) {
    const need = z.freeFrom - s;
    const hasUpsell = !!cart['upsell-roll'];
    if (receiveMode === 'Доставка' && s > 0 && need > 0 && need <= 450 && !hasUpsell) {
      upBox.innerHTML = `<div class="upsell"><div class="upsell__info"><span class="upsell__tag">Выгодно</span><b class="upsell__title">Ролл «Калифорния гриль»</b><span class="upsell__sub">Добавьте за 249 ₽ — бесплатная доставка станет ближе!</span></div><button type="button" class="upsell__btn" data-act="1" data-id="upsell-roll">+ 249 ₽</button></div>`;
    } else {
      upBox.innerHTML = '';
    }
  }
}

function setNavBadge(navName, val) {
  const btn = document.querySelector(`.bottom-nav button[data-nav="${navName}"]`);
  if (!btn) return;
  let b = btn.querySelector('.nav-badge');
  if (!val) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('span'); b.className = 'nav-badge'; btn.appendChild(b); }
  if (b.textContent !== String(val)) {
    b.textContent = val;
    b.style.animation = 'none';
    b.offsetHeight;
    b.style.animation = '';
  }
}

function setActiveNav(navName) {
  document.querySelectorAll('.bottom-nav button').forEach(btn => {
    btn.classList.toggle('on', btn.dataset.nav === navName);
  });
}

function updateButtons() {
  const n = count(), s = sum();
  const z = getZone();
  $('cartCount').textContent = n;
  $('cartTotal').textContent = money(s);
  $('cartBar').hidden = !n || !!opened;
  setNavBadge('cart', n);
  setNavBadge('fav', favs.length);
  setNavBadge('orders', ordersHistory.length);

  if ($('topPerkFill')) {
    if (receiveMode === 'Самовывоз') {
      $('topPerkFill').style.width = '100%';
      $('topPerkText').textContent = 'Самовывоз · Лесной, Пушкина 8Б';
      $('topPerkLeft').textContent = '0 ₽';
    } else {
      const pct = Math.min(100, (s / z.freeFrom) * 100);
      $('topPerkFill').style.width = pct + '%';
      $('topPerkText').textContent = s >= z.freeFrom
        ? `${z.name} · бесплатная доставка 🎉`
        : `${z.name} · до бесплатной доставки`;
      $('topPerkLeft').textContent = s >= z.freeFrom ? '0 ₽' : 'ещё ' + money(z.freeFrom - s);
    }
  }
  if (inTg) tg.MainButton.hide();
}

function refresh() {
  document.querySelectorAll('[data-control]').forEach(el => { el.innerHTML = control(el.dataset.control); });
  renderZoneUI();
  renderCart();
  updateButtons();
  renderLiveTracker();
}

function change(id, delta) {
  const prev = cart[id] || 0;
  if (delta < 0 && prev === 1 && opened === 'cartSheet' && !EXTRAS.some(e => e.id === id)) {
    delete cart[id];
    save('sl_cart', cart);
    showUndo(id, 1);
    haptic('light');
    refresh();
    return;
  }
  const next = Math.min(MAX_QTY, Math.max(0, prev + delta));
  if (next === prev) return;
  if (next > 0) {
    cart[id] = next;
    if (lastRemoved && lastRemoved.id === id) clearUndo();
  } else {
    delete cart[id];
  }
  save('sl_cart', cart);
  haptic('light');
  refresh();
}

function closeSheets() {
  opened = null;
  document.querySelectorAll('.sheet').forEach(s => { s.classList.remove('open'); s.setAttribute('aria-hidden', 'true'); });
  $('sideMenu').classList.remove('open');
  document.body.classList.remove('menu-opened');
  $('overlay').hidden = true;
  document.body.style.overflow = '';
  setActiveNav('catalog');
  updateButtons();
}

function openSheet(id) {
  closeSheets();
  opened = id;
  $(id).classList.add('open');
  $(id).setAttribute('aria-hidden', 'false');
  $(id).scrollTop = 0;
  $('overlay').hidden = false;
  document.body.style.overflow = 'hidden';
  if (id === 'cartSheet') setActiveNav('cart');
  else if (id === 'ordersSheet') setActiveNav('orders');
  else if (id === 'favSheet') setActiveNav('fav');
  else if (id === 'profileSheet') setActiveNav('profile');
  haptic('light');
  updateButtons();
}

function openSideMenu(open) {
  if (open) {
    closeSheets();
    $('sideMenu').classList.add('open');
    $('sideMenu').setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-opened');
    $('overlay').hidden = false;
  } else {
    $('sideMenu').classList.remove('open');
    $('sideMenu').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-opened');
    $('overlay').hidden = true;
  }
}

function renderOrders() {
  const box = $('ordersList');
  if (!box) return;
  if (!ordersHistory.length) {
    box.innerHTML = '<p class="empty">У вас пока нет оформленных заказов.<br>Самый свежий заказ закрепится здесь.</p>';
    return;
  }
  box.innerHTML = ordersHistory.map((ord, idx) => {
    const isPinned = idx === 0;
    const rating = ord.rating || 0;
    const starsHtml = [1, 2, 3, 4, 5].map(st =>
      `<button type="button" class="star-btn ${st <= rating ? 'on' : ''}" data-rate-order="${idx}" data-rate-val="${st}" aria-label="Оценка ${st}">★</button>`
    ).join('');

    return `
      <div class="order-card ${isPinned ? 'order-card--pinned' : ''}">
        <div class="order-card__top">
          ${isPinned ? '<span class="order-card__pin">📌 Последний заказ</span>' : `<span class="order-card__date">${ord.orderNum || 'Заказ'}</span>`}
          <span class="order-card__price">${money(ord.total)}</span>
        </div>
        <div class="order-card__meta">${ord.date} · ${ord.receiveMode || 'Доставка'}${ord.zoneName ? ' (' + ord.zoneName + ')' : ''}</div>
        <div class="order-card__list">${ord.summary}</div>
        <div class="order-card__foot">
          <button type="button" class="order-card__btn" data-repeat-idx="${idx}">Повторить заказ</button>
        </div>
        <div class="rate-row">
          <span>${rating ? 'Ваша оценка:' : 'Оцените заказ:'}</span>
          <div class="stars">${starsHtml}</div>
        </div>
      </div>
    `;
  }).join('');
}

function openInfo(type) {
  const box = $('infoContent');
  if (!box) return;
  if (type === 'delivery') {
    const rowsHtml = Object.values(ZONES).map(z => `
      <div class="zone-row">
        <div>
          <b>${z.name}</b>
          <small>Бесплатно от ${money(z.freeFrom)} · ~${z.time}</small>
        </div>
        <span class="zone-row__fee">доставка ${money(z.fee)}</span>
      </div>
    `).join('');

    box.innerHTML = `
      <h2 class="sheet__title">Условия доставки</h2>
      <div class="info-card">
        <b>Тарифы по населённым пунктам</b>
        <p>Если сумма заказа меньше порога бесплатной доставки, стоимость курьера рассчитывается по вашему району:</p>
        <div class="zone-table">${rowsHtml}</div>
      </div>
      <div class="info-card">
        <b>Самовывоз — всегда 0 ₽</b>
        <p>Забрать заказ самостоятельно можно по адресу: п. Лесной, ул. Пушкина, 8Б без минимальной суммы.</p>
      </div>
      <div class="info-card">
        <b>Время работы и оплата</b>
        <p>Ежедневно с 10:00 до 23:00. Оплата картой курьеру, наличными или переводом при получении.</p>
      </div>
    `;
  } else if (type === 'shops') {
    box.innerHTML = `
      <h2 class="sheet__title">Наш магазин</h2>
      <div class="info-card">
        <b>Суши Love — Лесной</b>
        <p>Адрес: Московская обл., п. Лесной, ул. Пушкина, 8Б<br>Координаты: ${SHOP_LAT}, ${SHOP_LON}<br>Режим работы: ежедневно 10:00–23:00<br>Телефон: +7 (980) 475-77-88</p>
        <div class="nav-apps">${getNavHtml()}</div>
      </div>
    `;
  } else if (type === 'promo') {
    box.innerHTML = `
      <h2 class="sheet__title">Акции и бонусы</h2>
      <div class="info-card">
        <b>Сет «Новогодний» в подарок</b>
        <p>При заказе сета «Фейерверк» второй сет «Новогодний» идёт в подарок автоматически.</p>
      </div>
      <div class="info-card">
        <b>Промокод LOVE10 — скидка 10%</b>
        <p>Укажите промокод LOVE10 в корзине перед оформлением заказа.</p>
      </div>
    `;
  } else if (type === 'franchise') {
    box.innerHTML = `
      <h2 class="sheet__title">Франшиза Суши Love</h2>
      <div class="info-card">
        <b>Откройте свой магазин японской кухни</b>
        <p>По вопросам партнёрства и франшизы звоните по телефону +7 (980) 475-77-88 или оставьте заявку в Telegram-боте.</p>
      </div>
    `;
  }
  openSheet('infoSheet');
}

function formatPhone(value) {
  let d = value.replace(/\D/g, '');
  if (value.startsWith('+7') || (d.length === 11 && /^[78]/.test(d))) d = d.slice(1);
  else if (d === '7' || d === '8') d = '';
  d = d.slice(0, 10);
  if (!d) return '';
  let out = '+7 (' + d.slice(0, 3);
  if (d.length > 3) out += ') ' + d.slice(3, 6);
  if (d.length > 6) out += '-' + d.slice(6, 8);
  if (d.length > 8) out += '-' + d.slice(8);
  return out;
}

function syncReceiveModeUI() {
  const isPickup = receiveMode === 'Самовывоз';
  $('deliveryFields').hidden = isPickup;
  $('pickupBox').hidden = !isPickup;
  $('receiveHeading').textContent = isPickup ? 'Контактные данные' : 'Доставка';
  $('streetInput').required = !isPickup;
  renderCart();
  updateButtons();
}

function buildDetailedAddress(f) {
  if (receiveMode === 'Самовывоз') {
    return `Самовывоз: Лесной, ул. Пушкина, 8Б (${SHOP_LAT}, ${SHOP_LON})`;
  }
  const z = getZone();
  const parts = [`[${z.name}]`, f.street.value.trim()];
  if (f.privateHouse && f.privateHouse.checked) {
    parts.push('частный дом');
  } else {
    if (f.entrance.value.trim()) parts.push('подъезд ' + f.entrance.value.trim());
    if (f.floor.value.trim()) parts.push('этаж ' + f.floor.value.trim());
    if (f.flat.value.trim()) parts.push('кв. ' + f.flat.value.trim());
    if (f.intercom.value.trim()) parts.push('домофон ' + f.intercom.value.trim());
  }
  return parts.join(', ');
}

function submitOrder(event) {
  event.preventDefault();
  const f = $('orderForm').elements;
  const phone = f.phone.value;
  const street = f.street.value.trim();
  const error = text => { $('formError').textContent = text; };

  if (!sum()) return error('Добавьте хотя бы один сет');
  if (phone.replace(/\D/g, '').length !== 11) return error('Введите телефон полностью');
  if (receiveMode === 'Доставка' && street.length < 4) return error('Укажите улицу и номер дома');
  error('');

  const z = getZone();
  const user = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || {};
  const timeModeVal = f.timeMode ? f.timeMode.value : 'Быстрее';
  const timeInputVal = f.deliveryTime ? f.deliveryTime.value : '19:00';
  const fullAddress = buildDetailedAddress(f);
  const now = new Date();
  const dateStr = now.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
    ' в ' + now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const orderNum = 'SL-' + String(Math.floor(1000 + Math.random() * 9000));

  const itemsList = Object.entries(cart).map(([id, qty]) => ({
    name: byId(id).name,
    qty,
    price: byId(id).price
  }));

  const order = {
    source: 'Приложение СУШИ LOVE',
    app_tag: 'MINI_APP_SUSHI_LOVE',
    order_number: orderNum,
    receive_mode: receiveMode,
    delivery_zone: receiveMode === 'Доставка' ? z.name : 'Самовывоз',
    items: itemsList,
    persons,
    discount: getDiscount(),
    promo_code: activePromo ? activePromo.code : '',
    delivery_fee: fee(),
    total: sum() + fee(),
    name: f.name.value.trim().slice(0, 60),
    username: user.username ? '@' + user.username : '',
    phone,
    address: fullAddress.slice(0, 240),
    delivery_time: timeModeVal === 'Ко времени' ? ('К ' + timeInputVal) : 'Как можно быстрее',
    payment: f.payment.value,
    comment: f.comment.value.trim()
  };

  const historyEntry = {
    orderNum,
    date: dateStr,
    createdAt: Date.now(),
    receiveMode,
    zoneName: receiveMode === 'Доставка' ? z.name : '',
    items: { ...cart },
    persons,
    total: order.total,
    summary: itemsList.map(i => `${i.name} ×${i.qty}`).join(', '),
    rating: 0
  };
  ordersHistory.unshift(historyEntry);
  if (ordersHistory.length > 25) ordersHistory = ordersHistory.slice(0, 25);
  save('sl_orders', ordersHistory);

  const data = JSON.stringify(order);
  if (new TextEncoder().encode(data).length > 4096) {
    return error('Слишком длинный заказ, сократите комментарий');
  }

  haptic('success');
  if (inTg) {
    try { tg.sendData(data); } catch (e) {}
  }
  console.log(data);

  Object.keys(cart).forEach(id => delete cart[id]);
  save('sl_cart', cart);
  activePromo = null;
  if ($('promoInput')) $('promoInput').value = '';
  if ($('promoStatus')) $('promoStatus').textContent = '';

  closeSheets();
  refresh();
  $('successModal').hidden = false;
}

// Свайп вниз для закрытия шторок
let touchStartY = 0;
document.querySelectorAll('.sheet').forEach(sheet => {
  sheet.addEventListener('touchstart', e => {
    if (sheet.scrollTop <= 0) touchStartY = e.touches[0].clientY;
    else touchStartY = 0;
  }, { passive: true });
  sheet.addEventListener('touchend', e => {
    if (!touchStartY) return;
    const diff = e.changedTouches[0].clientY - touchStartY;
    if (diff > 95 && sheet.scrollTop <= 0) closeSheets();
    touchStartY = 0;
  }, { passive: true });
});

document.addEventListener('click', e => {
  const navLink = e.target.closest('[data-deep]');
  if (navLink) {
    e.preventDefault();
    return openNativeNavigator(navLink.dataset.deep, navLink.dataset.fallback);
  }

  const storyBtn = e.target.closest('[data-story]');
  if (storyBtn) return openStory(storyBtn.dataset.story);

  const zoneSel = e.target.closest('[data-select-zone]');
  if (zoneSel) {
    currentZoneId = zoneSel.dataset.selectZone;
    save('sl_zone', currentZoneId);
    haptic('light');
    refresh();
    return closeSheets();
  }

  const filterBtn = e.target.closest('[data-filter]');
  if (filterBtn) {
    activeFilter = filterBtn.dataset.filter;
    document.querySelectorAll('.filter-pill').forEach(b => b.classList.toggle('active', b === filterBtn));
    haptic('light');
    return renderGrid();
  }

  const rateBtn = e.target.closest('[data-rate-order]');
  if (rateBtn) {
    const idx = Number(rateBtn.dataset.rateOrder);
    const val = Number(rateBtn.dataset.rateVal);
    if (ordersHistory[idx]) {
      ordersHistory[idx].rating = val;
      save('sl_orders', ordersHistory);
      haptic('success');
      renderOrders();
    }
    return;
  }

  const tog = e.target.closest('[data-fav-toggle]');
  if (tog) { e.stopPropagation(); return toggleFav(tog.dataset.favToggle); }

  const act = e.target.closest('[data-act]');
  if (act) return change(act.dataset.id, Number(act.dataset.act));

  const rep = e.target.closest('[data-repeat-idx]');
  if (rep) {
    const ord = ordersHistory[Number(rep.dataset.repeatIdx)];
    if (!ord) return;
    Object.keys(cart).forEach(k => delete cart[k]);
    Object.entries(ord.items).forEach(([id, q]) => { if (byId(id)) cart[id] = q; });
    persons = ord.persons || 1;
    if (ord.receiveMode) {
      receiveMode = ord.receiveMode;
      const radio = document.querySelector(`input[name="receiveMode"][value="${receiveMode}"]`);
      if (radio) radio.checked = true;
      syncReceiveModeUI();
    }
    save('sl_cart', cart);
    haptic('success');
    refresh();
    return openSheet('cartSheet');
  }

  const side = e.target.closest('[data-side]');
  if (side) { category = side.dataset.cat; $('search').value = ''; openSideMenu(false); renderCategories(); return renderGrid(); }

  const chip = e.target.closest('.chip');
  if (chip) { category = chip.dataset.cat; $('search').value = ''; haptic('light'); renderCategories(); return renderGrid(); }

  const nav = e.target.closest('[data-nav]');
  if (nav) {
    const to = nav.dataset.nav;
    if (to === 'cart') return openSheet('cartSheet');
    if (to === 'orders') { renderOrders(); return openSheet('ordersSheet'); }
    if (to === 'fav') { renderFav(); return openSheet('favSheet'); }
    if (to === 'profile') return openProfile();
    if (to === 'catalog') { closeSheets(); return window.scrollTo({ top: 0, behavior: 'smooth' }); }
    if (['delivery', 'shops', 'promo', 'franchise'].includes(to)) return openInfo(to);
    return;
  }

  if (e.target.closest('[data-close]') || e.target.id === 'overlay') { haptic('light'); return closeSheets(); }

  const card = e.target.closest('[data-open]');
  if (card && !e.target.closest('[data-control]')) { detailId = card.dataset.open; renderDetail(); openSheet('productSheet'); }
});

$('zoneHeaderBtn').addEventListener('click', () => { renderZoneUI(); openSheet('zoneSheet'); });
$('cartZoneBtn').addEventListener('click', () => { renderZoneUI(); openSheet('zoneSheet'); });
$('applyPromoBtn').addEventListener('click', () => applyPromoCode($('promoInput').value));
$('storyClose').addEventListener('click', () => { $('storyModal').hidden = true; });
$('storyModal').addEventListener('click', e => { if (e.target.id === 'storyModal') $('storyModal').hidden = true; });

$('menuBtn').addEventListener('click', () => { haptic('light'); openSideMenu(true); });
$('sideClose').addEventListener('click', () => openSideMenu(false));
$('search').addEventListener('input', renderGrid);
$('cartBar').addEventListener('click', () => openSheet('cartSheet'));
$('successClose').addEventListener('click', () => {
  $('successModal').hidden = true;
  renderOrders();
  openSheet('ordersSheet');
});
$('personsMinus').addEventListener('click', () => { persons = Math.max(1, persons - 1); haptic('light'); renderCart(); });
$('personsPlus').addEventListener('click', () => { persons = Math.min(20, persons + 1); haptic('light'); renderCart(); });
$('phone').addEventListener('input', e => { e.target.value = formatPhone(e.target.value); });
$('orderForm').addEventListener('submit', submitOrder);

document.querySelectorAll('[data-nav-links]').forEach(el => { el.innerHTML = getNavHtml(); });

const fields = $('orderForm').elements;
const saved = load('sl_user', {});
const tgUser = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || {};
fields.name.value = saved.name || [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ');
fields.phone.value = saved.phone || '';
fields.street.value = saved.street || saved.address || '';
fields.entrance.value = saved.entrance || '';
fields.floor.value = saved.floor || '';
fields.flat.value = saved.flat || '';
fields.intercom.value = saved.intercom || '';

$('orderForm').addEventListener('input', () => save('sl_user', {
  name: fields.name.value,
  phone: fields.phone.value,
  street: fields.street.value,
  entrance: fields.entrance.value,
  floor: fields.floor.value,
  flat: fields.flat.value,
  intercom: fields.intercom.value
}));

$('privateHouse').addEventListener('change', e => {
  const isPriv = e.target.checked;
  ['entrance', 'floor', 'flat', 'intercom'].forEach(k => {
    fields[k].disabled = isPriv;
    if (isPriv) fields[k].value = '';
  });
});

document.querySelectorAll('input[name="receiveMode"]').forEach(r => {
  r.addEventListener('change', () => {
    receiveMode = r.value;
    haptic('light');
    syncReceiveModeUI();
  });
});

document.querySelectorAll('input[name="timeMode"]').forEach(r => {
  r.addEventListener('change', () => {
    const dt = $('deliveryTime');
    if (dt) dt.hidden = r.value !== 'Ко времени';
  });
});

function openProfile() {
  const s = load('sl_user', {});
  const f = $('profileForm').elements;
  const firstName = s.name || tgUser.first_name || '';
  $('profileGreeting').textContent = firstName ? `Привет, ${firstName}!` : 'Профиль';
  f.name.value = s.name || [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ');
  f.phone.value = s.phone || '';
  f.street.value = s.street || s.address || '';
  f.entrance.value = s.entrance || '';
  f.floor.value = s.floor || '';
  f.flat.value = s.flat || '';
  f.intercom.value = s.intercom || '';
  $('profileMsg').textContent = '';
  openSheet('profileSheet');
}

$('profileForm').elements.phone.addEventListener('input', e => {
  e.target.value = formatPhone(e.target.value);
});

$('profileForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = $('profileForm').elements;
  const userData = {
    name: f.name.value.trim(),
    phone: f.phone.value,
    street: f.street.value.trim(),
    entrance: f.entrance.value.trim(),
    floor: f.floor.value.trim(),
    flat: f.flat.value.trim(),
    intercom: f.intercom.value.trim()
  };
  save('sl_user', userData);
  fields.name.value = userData.name;
  fields.phone.value = userData.phone;
  fields.street.value = userData.street;
  fields.entrance.value = userData.entrance;
  fields.floor.value = userData.floor;
  fields.flat.value = userData.flat;
  fields.intercom.value = userData.intercom;
  haptic('success');
  $('profileMsg').style.color = 'var(--green-dark)';
  $('profileMsg').textContent = 'Данные сохранены ✓';
});

if (tg) {
  tg.ready();
  tg.expand();
  try {
    tg.setHeaderColor('#0E2318');
    tg.setBackgroundColor('#F6F7F9');
  } catch (e) {}
  if (inTg) tg.MainButton.onClick(() => {
    if (opened === 'cartSheet') $('orderForm').requestSubmit();
    else openSheet('cartSheet');
  });
}

updateKitchenStatus();
renderStories();
renderCategories();
renderSideMenu();
renderGrid();
syncReceiveModeUI();
refresh();
setInterval(() => {
  updateKitchenStatus();
  renderLiveTracker();
}, 30000);
