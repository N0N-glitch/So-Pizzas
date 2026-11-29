/* Só Pizzas · script.js · pizza interativa, horários, cardápio, carrinho/checkout WhatsApp e Stories */
(() => {
"use strict";

/* ===== CONFIGURAÇÕES ===== */
const WA_NUMBER = "556935364000";
const WA_TEXT = "Olá! Gostaria de fazer um pedido.";
const DIAS = ["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"];
/* [abre, fecha] ou null (fechado). Índice 0 = Domingo. */
const HORARIOS = [
  ["18:00","23:30"], null, ["18:00","23:30"], ["18:00","23:30"],
  ["18:00","23:30"], ["18:00","23:59"], ["18:00","23:59"]
];
const TAMANHOS = ["Pequena","Média","Família","Gigante"];
const MENU = [
  {id:"promo",nome:"Promoção",preco:[19,23,26,33],sabores:["Dois Queijos","Presunto","Toscana","Milho Verde","Frango"]},
  {id:"trad",nome:"Tradicionais",preco:[22,26,30,38],sabores:["Calabresa","Portuguesa","A Grega","Frango com Milho","Bacon","Ravena (Especial)","Três Queijos","Marguerita"]},
  {id:"esp",nome:"Especiais",preco:[25,29,34,44],sabores:["Frango com Catupiry","Baiana","Atum","Romanesa","Calabresa com Catupiry","Bacon com Catupiry","Palmito","Soliana","Strogonoff de Frango","Quatro Queijos"]},
  {id:"super",nome:"Super Especiais",preco:[31,37,44,56],sabores:["Filé ao Creme","Stroganoff de Filé","Atum Especial","Frango com Palmito","Carne de Sol","Mineira","Lombo com Abacaxi","Suprema","Light","Só Pizza","Lombo à Portuguesa","Mista","Barbecue"]},
  {id:"doce",nome:"Doces",preco:[25,29,34,49],sabores:["Chocolate","Chocobana","Prestígio","Banana","California","Romeu & Julieta"]},
  {id:"adic",nome:"Adicionais",preco:null,sabores:["Borda de Cheddar","Borda de Catupiry","Borda de Doce de Leite","Borda de Goiabada"]}
];

const $ = (id) => document.getElementById(id);
const brl = (v) => "R$ " + v.toFixed(2).replace(".", ",");
const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;
["waHero","fab"].forEach((id) => { $(id).href = waLink; });

/* ===== ALTURA DO HEADER FIXO ===== */
const header = $("header");
const setHdr = () => document.documentElement.style.setProperty("--hdr", `${header.offsetHeight}px`);
setHdr();
window.addEventListener("resize", setHdr);
window.addEventListener("orientationchange", setHdr);
if ("ResizeObserver" in window) new ResizeObserver(setHdr).observe(header);

/* Logo: rolagem suave até o topo */
$("logoTop").addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({top: 0, behavior: reduced ? "auto" : "smooth"});
});

/* ===== HORÁRIOS E STATUS ===== */
const agoraRO = () => {
  try { return new Date(new Date().toLocaleString("en-US", {timeZone:"America/Porto_Velho"})); }
  catch (e) { return new Date(); }
};
const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };

const renderHorarios = () => {
  const hoje = agoraRO().getDay(), ul = $("hours");
  ul.innerHTML = "";
  DIAS.forEach((dia, i) => {
    const li = document.createElement("li");
    if (i === hoje) li.className = "today";
    const a = document.createElement("span"), b = document.createElement("span");
    a.textContent = dia;
    b.textContent = HORARIOS[i] ? `${HORARIOS[i][0]} às ${HORARIOS[i][1]}` : "Fechado";
    li.append(a, b);
    ul.append(li);
  });
};
const atualizaStatus = () => {
  const d = agoraRO(), h = HORARIOS[d.getDay()], m = d.getHours() * 60 + d.getMinutes();
  const aberto = Boolean(h) && m >= toMin(h[0]) && m <= toMin(h[1]);
  $("status").className = "status " + (aberto ? "open" : "closed");
  $("statusTxt").textContent = aberto ? "Aberto" : "Fechado";
  $("statusAgora").hidden = !aberto;
};

/* ===== UNIDADES ===== */
/* Portal oficial de pedidos */
const PORTAL_URL = "https://sopizzasdelivery.com.br";
const UNIDADES = [
  {id:"ari", cid:"ari", nome:"Ariquemes", rotulo:"Só Pizzas · Ariquemes", cidade:"Ariquemes/RO", end:"R. Av. Tabapoa, 3003 - Setor 03 - Ariquemes/RO", curto:"Av. Tabapoa, 3003 · Setor 03", tel:"556935364000", telTxt:"(69) 3536-4000"},
  {id:"zs", cid:"pvh", nome:"Zona Sul (Porto Velho)", rotulo:"Zona Sul", cidade:"Porto Velho/RO", end:"R. Av. Jatuarana, 3981 - Nova Floresta - Porto Velho/RO", curto:"Av. Jatuarana, 3981 · Nova Floresta"},
  {id:"emb", cid:"pvh", nome:"Embratel (Porto Velho)", rotulo:"Embratel", cidade:"Porto Velho/RO", end:"R. Av. Jorge Teixeira, 2722 - Embratel - Porto Velho/RO", curto:"Av. Jorge Teixeira, 2722 · Embratel"},
  {id:"mao", cid:"mao", nome:"Manaus", rotulo:"Só Pizzas · Manaus", cidade:"Manaus/AM", end:"R. R. Francisco Filho, 837 - Parque 10 de Novembro - Manaus/AM", curto:"R. Francisco Filho, 837 · Parque 10 de Novembro"}
];

const mapsUrl = (u) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(u.end)}`;
const linkBtn = (cls, href, txt, ext) => {
  const a = document.createElement("a");
  a.className = cls;
  a.href = href;
  a.textContent = txt;
  if (ext) { a.target = "_blank"; a.rel = "noopener"; }
  return a;
};
const renderUnits = () => {
  const box = $("units");
  UNIDADES.forEach((u) => {
    const d = document.createElement("article");
    d.className = "glass unit rv";
    d.dataset.id = u.id;
    d.innerHTML = '<span class="tag"></span><h3></h3><address></address>';
    d.querySelector(".tag").textContent = `🛵 ${u.cidade}`;
    d.querySelector("h3").textContent = `Só Pizzas - ${u.nome}`;
    d.querySelector("address").textContent = u.end;
    if (u.tel) {
      const ph = document.createElement("p");
      ph.className = "uphone";
      ph.textContent = `📞 ${u.telTxt}`;
      d.append(ph);
    }
    const acts = document.createElement("div");
    acts.className = "acts";
    acts.append(linkBtn("btn order", PORTAL_URL, "🛵 Pedir Delivery", true));
    acts.append(linkBtn("btn sm ghost", mapsUrl(u), "📍 Ver no mapa", true));
    const pick = document.createElement("button");
    pick.type = "button";
    pick.className = "btn sm ghost pick";
    pick.textContent = "Escolher esta unidade";
    pick.addEventListener("click", () => {
      setUnit(u.id);
      toast(`Unidade: ${u.nome}`);
      $("cardapio").scrollIntoView({behavior: "smooth"});
    });
    acts.append(pick);
    if (u.tel) {
      acts.append(linkBtn("btn sm", `tel:+${u.tel}`, "📞 Ligar", false));
      acts.append(linkBtn("btn sm gold", `https://wa.me/${u.tel}?text=${encodeURIComponent(WA_TEXT)}`, "💬 WhatsApp", true));
    }
    d.append(acts);
    box.append(d);
  });
};
renderUnits();

/* Slides do Stories: listas geradas a partir dos mesmos dados das unidades */
const storyList = (id, cid) => {
  const el = $(id);
  UNIDADES.filter((u) => u.cid === cid).forEach((u) => {
    const d = document.createElement("div");
    d.className = "ucard";
    const b = document.createElement("b");
    b.textContent = u.rotulo;
    const sp = document.createElement("span");
    sp.textContent = u.curto;
    d.append(b, sp);
    el.append(d);
  });
};
storyList("storyAri", "ari");
storyList("storyPvh", "pvh");
storyList("storyMao", "mao");
$("storyOrder").href = PORTAL_URL;

/* ===== PIZZA INTERATIVA (rotação automática + arrastar) ===== */
const hero = $("hero"), zone = $("pizzaZone"), pizza = $("bgPizza"), hint = $("hint");
const AUTO = reduced ? 0 : 6;          /* graus por segundo */
const RETURN_TAU = 0.9;                /* segundos para voltar ao ritmo automático */
let ang = 0, vel = AUTO, dragging = false, la = 0, lt = 0, touchId = null;
let pizzaRaf = 0, pizzaLast = 0, heroVisible = true;

const pizzaTick = (t) => {
  const dt = Math.min((t - pizzaLast) / 1000, 0.1);
  pizzaLast = t;
  if (!dragging) {
    vel += (AUTO - vel) * (1 - Math.exp(-dt / RETURN_TAU));
    ang += vel * dt;
  }
  pizza.style.transform = `rotate(${ang}deg)`;
  pizzaRaf = heroVisible && !document.hidden ? requestAnimationFrame(pizzaTick) : 0;
};
const startPizza = () => {
  if (pizzaRaf) return;
  pizzaLast = performance.now();
  pizzaRaf = requestAnimationFrame(pizzaTick);
};

/* Ângulo do dedo em relação ao centro da pizza: o ponto tocado acompanha o dedo */
const fingerAngle = (x, y) => {
  const r = zone.getBoundingClientRect();
  const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
  return {a: Math.atan2(dy, dx) * 180 / Math.PI, d: Math.hypot(dx, dy)};
};
const dragStart = (x, y, t) => {
  dragging = true;
  la = fingerAngle(x, y).a;
  lt = t;
  vel = 0;
  zone.classList.add("grab");
  hint.classList.add("gone");
};
const dragMove = (x, y, t) => {
  if (!dragging) return;
  const f = fingerAngle(x, y);
  if (f.d < 20) return;                /* perto do centro o ângulo oscila */
  let dAng = f.a - la;
  if (dAng > 180) dAng -= 360;
  else if (dAng < -180) dAng += 360;
  const dt = Math.max((t - lt) / 1000, 0.008);
  ang += dAng;
  vel = Math.max(-900, Math.min(900, vel * 0.6 + (dAng / dt) * 0.4));
  la = f.a;
  lt = t;
};
const dragEnd = (t) => {
  if (!dragging) return;
  dragging = false;
  touchId = null;
  zone.classList.remove("grab");
  if (t - lt > 90) vel = 0;            /* parou antes de soltar: sem inércia */
};

/* TOQUE: preventDefault impede a rolagem da página durante o arrasto */
const findTouch = (list) => [...list].find((tc) => tc.identifier === touchId);
zone.addEventListener("touchstart", (e) => {
  e.preventDefault();
  if (dragging) return;
  const tc = e.changedTouches[0];
  touchId = tc.identifier;
  dragStart(tc.clientX, tc.clientY, e.timeStamp);
}, {passive: false});
zone.addEventListener("touchmove", (e) => {
  e.preventDefault();
  const tc = findTouch(e.changedTouches);
  if (tc) dragMove(tc.clientX, tc.clientY, e.timeStamp);
}, {passive: false});
const touchEnd = (e) => { if (findTouch(e.changedTouches)) dragEnd(e.timeStamp); };
zone.addEventListener("touchend", touchEnd);
zone.addEventListener("touchcancel", touchEnd);

/* MOUSE: arrastar com o botão esquerdo (toque é tratado acima) */
const isMouse = (e) => e.pointerType === "mouse";
zone.addEventListener("pointerdown", (e) => {
  if (!isMouse(e) || e.button !== 0) return;
  dragStart(e.clientX, e.clientY, e.timeStamp);
  try { zone.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }
});
zone.addEventListener("pointermove", (e) => { if (isMouse(e)) dragMove(e.clientX, e.clientY, e.timeStamp); });
const mouseEnd = (e) => { if (isMouse(e)) dragEnd(e.timeStamp); };
zone.addEventListener("pointerup", mouseEnd);
zone.addEventListener("pointercancel", mouseEnd);
zone.addEventListener("lostpointercapture", mouseEnd);

if ("IntersectionObserver" in window) {
  new IntersectionObserver((entries) => {
    heroVisible = entries[0].isIntersecting;
    if (heroVisible) startPizza();
  }).observe(hero);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) startPizza(); });

/* ===== CARDÁPIO ===== */
const tabsEl = $("tabs"), menuEl = $("menu");
let catAtual = MENU[0].id;

const renderMenu = () => {
  const c = MENU.find((x) => x.id === catAtual);
  menuEl.innerHTML = "";
  if (c.preco) {
    const sz = document.createElement("div");
    sz.className = "glass sizes";
    c.preco.forEach((p, i) => {
      const d = document.createElement("div");
      d.className = "sz";
      d.innerHTML = `<small>${TAMANHOS[i]}</small><b>${brl(p)}</b>`;
      sz.append(d);
    });
    menuEl.append(sz);
  }
  const g = document.createElement("div");
  g.className = "flavors";
  c.sabores.forEach((s, i) => {
    const d = document.createElement(c.preco ? "button" : "div");
    d.className = "glass fl";
    if (c.preco) {
      d.type = "button";
      d.addEventListener("click", () => openItem(c, s));
    }
    d.style.animationDelay = `${i * 40}ms`;
    d.innerHTML = `<svg aria-hidden="true"><use href="#${c.preco ? "slice" : "pizza"}"/></svg><span></span>`;
    const span = d.querySelector("span");
    span.textContent = s;
    if (c.preco) {
      const from = document.createElement("small");
      from.textContent = `a partir de ${brl(c.preco[0])}`;
      span.append(from);
      d.append(el("i", "go", "+"));
    }
    if (!c.preco) {
      const sm = document.createElement("small");
      sm.textContent = "Consulte o valor";
      span.append(sm);
    }
    g.append(d);
  });
  menuEl.append(g);
  const n = document.createElement("p");
  n.className = "note";
  n.textContent = c.preco
    ? "Preço por tamanho, válido para todos os sabores da categoria."
    : "Escolha a borda ao adicionar uma pizza ao carrinho.";
  menuEl.append(n);
};

MENU.forEach((c) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "tab";
  b.id = `tab-${c.id}`;
  b.setAttribute("role", "tab");
  b.setAttribute("aria-selected", String(c.id === catAtual));
  b.textContent = c.nome;
  b.addEventListener("click", () => {
    catAtual = c.id;
    tabsEl.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-selected", String(t === b)));
    tabsEl.scrollTo({left: b.offsetLeft - (tabsEl.clientWidth - b.offsetWidth) / 2, behavior: "smooth"});
    renderMenu();
  });
  tabsEl.append(b);
});

/* ===== CARRINHO E PEDIDO ===== */
/* ATENÇÃO: preencha "preco" de cada borda (ex.: preco: 6) quando souber o valor.
   Enquanto for null, a borda vai no pedido como "valor a confirmar". */
const BORDAS = [
  {id:"ched", nome:"Cheddar", preco:null},
  {id:"cat", nome:"Catupiry", preco:null},
  {id:"dl", nome:"Doce de Leite", preco:null},
  {id:"goi", nome:"Goiabada", preco:null}
];
const PAGAMENTOS = ["Pix", "Dinheiro", "Cartão de crédito", "Cartão de débito"];
const store = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
};
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
};
const val = (id) => $(id).value.trim();

let unidadeId = store.get("sp_unidade");
if (!UNIDADES.some((u) => u.id === unidadeId)) unidadeId = null;
const okItem = (i) => Boolean(i) && typeof i.k === "string" && typeof i.nome === "string" && typeof i.cat === "string"
  && typeof i.tam === "string" && Number.isFinite(i.preco) && Number.isInteger(i.qtd) && i.qtd > 0;
const salvo = store.get("sp_carrinho");
let carrinho = Array.isArray(salvo) ? salvo.filter(okItem) : [];

const unidade = () => UNIDADES.find((u) => u.id === unidadeId) || null;
const totalItens = () => carrinho.reduce((n, i) => n + i.qtd, 0);
const subtotal = () => carrinho.reduce((n, i) => n + i.preco * i.qtd, 0);
const temPendente = () => carrinho.some((i) => i.pend);

/* --- camadas (modal e gaveta) --- */
const scrim = $("scrim");
const layers = {item: $("itemModal")};
let layerAtual = null, focoAntes = null, toastT = 0;
const abrir = (nome) => {
  if (layerAtual) return;
  layerAtual = nome;
  focoAntes = document.activeElement;
  const l = layers[nome];
  l.classList.add("open");
  l.setAttribute("aria-hidden", "false");
  scrim.classList.add("open");
  document.body.classList.add("modal-open");
  l.querySelector("[data-focus]").focus({preventScroll: true});
};
const fechar = () => {
  if (!layerAtual) return;
  const l = layers[layerAtual];
  l.classList.remove("open");
  l.setAttribute("aria-hidden", "true");
  scrim.classList.remove("open");
  document.body.classList.remove("modal-open");
  layerAtual = null;
  if (focoAntes && focoAntes.focus) focoAntes.focus({preventScroll: true});
};
const toast = (msg) => {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("show"), 2200);
};
const stepper = (v, fn, min) => {
  const w = el("div", "qty");
  const m = el("button", "", "−");
  m.type = "button";
  m.setAttribute("aria-label", "Diminuir");
  const p = el("button", "", "+");
  p.type = "button";
  p.setAttribute("aria-label", "Aumentar");
  m.addEventListener("click", () => fn(Math.max(min, v - 1)));
  p.addEventListener("click", () => fn(Math.min(30, v + 1)));
  w.append(m, el("span", "qn", String(v)), p);
  return w;
};

/* --- unidade ativa --- */
const chipLabel = (u) => u.nome.replace("Porto Velho", "PVH");
const renderChips = (box) => {
  box.innerHTML = "";
  UNIDADES.forEach((u) => {
    const b = el("button", "chip", chipLabel(u));
    b.type = "button";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(u.id === unidadeId));
    b.addEventListener("click", () => setUnit(u.id));
    box.append(b);
  });
};
const updateUnitUI = () => {
  renderChips($("unitChips"));
  renderChips($("cartChips"));
  const u = unidade();
  $("unitNote").textContent = u
    ? `Pedidos para: ${u.end}${u.tel ? ` · Tel ${u.telTxt}` : ""}`
    : "Escolha a unidade que vai atender o seu pedido.";
  document.querySelectorAll(".unit").forEach((card) => {
    const on = card.dataset.id === unidadeId;
    card.classList.toggle("active", on);
    const b = card.querySelector(".pick");
    if (b) b.textContent = on ? "✓ Unidade ativa" : "Escolher esta unidade";
  });
};
const setUnit = (id) => {
  unidadeId = id;
  store.set("sp_unidade", id);
  updateUnitUI();
};

/* --- escolha da pizza (modal) --- */
let sel = null;
const itemPrice = () => {
  const b = sel.borda >= 0 ? BORDAS[sel.borda] : null;
  return sel.cat.preco[sel.tam] + (b && b.preco ? b.preco : 0);
};
const optBtn = (label, sub, on, fn) => {
  const b = el("button", "opt");
  b.type = "button";
  b.setAttribute("role", "radio");
  b.setAttribute("aria-checked", String(on));
  b.append(el("span", "o-l", label));
  if (sub) b.append(el("small", "o-s", sub));
  b.addEventListener("click", fn);
  return b;
};
const renderItem = () => {
  const box = $("itemBody");
  box.innerHTML = "";
  box.append(el("h3", "m-t", `Pizza ${sel.sabor}`), el("p", "m-s", sel.cat.nome));
  box.append(el("h4", "m-h", "Tamanho"));
  const g1 = el("div", "opts");
  g1.setAttribute("role", "radiogroup");
  TAMANHOS.forEach((t, i) => {
    g1.append(optBtn(t, brl(sel.cat.preco[i]), i === sel.tam, () => { sel.tam = i; renderItem(); }));
  });
  box.append(g1, el("h4", "m-h", "Borda (opcional)"));
  const g2 = el("div", "opts");
  g2.setAttribute("role", "radiogroup");
  g2.append(optBtn("Sem borda", "", sel.borda === -1, () => { sel.borda = -1; renderItem(); }));
  BORDAS.forEach((b, i) => {
    g2.append(optBtn(b.nome, b.preco ? `+ ${brl(b.preco)}` : "valor a confirmar", sel.borda === i, () => { sel.borda = i; renderItem(); }));
  });
  box.append(g2);
  const q = el("div", "qty-row");
  q.append(el("span", "", "Quantidade"), stepper(sel.qtd, (v) => { sel.qtd = v; renderItem(); }, 1));
  box.append(q);
  $("itemAdd").textContent = `Adicionar ao Carrinho · ${brl(itemPrice() * sel.qtd)}`;
};
const openItem = (cat, sabor) => {
  sel = {cat, sabor, tam: 0, borda: -1, qtd: 1};
  renderItem();
  $("itemBody").scrollTop = 0;
  abrir("item");
};
const bump = () => {
  const b = $("cartBtn");
  b.classList.remove("bump");
  void b.offsetWidth;
  b.classList.add("bump");
};
const addItem = () => {
  const b = sel.borda >= 0 ? BORDAS[sel.borda] : null;
  const k = [sel.cat.id, sel.sabor, sel.tam, b ? b.id : ""].join("|");
  const ex = carrinho.find((i) => i.k === k);
  if (ex) {
    ex.qtd = Math.min(30, ex.qtd + sel.qtd);
  } else {
    carrinho.push({k, nome: sel.sabor, cat: sel.cat.nome, tam: TAMANHOS[sel.tam], borda: b ? b.nome : "",
      preco: itemPrice(), pend: Boolean(b && !b.preco), qtd: sel.qtd});
  }
  salvarCarrinho();
  fechar();
  bump();
  toast("Adicionado ao carrinho 🍕");
};

/* --- carrinho (gaveta) --- */
const salvarCarrinho = () => {
  store.set("sp_carrinho", carrinho);
  renderCart();
};
const renderCart = () => {
  const list = $("cartList");
  list.innerHTML = "";
  if (!carrinho.length) {
    list.append(el("p", "empty", "Seu carrinho está vazio. Escolha uma pizza no cardápio para começar."));
    const go = el("button", "btn full", "🍕 Ver cardápio");
    go.type = "button";
    go.addEventListener("click", () => { location.hash = "cardapio"; });
    list.append(go);
  }
  carrinho.forEach((it) => {
    const row = el("div", "ci");
    const info = el("div", "ci-i");
    const extra = it.borda ? ` · Borda ${it.borda}${it.pend ? " (valor a confirmar)" : ""}` : "";
    info.append(el("b", "", `Pizza ${it.nome}`), el("small", "", `${it.cat} · ${it.tam}${extra}`));
    const right = el("div", "ci-r");
    const rm = el("button", "ci-x", "Remover");
    rm.type = "button";
    rm.addEventListener("click", () => { carrinho = carrinho.filter((x) => x !== it); salvarCarrinho(); });
    right.append(el("span", "ci-p", brl(it.preco * it.qtd)), stepper(it.qtd, (v) => {
      if (v <= 0) carrinho = carrinho.filter((x) => x !== it); else it.qtd = v;
      salvarCarrinho();
    }, 0), rm);
    row.append(info, right);
    list.append(row);
  });
  $("cartSub").textContent = brl(subtotal());
  $("cartNote").textContent = temPendente()
    ? "Bordas com “valor a confirmar” não estão somadas ao subtotal; a unidade confirma o valor."
    : "";
  $("cartForm").hidden = !carrinho.length;
  $("cartFoot").hidden = !carrinho.length;
  const n = totalItens();
  $("cbN").textContent = String(n);
  $("cbN").hidden = n === 0;
  $("cartBtn").setAttribute("aria-label", n ? `Abrir carrinho (${n} ${n === 1 ? "item" : "itens"})` : "Abrir carrinho");
};

/* --- checkout via WhatsApp --- */
const valida = () => {
  if (!carrinho.length) return "Adicione pelo menos uma pizza ao carrinho.";
  if (!unidade()) return "Escolha a unidade que vai atender o seu pedido.";
  if (!val("fNome")) return "Informe o seu nome.";
  if (!val("fEnd")) return "Informe o endereço de entrega (rua e número).";
  if (!val("fBairro")) return "Informe o bairro.";
  if (!val("fPag")) return "Escolha a forma de pagamento.";
  return "";
};
const montaPedido = () => {
  const u = unidade();
  const pag = val("fPag");
  const troco = val("fTroco").replace(/^R\$\s*/i, "");
  const linhas = carrinho.map((i, n) => {
    const borda = i.borda ? ` + Borda ${i.borda}${i.pend ? " (valor a confirmar)" : ""}` : "";
    return `${n + 1}) ${i.qtd}x Pizza ${i.nome} (${i.cat}) - ${i.tam}${borda} = ${brl(i.preco * i.qtd)}`;
  });
  const pagTxt = pag === "Dinheiro" ? `${pag} ${troco ? `(troco para R$ ${troco})` : "(sem troco)"}` : pag;
  const out = [
    "🍕 *NOVO PEDIDO - SÓ PIZZAS*",
    `📍 *Unidade:* Só Pizzas - ${u.nome}`,
    "",
    "*ITENS DO PEDIDO*",
    ...linhas,
    "",
    `💰 *Subtotal:* ${brl(subtotal())}${temPendente() ? " (+ bordas a confirmar)" : ""}`,
    "",
    `👤 *Cliente:* ${val("fNome")}`,
    `🏠 *Endereço:* ${val("fEnd")} - ${val("fBairro")}`,
    `💳 *Pagamento:* ${pagTxt}`
  ];
  if (val("fObs")) out.push(`📝 *Obs:* ${val("fObs")}`);
  out.push("", "_Pedido feito pelo site._");
  return out.join("\n");
};
const enviar = () => {
  const err = valida();
  $("cartErr").textContent = err;
  if (err) return;
  const u = unidade();
  /* Número do WhatsApp da unidade (u.wa); sem ele, usa o número central da rede. */
  const num = u.wa || u.tel || WA_NUMBER;
  const a = el("a");
  a.href = `https://wa.me/${num}?text=${encodeURIComponent(montaPedido())}`;
  a.target = "_blank";
  a.rel = "noopener";
  document.body.append(a);
  a.click();
  a.remove();
};
const saveForm = () => {
  store.set("sp_form", {fNome: val("fNome"), fEnd: val("fEnd"), fBairro: val("fBairro"), fPag: val("fPag")});
  $("trocoRow").hidden = val("fPag") !== "Dinheiro";
};
/* Página do carrinho: abre pelo endereço #carrinho (o botão voltar do celular sai dela) */
const cartPage = $("cartPage");
const syncRota = () => {
  const aberto = location.hash === "#carrinho";
  cartPage.classList.toggle("open", aberto);
  cartPage.setAttribute("aria-hidden", String(!aberto));
  document.body.classList.toggle("cart-open", aberto);
  if (aberto) {
    fechar();
    $("cartErr").textContent = "";
    cartPage.querySelector(".sh-body").scrollTop = 0;
    renderCart();
    cartPage.focus({preventScroll: true});
  } else if (location.hash === "#cardapio") {
    $("cardapio").scrollIntoView({behavior: "smooth"});
  }
};
const initCarrinho = () => {
  const pag = $("fPag");
  pag.append(new Option("Selecione...", ""));
  PAGAMENTOS.forEach((p) => pag.append(new Option(p, p)));
  const f = store.get("sp_form") || {};
  ["fNome", "fEnd", "fBairro", "fPag"].forEach((id) => { if (typeof f[id] === "string") $(id).value = f[id]; });
  ["fNome", "fEnd", "fBairro", "fPag"].forEach((id) => $(id).addEventListener("input", saveForm));
  $("fPag").addEventListener("change", saveForm);
  $("trocoRow").hidden = val("fPag") !== "Dinheiro";
  $("cartBtn").addEventListener("click", () => { location.hash = "carrinho"; });
  window.addEventListener("hashchange", syncRota);
  $("itemAdd").addEventListener("click", addItem);
  $("cartSend").addEventListener("click", enviar);
  $("cartClear").addEventListener("click", () => { carrinho = []; salvarCarrinho(); });
  scrim.addEventListener("click", fechar);
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", fechar));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });
  updateUnitUI();
  renderCart();
  syncRota();
};

/* ===== STORIES ===== */
const stories = $("stories"), barsEl = $("bars");
const slides = [...stories.querySelectorAll(".slide")];
const DUR_PADRAO = 5200;
const durOf = (i) => Number(slides[i].dataset.dur) || DUR_PADRAO;
let idx = 0, elapsed = 0, last = 0, raf = 0, running = false, swipedAt = 0;
let startX = 0, startY = 0, lastFocus = null;

const bars = slides.map(() => {
  const b = document.createElement("div");
  b.className = "bar";
  const f = document.createElement("i");
  b.append(f);
  barsEl.append(b);
  return f;
});
const isOpen = () => stories.classList.contains("open");
const paint = () => {
  slides.forEach((s, i) => s.classList.toggle("on", i === idx));
  bars.forEach((f, i) => {
    f.style.transform = `scaleX(${i < idx ? 1 : i === idx ? Math.min(elapsed / durOf(idx), 1) : 0})`;
  });
};
const tick = (t) => {
  if (!running) return;
  elapsed += Math.min(t - last, 100);
  last = t;
  if (elapsed >= durOf(idx)) go(idx + 1); else paint();
  if (running) raf = requestAnimationFrame(tick);
};
const start = () => {
  if (!isOpen()) return;
  cancelAnimationFrame(raf);
  running = true;
  last = performance.now();
  raf = requestAnimationFrame(tick);
};
const stop = () => { running = false; cancelAnimationFrame(raf); };
const go = (n) => {
  if (n >= slides.length) { closeStories(); return; }
  idx = Math.max(0, n);
  elapsed = 0;
  paint();
};
const openStories = () => {
  lastFocus = document.activeElement;
  idx = 0; elapsed = 0; paint();
  stories.classList.add("open");
  stories.setAttribute("aria-hidden", "false");
  document.body.classList.add("lock");
  $("skip").focus({preventScroll: true});
  start();
};
function closeStories() {
  stop();
  stories.classList.remove("open");
  stories.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lock");
  if (lastFocus && lastFocus.focus) lastFocus.focus({preventScroll: true});
}
const recentSwipe = () => Date.now() - swipedAt < 350;

stories.addEventListener("pointerdown", (e) => { startX = e.clientX; startY = e.clientY; stop(); });
stories.addEventListener("pointerup", (e) => {
  const dx = e.clientX - startX, dy = e.clientY - startY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    swipedAt = Date.now();
    go(dx < 0 ? idx + 1 : idx - 1);
  }
  start();
});
stories.addEventListener("pointercancel", start);
$("next").addEventListener("click", () => { if (!recentSwipe()) go(idx + 1); });
$("prev").addEventListener("click", () => { if (!recentSwipe()) go(idx - 1); });
$("skip").addEventListener("click", closeStories);
$("goMenu").addEventListener("click", () => {
  closeStories();
  setTimeout(() => $("cardapio").scrollIntoView({behavior: "smooth"}), 150);
});
$("openStories").addEventListener("click", openStories);
$("openStories2").addEventListener("click", openStories);
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });
document.addEventListener("keydown", (e) => {
  if (!isOpen()) return;
  if (e.key === "ArrowRight") go(idx + 1);
  else if (e.key === "ArrowLeft") go(idx - 1);
  else if (e.key === "Escape") closeStories();
});

/* ===== ANIMAÇÃO AO ROLAR ===== */
const revealEls = document.querySelectorAll(".rv");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, {threshold: 0.12});
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("in"));
}

/* ===== INICIALIZAÇÃO ===== */
renderHorarios();
atualizaStatus();
setInterval(atualizaStatus, 60000);
renderMenu();
initCarrinho();
paint();
startPizza();
})();
