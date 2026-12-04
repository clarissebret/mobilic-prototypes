/* Outil de prototypage : barre de contrôle (parcours, format, remplissage, inspection) et inspecteur.
   Séparé du code des prototypes : il lit le DOM de l'iframe (même origine) et lui envoie les commandes existantes.
   Documentation : composants/outil-prototypage.md */
(() => {
'use strict';
const DATA = JSON.parse(document.getElementById('outil-data').textContent);
const $ = id => document.getElementById(id);
const frame = $('app'), device = $('device'), box = $('device-box'), vue = $('vue'), calque = $('calque'), outil = $('outil');
const barre = $('barre'), liste = $('parcours-liste'), recherche = $('parcours-recherche'), options = $('parcours-options');
const inspecteur = $('inspecteur'), pied = $('pied');
const doc = () => frame.contentDocument, win = () => frame.contentWindow;
const clamp = (min, v, max) => Math.max(min, Math.min(v, max));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const stock = (zone => ({
  lire(k, d) { try { const v = zone().getItem('outil.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  ecrire(k, v) { try { zone().setItem('outil.' + k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
}));
const local = stock(() => localStorage);
function annoncer(t) { const a = $('outil-annonce'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 50); }

/* ---------- Info-bulles DSFR (affichées sans le JS du DSFR) ---------- */
function infobulle(btn, tt) {
  const placer = () => {
    tt.classList.add('fr-placement--top');
    const r = btn.getBoundingClientRect(), t = tt.getBoundingClientRect();
    const left = clamp(8, r.left + r.width / 2 - t.width / 2, innerWidth - t.width - 8);
    tt.style.left = left + 'px'; tt.style.top = (r.top - t.height - 4) + 'px';
    tt.style.setProperty('--arrow-x', (r.left + r.width / 2 - left - t.width / 2) + 'px');
  };
  const montrer = () => { if (listeOuverte() || petit()) return; /* pas d'info-bulle sur téléphone (écran tactile) */ tt.classList.add('fr-tooltip--shown'); tt.setAttribute('aria-hidden', 'false'); placer(); };
  const cacher = () => { tt.classList.remove('fr-tooltip--shown'); tt.setAttribute('aria-hidden', 'true'); };
  btn.addEventListener('mouseenter', montrer); btn.addEventListener('focus', montrer);
  btn.addEventListener('mouseleave', cacher); btn.addEventListener('blur', cacher); btn.addEventListener('click', cacher);
  return { montrer, cacher, placer };
}
const ttParcours = infobulle($('parcours-bouton'), $('tt-parcours'));
infobulle($('format-bouton'), $('tt-format'));
infobulle($('remplir'), $('tt-remplir'));
infobulle($('recommencer'), $('tt-recommencer'));
infobulle($('inspecter'), $('tt-inspecter'));
infobulle($('masquer'), $('tt-masquer'));

/* ---------- Barre : rôle toolbar, flèches entre les contrôles ---------- */
const controles = () => [...barre.querySelectorAll('button, input[type="radio"], select')].filter(el => el.getClientRects().length && !el.inert);
function activer(i, focus) {
  const c = controles(); i = (i + c.length) % c.length;
  c.forEach((el, k) => { el.tabIndex = k === i ? 0 : -1; });
  if (focus) c[i].focus();
}
barre.addEventListener('keydown', e => {
  const c = controles(), i = c.indexOf(document.activeElement);
  if (i < 0) return;
  const cible = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: c.length - 1 }[e.key];
  if (cible === undefined) return;
  e.preventDefault(); activer(cible, true);
});
barre.addEventListener('focusin', e => { const i = controles().indexOf(e.target); if (i >= 0) activer(i); });

/* ---------- Format d'écran : Mobile ou Desktop, hauteur de la vue, largeur réglable à la poignée ---------- */
const FORMATS = { Mobile: 360, Desktop: 1440 };
const LIMITES = { wMin: 280, wMax: 2560, hMin: 320 };
/* Chaque interface garde son propre format ; au premier passage, celui de son prototype.json (Mobile par défaut) */
const iface = DATA.interfaces.find(i => i.id === DATA.interface);
const cleFormat = 'format.' + DATA.interface;
let format = local.lire(cleFormat, null);
if (!format || !(format.w > 0)) format = { w: FORMATS[iface.format] || FORMATS.Mobile };
format = { w: format.w };
let echelle = 1, hauteur = 740, glisse = false;
const nomFormat = w => Object.keys(FORMATS).find(k => FORMATS[k] === w) || 'Personnalisé';
const estMobile = () => format.w < 768;
/* Téléphone (sous 576 px) : le prototype prend toute la place, au format Mobile, à la largeur de l'écran */
const telephone = matchMedia('(max-width: 575.98px)');
const petit = () => telephone.matches;
/* Espace disponible pour le cadre ; la poignée garde 16 px de chaque côté.
   Mobile : centré sur la fenêtre (donc sur la barre), sauf si l'inspecteur ne laisse pas 280 px centrés.
   Calculé pour l'état final de l'inspecteur (ouvert ou fermé), pas pour sa largeur en cours d'animation :
   le cadre prend sa taille une seule fois au début, puis l'inspecteur glisse sans faire réorganiser le prototype à chaque image. */
function dispo() {
  const cs = getComputedStyle(vue), lib = $('format-libelle'), r = vue.getBoundingClientRect();
  const large = innerWidth >= 576;
  const L = large && outil.classList.contains('outil--inspecteur') ? 424 : 0;
  const enCours = large && !inspecteur.hidden ? inspecteur.getBoundingClientRect().width : 0;
  const g = r.left + parseFloat(cs.paddingLeft), d = r.right - parseFloat(cs.paddingRight) + enCours - L, c = innerWidth / 2;
  const centre = 2 * Math.min(c - g, d - c) - 32, ok = estMobile() && centre >= 280;
  return {
    w: ok ? centre : d - g - 32,
    contenu: d - g,
    inspecteur: L,
    milieu: (ok ? c : (g + d) / 2) - g,
    h: vue.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - lib.offsetHeight - parseFloat(getComputedStyle(lib).marginBottom)
  };
}
let largeur = format.w; // largeur affichée : celle du format, rognée à droite en Desktop quand l'inspecteur est ouvert
const libelleFormat = () => `${nomFormat(format.w)} ${largeur} × ${hauteur}`;
function ajuster() {
  const root = document.documentElement.style;
  majMasquer();
  if (petit()) {
    echelle = 1; largeur = vue.clientWidth; hauteur = vue.clientHeight;
    root.setProperty('--w', largeur + 'px'); root.setProperty('--h', hauteur + 'px');
    device.style.transform = '';
    box.style.width = largeur + 'px'; box.style.height = hauteur + 'px';
    box.parentElement.style.marginLeft = '0px';
    dessiner();
    return;
  }
  const a = dispo();
  let gauche;
  largeur = format.w;
  if (estMobile()) {
    if (!glisse) echelle = clamp(0.1, a.w / format.w, 1);
    gauche = a.milieu - format.w * echelle / 2;
  } else {
    /* Desktop : même réduction et même bord gauche qu'inspecteur fermé ; l'inspecteur rogne seulement la droite du cadre,
       comme une fenêtre de navigateur rétrécie (la largeur du prototype diminue, son contenu se réorganise) */
    const L = a.inspecteur;
    if (!glisse) echelle = clamp(0.1, (a.contenu - 32 + L) / format.w, 1);
    gauche = (a.contenu + L) / 2 - format.w * echelle / 2;
    largeur = Math.max(LIMITES.wMin, Math.min(format.w, Math.floor((a.contenu - 16 - gauche) / echelle)));
  }
  hauteur = Math.max(LIMITES.hMin, Math.floor(a.h / echelle));
  root.setProperty('--w', largeur + 'px'); root.setProperty('--h', hauteur + 'px');
  device.style.transform = `scale(${echelle})`;
  box.style.width = largeur * echelle + 'px'; box.style.height = hauteur * echelle + 'px';
  box.parentElement.style.marginLeft = Math.max(0, gauche) + 'px';
  $('format-libelle').textContent = libelleFormat() + (echelle < 0.995 ? ` · ${Math.round(echelle * 100)} %` : '');
  const pl = $('poignee-largeur');
  pl.setAttribute('aria-valuenow', format.w); pl.setAttribute('aria-valuetext', `${format.w} pixels`);
  const fb = $('format-bouton');
  fb.classList.toggle('fr-icon-smartphone-line', estMobile()); fb.classList.toggle('fr-icon-computer-line', !estMobile());
  fb.textContent = `Format d'écran : ${estMobile() ? 'Mobile' : 'Desktop'}. Passer au format ${estMobile() ? 'Desktop' : 'Mobile'}`;
  dessiner();
}
function changerFormat(w, annonce) {
  format = { w: Math.round(clamp(LIMITES.wMin, w, LIMITES.wMax)) };
  local.ecrire(cleFormat, format);
  ajuster();
  if (annonce) annoncer(libelleFormat());
}
new ResizeObserver(() => ajuster()).observe(vue);
/* Le bouton bascule entre les deux formats ; une largeur personnalisée bascule selon son côté de 768 px */
/* Le prototype réapparaît en fondu (150 ms) quand il change de format ou se recharge : la réorganisation n'est pas brutale */
function fonduCadre() { device.animate({ opacity: [0, 1] }, { duration: 150, easing: 'cubic-bezier(.23, 1, .32, 1)' }); }
function basculerFormat() { changerFormat(estMobile() ? FORMATS.Desktop : FORMATS.Mobile, true); fonduCadre(); }
$('format-bouton').addEventListener('click', basculerFormat);

function placerPopover(pop, btn) {
  const r = btn.getBoundingClientRect();
  pop.style.left = clamp(16, r.left + r.width / 2 - pop.offsetWidth / 2, innerWidth - pop.offsetWidth - 16) + 'px';
  pop.style.bottom = (innerHeight - r.top + 8) + 'px';
}

/* Poignée : le cadre reste centré, la largeur grandit donc de deux fois le déplacement pour suivre le pointeur */
const poignee = $('poignee-largeur');
poignee.addEventListener('pointerdown', e => {
  e.preventDefault();
  try { poignee.setPointerCapture(e.pointerId); } catch (err) { /* capture indisponible : écoute sur la fenêtre */ }
  const x0 = e.clientX, w0 = format.w, max = dispo().w / echelle;
  glisse = true; outil.classList.add('outil--glisse');
  const bouger = ev => changerFormat(Math.min(max, w0 + 2 * (ev.clientX - x0) / echelle));
  const finir = () => {
    window.removeEventListener('pointermove', bouger); window.removeEventListener('pointerup', finir); window.removeEventListener('pointercancel', finir);
    glisse = false; outil.classList.remove('outil--glisse'); ajuster(); annoncer(libelleFormat());
  };
  window.addEventListener('pointermove', bouger); window.addEventListener('pointerup', finir); window.addEventListener('pointercancel', finir);
});
poignee.addEventListener('keydown', e => {
  const pas = e.shiftKey ? 40 : 8, d = { ArrowRight: pas, ArrowLeft: -pas }[e.key];
  if (!d) return;
  e.preventDefault(); e.stopPropagation(); changerFormat(format.w + d, true);
});

/* ---------- Parcours ---------- */
let enCours = null; // l'app repart de l'accueil à chaque chargement
let actif = -1;
/* Parcours : un parcours seul se lance directement ; une catégorie (avec « cas ») ne se lance pas,
   elle déplie ses scénarios (le scénario type, puis les cas limites), qui seuls se lancent. */
const estCategorie = p => !!(p.cas && p.cas.length);
const cleCategorie = (it, p) => `${it.id}:${p.libelle}`;
const tousParcours = it => it.parcours.flatMap(p => estCategorie(p) ? p.cas.map(c => ({ ...c, parent: p })) : [p]);
const trouverParcours = c => tousParcours(iface).find(x => x.commande === c);
const nomParcours = p => p.parent ? `${p.parent.libelle} › ${p.libelle}` : p.libelle;
const deplies = new Set(); // catégories dépliées, « interface:libellé »
function libelleParcours() {
  const p = trouverParcours(enCours);
  $('parcours-bouton').textContent = `Parcours : ${iface.nom} · ${p ? nomParcours(p) : 'Choisir un parcours'}`;
}
function elementParcours(it, p, niveau, n, extra) {
  const sel = it.id === DATA.interface && p.commande === enCours;
  return `<div role="treeitem" id="po-${n}" aria-level="${niveau}" aria-selected="${sel}"${extra.attr} data-interface="${it.id}" data-commande="${esc(p.commande)}">`
    + `<div class="outil-option${niveau > 1 ? ' outil-option--cas' : ''} fr-text--sm fr-mb-0"><span class="outil-option__libelle" title="${esc(p.libelle)}">${esc(p.libelle)}</span>`
    + `${extra.chevron}</div>`;
}
function rendreListe(garder) {
  const q = norm(recherche.value.trim());
  let html = '', n = 0;
  DATA.interfaces.forEach(it => {
    let bloc = '';
    it.parcours.forEach(p => {
      const cas = p.cas || [], okP = norm(p.libelle).includes(q);
      const casOk = cas.filter(c => okP || norm(c.libelle).includes(q));
      if (!okP && !casOk.length) return;
      const cle = cleCategorie(it, p);
      const ouvert = cas.length > 0 && (deplies.has(cle) || (q !== '' && cas.some(c => norm(c.libelle).includes(q))));
      /* Catégorie en accordéon : toute la ligne déplie ses scénarios, flèche à droite */
      const chevron = cas.length ? `<span class="outil-deplier fr-icon-arrow-down-s-line fr-icon--xs" aria-hidden="true"></span>` : '';
      bloc += elementParcours(it, p, 1, n++, { attr: cas.length ? ` aria-expanded="${ouvert}" data-cle="${esc(cle)}" data-deplier="${esc(cle)}"` : '', chevron });
      /* Les cas sont toujours dans la liste, repliés (inert) ou dépliés, pour que le dépliage s'anime sur place */
      if (cas.length) {
        bloc += `<div role="group" class="outil-cas"${ouvert ? '' : ' inert'}><div class="outil-cas__contenu">`;
        casOk.forEach(c => { bloc += elementParcours(it, c, 2, n++, { attr: '', chevron: '' }) + '</div>'; });
        bloc += '</div></div>';
      }
      bloc += '</div>';
    });
    if (bloc) html += `<div role="group" aria-labelledby="pg-${it.id}"><p class="outil-liste__groupe outil-mention fr-text--xs fr-text--bold fr-mb-0" id="pg-${it.id}">${esc(it.nom)}</p>${bloc}</div>`;
  });
  options.innerHTML = html;
  n = elementsParcours().length;
  $('parcours-vide').hidden = n > 0;
  $('parcours-vide').textContent = n ? '' : 'Aucun parcours ne correspond à votre recherche';
  const items = elementsParcours();
  const i = garder ? items.findIndex(o => o.dataset.interface === garder.interface && o.dataset.commande === garder.commande) : -1;
  surligner(i >= 0 ? i : (n ? 0 : -1));
}
/* Éléments visibles : les cas d'un parcours replié n'en font pas partie */
const elementsParcours = () => [...options.querySelectorAll('[role="treeitem"]')].filter(o => !o.closest('[inert]'));
function surligner(i) {
  const os = elementsParcours();
  actif = os.length ? (i + os.length) % os.length : -1;
  os.forEach((o, k) => o.firstElementChild.classList.toggle('outil-option--active', k === actif));
  if (actif >= 0) { recherche.setAttribute('aria-activedescendant', os[actif].id); os[actif].firstElementChild.scrollIntoView({ block: 'nearest' }); }
  else recherche.removeAttribute('aria-activedescendant');
}
/* Déplie ou replie les cas particuliers d'un parcours principal, sur place, en gardant l'élément surligné.
   Au clic, le groupe s'ouvre ou se referme en 200 ms (CSS) ; au clavier (flèches), sans animation. */
function deplier(cle, ouvrir, clavier) {
  const o = elementsParcours()[actif];
  if (ouvrir === undefined) ouvrir = !deplies.has(cle);
  if (ouvrir) deplies.add(cle); else deplies.delete(cle);
  const parent = elementsParcours().find(x => x.dataset.cle === cle);
  const groupe = parent && parent.querySelector(':scope > .outil-cas');
  if (!groupe) return rendreListe(o && { interface: o.dataset.interface, commande: o.dataset.commande });
  if (clavier) groupe.classList.add('outil-cas--instant');
  parent.setAttribute('aria-expanded', String(ouvrir));
  groupe.inert = !ouvrir;
  if (clavier) { groupe.offsetHeight; groupe.classList.remove('outil-cas--instant'); }
  surligner(elementsParcours().indexOf(o));
  /* Dépliée en bas de la liste : on fait défiler pour montrer ses scénarios, sans perdre de vue la catégorie */
  if (ouvrir) {
    const lr = liste.getBoundingClientRect(), tete = parent.firstElementChild;
    const haut = tete.getBoundingClientRect().top - lr.top + liste.scrollTop;
    const bas = haut + tete.offsetHeight + groupe.firstElementChild.scrollHeight;
    if (bas > liste.scrollTop + liste.clientHeight) {
      liste.scrollTo({ top: Math.min(haut - 8, bas - liste.clientHeight), behavior: clavier || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
}
/* La liste grandit depuis le bouton (97 % → 100 %, fondu) en 150 ms et repart de la même façon en 120 ms */
const listeOuverte = () => $('parcours-bouton').getAttribute('aria-expanded') === 'true';
let animListe = null;
function animerListe(ouvrir) {
  if (animListe) animListe.cancel();
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Sortie : images clés inversées (pas direction: reverse, qui inverserait aussi la courbe et ferait démarrer lentement) */
  const sens = t => ouvrir ? t : t.slice().reverse();
  animListe = liste.animate(reduit ? { opacity: sens([0, 1]) } : { opacity: sens([0, 1]), transform: sens(['scale(.97)', 'scale(1)']) },
    { duration: ouvrir ? 150 : 120, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: ouvrir ? 'none' : 'forwards' });
  return animListe;
}
function ouvrirListe() {
  ttParcours.cacher();
  const p = trouverParcours(enCours);
  if (p && p.parent) deplies.add(cleCategorie(iface, p.parent));
  liste.classList.remove('outil-liste--clavier');
  recherche.value = ''; rendreListe(enCours && { interface: DATA.interface, commande: enCours }); liste.hidden = false;
  placerPopover(liste, $('parcours-bouton'));
  $('parcours-bouton').setAttribute('aria-expanded', 'true');
  animerListe(true);
  recherche.focus();
}
function fermerListe(rendreFocus) {
  if (!listeOuverte()) return;
  $('parcours-bouton').setAttribute('aria-expanded', 'false');
  const a = animerListe(false);
  a.finished.then(() => { if (!listeOuverte()) liste.hidden = true; a.cancel(); }, () => {});
  if (rendreFocus) $('parcours-bouton').focus();
}
function choisirParcours(ifaceId, commande) {
  fermerListe(true);
  if (ifaceId !== DATA.interface) { location.href = `../${ifaceId}/#parcours=${encodeURIComponent(commande)}`; return; }
  const p = trouverParcours(commande);
  const recommencer = commande === enCours;
  deselectionner();
  cmd(commande);
  enCours = commande; libelleParcours();
  /* Le parcours reste dans l'adresse : recharger la page le relance */
  history.replaceState(null, '', `${location.pathname}${location.search}#parcours=${encodeURIComponent(commande)}`);
  annoncer(`${recommencer ? 'Parcours recommencé' : 'Parcours'} : ${nomParcours(p)}. Premier écran affiché.`);
}
$('parcours-bouton').addEventListener('click', () => listeOuverte() ? fermerListe(true) : ouvrirListe());
recherche.addEventListener('input', rendreListe);
/* Le surlignage de l'élément actif ne se voit qu'au clavier ; à la souris, seul le survol compte */
options.addEventListener('pointermove', () => liste.classList.remove('outil-liste--clavier'));
recherche.addEventListener('keydown', e => {
  if (['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.key)) liste.classList.add('outil-liste--clavier');
  if (e.key === 'ArrowDown') { e.preventDefault(); surligner(actif + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); surligner(actif - 1); }
  else if (e.key === 'Enter' && actif >= 0) {
    e.preventDefault(); const o = elementsParcours()[actif];
    if (o.dataset.cle) deplier(o.dataset.cle, undefined, true); else choisirParcours(o.dataset.interface, o.dataset.commande);
  }
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && actif >= 0 && recherche.selectionStart === recherche.value.length) {
    /* Flèche droite : déplie les cas particuliers ; flèche gauche : les replie, ou remonte au parcours principal */
    const o = elementsParcours()[actif], ouvert = o.getAttribute('aria-expanded');
    if (e.key === 'ArrowRight' && ouvert === 'false') { e.preventDefault(); deplier(o.dataset.cle, true, true); }
    else if (e.key === 'ArrowLeft' && ouvert === 'true') { e.preventDefault(); deplier(o.dataset.cle, false, true); }
    else if (e.key === 'ArrowLeft' && o.getAttribute('aria-level') === '2') { e.preventDefault(); surligner(elementsParcours().indexOf(o.parentElement.closest('[role="treeitem"]'))); }
  }
  else if (e.key === 'Tab') fermerListe(false);
});
options.addEventListener('click', e => {
  const d = e.target.closest('[data-deplier]');
  if (d && !e.target.closest('.outil-cas')) { surligner(elementsParcours().indexOf(d)); deplier(d.dataset.deplier); recherche.focus(); return; }
  const o = e.target.closest('[role="treeitem"]'); if (o) choisirParcours(o.dataset.interface, o.dataset.commande);
});
document.addEventListener('mousedown', e => { if (listeOuverte() && !liste.contains(e.target) && !$('parcours-bouton').contains(e.target)) fermerListe(false); });

/* ---------- Remplissage des formulaires ---------- */
let formApp = false;
function portee() { const d = doc(); return d.querySelector('.fr-modal--opened') || d.querySelector('.screen.active') || d.body; }
function champs() {
  const p = portee();
  if (!p) return [];
  return [...p.querySelectorAll('input, select, textarea')].filter(el => !el.disabled && !el.readOnly
    && !['hidden', 'button', 'submit', 'reset', 'image', 'file'].includes(el.type) && el.getClientRects().length);
}
function remplissable() { const p = portee(); return !!p && (formApp || p.classList.contains('fr-modal')) && champs().length > 0; }
function majRemplir() {
  const ok = remplissable(), b = $('remplir');
  if (ok) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true');
}
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* Valeur fictive selon le type du champ, quand remplissage.json n'en déclare pas. Les dates successives sont croissantes (début avant fin). */
function generique(el, rang) {
  const indice = norm(`${el.id} ${el.name} ${el.labels && el.labels[0] ? el.labels[0].textContent : ''}`);
  if (el.type === 'date' || el.type === 'datetime-local') {
    const d = new Date(); d.setDate(d.getDate() + rang);
    let v = iso(d);
    const min = (el.min || '').slice(0, 10), max = (el.max || '').slice(0, 10);
    if (min && v < min) v = min;
    if (max && v > max) v = max;
    return el.type === 'date' ? v : v + 'T09:00';
  }
  if (el.type === 'time') return '09:00';
  if (el.type === 'number' || el.type === 'range') return el.min || '1';
  if (el.type === 'email') return 'contact@entreprise.fr';
  if (el.type === 'url') return 'https://www.example.fr';
  /* Mot de passe fictif, qui respecte les critères de création (12 caractères, majuscule, minuscule, chiffre, spécial) */
  if (el.type === 'password') return 'Mobilic2026!Test';
  if (el.type === 'tel' || el.type === 'search' || el.type === 'color') return null;
  if (indice.includes('immat')) return 'AB-123-CD';
  if (el.inputMode === 'numeric' || el.inputMode === 'decimal') return '1';
  const t = 'Texte fictif';
  return el.maxLength > 0 ? t.slice(0, el.maxLength) : t;
}
function emettre(el) {
  const W = win();
  el.dispatchEvent(new W.Event('input', { bubbles: true }));
  el.dispatchEvent(new W.Event('change', { bubbles: true }));
}
function remplir() {
  if (!remplissable()) { annoncer('Aucun formulaire sur cet écran'); return; }
  const V = (DATA.remplissage || {}).valeurs || {}, A = (DATA.remplissage || {}).apres || {};
  const faits = new Set();
  let n = 0, dates = 0;
  const apres = el => { if (A[el.id]) { const b = doc().querySelector(A[el.id]); if (b) b.click(); } };
  for (let tour = 0; tour < 200; tour++) {
    const tous = champs(), el = tous.find(c => !faits.has(c));
    if (!el) break;
    faits.add(el);
    if (el.type === 'radio') {
      const groupe = tous.filter(c => c.type === 'radio' && c.name === el.name);
      groupe.forEach(c => faits.add(c));
      if (groupe.some(c => c.checked)) continue;
      const choix = groupe.find(c => c.id === V[el.name]) || groupe[0];
      choix.checked = true; emettre(choix); n++;
    } else if (el.type === 'checkbox') {
      if (el.required && !el.checked) { el.checked = true; emettre(el); n++; }
    } else if (el.tagName === 'SELECT') {
      if (el.value) continue;
      const os = [...el.options].filter(o => !o.disabled && o.value !== '');
      const o = os.find(x => x.value === V[el.id] || x.text === V[el.id]) || os[0];
      if (!o) continue;
      el.value = o.value; emettre(el); n++; apres(el);
    } else {
      if (el.value.trim()) continue;
      const v = V[el.id] !== undefined ? V[el.id] : generique(el, dates);
      if (v == null) continue;
      if (el.type === 'date' || el.type === 'datetime-local') dates++;
      el.value = v; emettre(el); n++; apres(el);
    }
  }
  annoncer(n ? `${n} champ${n > 1 ? 's' : ''} rempli${n > 1 ? 's' : ''}` : 'Tous les champs sont déjà remplis');
  dessiner();
}
$('remplir').addEventListener('click', remplir);

/* ---------- Recommencer : recharge le prototype (accueil, saisies effacées) ---------- */
function recommencer() {
  fermerListe(false); deselectionner();
  enCours = null; libelleParcours();
  history.replaceState(null, '', location.pathname + location.search);
  recharge = true;
  frame.srcdoc = frame.srcdoc;
  annoncer('Prototype recommencé');
}
$('recommencer').addEventListener('click', recommencer);

/* ---------- Masquer la barre (@ pour l'afficher de nouveau) ---------- */
function basculerBarre() {
  if (petit()) { rabattre(!pied.classList.contains('outil__pied--rabattu')); return; }
  const masquer = !pied.classList.contains('outil__pied--sortie');
  const auClavier = pied.contains(document.activeElement);
  if (masquer && auClavier) document.activeElement.blur();
  fermerListe(false);
  document.querySelectorAll('.fr-tooltip--shown').forEach(t => { t.classList.remove('fr-tooltip--shown'); t.setAttribute('aria-hidden', 'true'); });
  if (masquer) {
    /* La place est libérée d'un coup (le prototype se réorganise une fois), mais un masque cache la nouvelle hauteur
       et se retire au rythme de la barre : le bord bas du cadre et de l'inspecteur suit la barre qui descend */
    const delta = pied.offsetHeight;
    outil.classList.add('outil--sans-barre'); ajuster();
    revelerBas(delta, true);
    pied.classList.add('outil__pied--sortie');
    finTransition(pied, () => { if (pied.classList.contains('outil__pied--sortie')) pied.hidden = true; });
  } else {
    /* Le bord bas remonte avec la barre grâce au masque ; la place n'est réservée qu'à la fin */
    pied.hidden = false; void pied.offsetWidth;
    const delta = pied.offsetHeight;
    pied.classList.remove('outil__pied--sortie');
    revelerBas(delta, false).then(() => { if (!pied.classList.contains('outil__pied--sortie')) { outil.classList.remove('outil--sans-barre'); ajuster(); } annulerMasques(); });
  }
  annoncer(masquer ? 'Outils masqués. Appuyez sur @ pour les afficher.' : 'Outils affichés');
}
let masques = [];
function annulerMasques() { masques.forEach(a => a.cancel()); masques = []; }
/* Masque (clip-path) sur le bas du cadre et de la carte de l'inspecteur, synchronisé avec la barre (200 ms, même courbe) */
function revelerBas(delta, ouvrir) {
  annulerMasques();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  const cibles = [[device, delta / echelle, '12px']];
  const carte = inspecteur.querySelector('.outil-inspecteur__carte');
  if (!inspecteur.hidden && innerWidth >= 576) cibles.push([carte, delta, '4px']);
  masques = cibles.map(([el, d, r]) => {
    const cache = `inset(0 0 ${d}px 0 round 0 0 ${r} ${r})`, plein = `inset(0 0 0px 0 round 0 0 ${r} ${r})`;
    return el.animate({ clipPath: ouvrir ? [cache, plein] : [plein, cache] }, { duration: 200, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'forwards' });
  });
  if (ouvrir) masques.forEach(a => a.finished.then(() => a.cancel(), () => {}));
  /* Garde-fou : une animation suspendue (onglet en arrière-plan) ne doit pas bloquer la place de la barre */
  return Promise.race([Promise.all(masques.map(a => a.finished)), new Promise(r => setTimeout(r, 250))]).catch(() => {});
}
$('masquer').addEventListener('click', basculerBarre);
/* Sur téléphone, le bouton de masquage devient une flèche d'accordéon : la barre flottante se resserre sur ce bouton
   (morph en CSS, interruptible) et les autres boutons sortent du parcours du clavier */
function rabattre(etat) {
  fermerListe(false);
  pied.classList.toggle('outil__pied--rabattu', etat);
  barre.querySelectorAll('.outil-barre__icone:not(#masquer)').forEach(b => { b.inert = etat; });
  majMasquer();
  annoncer(etat ? 'Outils rabattus' : 'Outils affichés');
}
function majMasquer() {
  const b = $('masquer'), p = petit(), rabattu = p && pied.classList.contains('outil__pied--rabattu');
  b.classList.toggle('fr-icon-close-line', !p); b.classList.toggle('fr-icon-arrow-left-s-line', p);
  b.textContent = !p ? 'Masquer les outils' : rabattu ? 'Afficher les outils' : 'Rabattre les outils';
  if (p) b.setAttribute('aria-expanded', String(!rabattu)); else b.removeAttribute('aria-expanded');
  $('tt-masquer').firstChild.textContent = b.textContent;
}
/* En passant sur téléphone, l'inspecteur (absent de la barre) se referme et une barre masquée revient rabattue ;
   en repassant au-dessus, la barre rabattue se déplie */
telephone.addEventListener('change', () => {
  if (petit()) {
    if (inspection) basculerInspection(false);
    if (pied.hidden || pied.classList.contains('outil__pied--sortie')) {
      annulerMasques(); pied.hidden = false; pied.classList.remove('outil__pied--sortie'); outil.classList.remove('outil--sans-barre');
      rabattre(true);
    }
  } else if (pied.classList.contains('outil__pied--rabattu')) rabattre(false);
  ajuster();
});
window.addEventListener('message', e => {
  if (e.source !== win()) return;
  const m = e.data || {};
  if (m.type === 'screen') { formApp = !!m.form; majRemplir(); dessiner(); }
});

/* ---------- Inspection : survol, sélection, calque ---------- */
let inspection = false, survol = null, selection = [], mesure = false;
/* Composants reconnus : classe, nom, origine, équivalent react-dsfr */
const LIBELLES = [
  [/^fr-btns-group$/, 'Groupe de boutons', 'DSFR', 'ButtonsGroup'], [/^fr-btn$/, 'Bouton', 'DSFR', 'Button'],
  [/^fr-input-group$/, 'Champ de saisie', 'DSFR', 'Input'], [/^fr-input$/, 'Champ de saisie', 'DSFR', 'Input'],
  [/^fr-select-group$/, 'Liste déroulante', 'DSFR', 'Select'], [/^fr-select$/, 'Liste déroulante', 'DSFR', 'Select'],
  [/^fr-search-bar$/, 'Barre de recherche', 'DSFR', 'SearchBar'], [/^fr-radio-group$/, 'Bouton radio', 'DSFR', 'RadioButtons'],
  [/^fr-checkbox-group$/, 'Case à cocher', 'DSFR', 'Checkbox'], [/^fr-fieldset$/, 'Groupe de champs', 'DSFR', 'Fieldset'],
  [/^fr-segmented$/, 'Contrôle segmenté', 'DSFR', 'SegmentedControl'], [/^fr-toggle$/, 'Interrupteur', 'DSFR', 'ToggleSwitch'],
  [/^fr-alert$/, 'Alerte', 'DSFR', 'Alert'], [/^fr-badge$/, 'Badge', 'DSFR', 'Badge'], [/^fr-tag$/, 'Tag', 'DSFR', 'Tag'],
  [/^fr-card$/, 'Carte', 'DSFR', 'Card'], [/^fr-tile$/, 'Tuile', 'DSFR', 'Tile'], [/^fr-accordion$/, 'Accordéon', 'DSFR', 'Accordion'],
  [/^fr-modal$/, 'Modale', 'DSFR', 'createModal'], [/^fr-stepper$/, 'Indicateur d\'étapes', 'DSFR', 'Stepper'],
  [/^fr-table$/, 'Tableau', 'DSFR', 'Table'], [/^fr-tabs$/, 'Onglets', 'DSFR', 'Tabs'], [/^fr-header$/, 'En-tête', 'DSFR', 'Header'],
  [/^fr-footer$/, 'Pied de page', 'DSFR', 'Footer'], [/^fr-callout$/, 'Mise en avant', 'DSFR', 'CallOut'], [/^fr-notice$/, 'Bandeau d\'information', 'DSFR', 'Notice'],
  [/^fr-breadcrumb$/, 'Fil d\'Ariane', 'DSFR', 'Breadcrumb'], [/^fr-highlight$/, 'Mise en exergue', 'DSFR', 'Highlight'],
  [/^fr-pagination$/, 'Pagination', 'DSFR', 'Pagination'], [/^fr-link$/, 'Lien', 'DSFR', null], [/^fr-logo$/, 'Bloc marque', 'DSFR', null],
  [/^mobilic-table$/, 'Tableau', 'Mobilic', 'Table'], [/^choice$/, 'Tuile de choix', 'Mobilic', null], [/^ctrl-tabs$/, 'Onglets du contrôle', 'Mobilic', null],
  [/^sticky-actions$/, 'Barre d\'actions fixe', 'Mobilic', null], [/^inf/, 'Accordéon d\'infraction', 'Mobilic', null],
  [/^fr-icon-/, 'Icône', 'DSFR', null]
];
/* Éléments HTML sans composant : un nom générique selon la balise */
const GENERIQUES = { p: 'Texte', span: 'Texte', strong: 'Texte', em: 'Texte', b: 'Texte', i: 'Texte', small: 'Texte', label: 'Texte', legend: 'Texte',
  h1: 'Titre', h2: 'Titre', h3: 'Titre', h4: 'Titre', h5: 'Titre', h6: 'Titre', a: 'Lien', button: 'Bouton', input: 'Champ de saisie', textarea: 'Champ de saisie',
  select: 'Liste déroulante', img: 'Image', svg: 'Image vectorielle', ul: 'Liste', ol: 'Liste', li: 'Élément de liste', table: 'Tableau', form: 'Formulaire', hr: 'Séparateur' };
/* Page du composant dans le Storybook du DSFR, par classe de composant */
const STORYBOOK = 'https://www.systeme-de-design.gouv.fr/v1.14/storybook/index.html?path=/docs/';
const STORIES = { 'fr-btns-group': 'buttons-group', 'fr-btn': 'button', 'fr-input-group': 'input', 'fr-input': 'input', 'fr-select-group': 'select', 'fr-select': 'select',
  'fr-search-bar': 'search', 'fr-radio-group': 'radio', 'fr-checkbox-group': 'checkbox', 'fr-fieldset': 'fieldset', 'fr-segmented': 'segmented', 'fr-toggle': 'toggle',
  'fr-alert': 'alert', 'fr-badge': 'badge', 'fr-tag': 'tag', 'fr-card': 'card', 'fr-tile': 'tile', 'fr-accordion': 'accordion', 'fr-modal': 'modal', 'fr-stepper': 'stepper',
  'fr-table': 'table', 'fr-tabs': 'tabs', 'fr-header': 'header', 'fr-footer': 'footer', 'fr-callout': 'callout', 'fr-notice': 'notice', 'fr-breadcrumb': 'breadcrumb',
  'fr-highlight': 'highlight', 'fr-pagination': 'pagination', 'fr-link': 'link', 'fr-logo': 'logo' };
const lienStorybook = id => { if (id.origine !== 'DSFR' || !id.classe) return null; const s = STORIES[id.classe] || (/^fr-icon-/.test(id.classe) ? 'icon' : null); return s ? `${STORYBOOK}${s}--docs&globals=theme:light` : null; };
function identite(el) {
  for (const [re, type, origine, react] of LIBELLES) for (const c of el.classList) if (re.test(c)) return { type, origine, react, classe: c };
  return { type: GENERIQUES[el.tagName.toLowerCase()] || 'Conteneur', origine: null, react: null, classe: null };
}
const typeComplet = el => { const i = identite(el); return i.origine ? `${i.type}, composant ${i.origine}` : i.type; };
function nom(el) {
  const id = identite(el);
  if (id.classe) return id.classe;
  const c = [...el.classList].find(x => !/^fr-(m|p)[trblxy]?-|^fr-text|^fr-h\d|^fr-mb|^fr-mt/.test(x));
  return c || el.tagName.toLowerCase();
}
const px = v => `${Math.round(v * 10) / 10}px`;
const dims = el => { const r = el.getBoundingClientRect(); return `${Math.round(r.width * 10) / 10} × ${Math.round(r.height * 10) / 10}`; };

function rectCadre() {
  const f = frame.getBoundingClientRect(), c = calque.getBoundingClientRect();
  return { x: f.left - c.left, y: f.top - c.top, w: f.width, h: f.height };
}
function boite(r, cls) {
  return `<div class="${cls}" style="left:${r.left * echelle}px;top:${r.top * echelle}px;width:${r.width * echelle}px;height:${r.height * echelle}px"></div>`;
}
/* Mesure (Alt) : distances entre la sélection et l'élément survolé, comme dans Figma */
function union(rs) {
  const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top));
  const rr = Math.max(...rs.map(r => r.right)), b = Math.max(...rs.map(r => r.bottom));
  return { left: l, top: t, right: rr, bottom: b, width: rr - l, height: b - t };
}
function mesures(A, B) {
  const traits = [];
  const h = (x1, x2, y) => { if (x2 - x1 >= 0.5) traits.push({ x: x1, y, w: x2 - x1, h: 0, v: x2 - x1 }); };
  const v = (y1, y2, x) => { if (y2 - y1 >= 0.5) traits.push({ x, y: y1, w: 0, h: y2 - y1, v: y2 - y1 }); };
  const guides = [];
  const contient = (o, i) => o.left <= i.left && o.top <= i.top && o.right >= i.right && o.bottom >= i.bottom;
  if (contient(B, A) || contient(A, B)) {
    const [i, o] = contient(B, A) ? [A, B] : [B, A];
    const cx = i.left + i.width / 2, cy = i.top + i.height / 2;
    h(o.left, i.left, cy); h(i.right, o.right, cy); v(o.top, i.top, cx); v(i.bottom, o.bottom, cx);
    return { traits, guides };
  }
  const chevY = Math.min(A.bottom, B.bottom) > Math.max(A.top, B.top), chevX = Math.min(A.right, B.right) > Math.max(A.left, B.left);
  const y = chevY ? (Math.max(A.top, B.top) + Math.min(A.bottom, B.bottom)) / 2 : A.top + A.height / 2;
  const x = chevX ? (Math.max(A.left, B.left) + Math.min(A.right, B.right)) / 2 : A.left + A.width / 2;
  const guideV = (gx) => { if (!chevY) guides.push({ x: gx, y: Math.min(y, B.top), w: 0, h: Math.max(y, B.bottom) - Math.min(y, B.top) }); };
  const guideH = (gy) => { if (!chevX) guides.push({ x: Math.min(x, B.left), y: gy, w: Math.max(x, B.right) - Math.min(x, B.left), h: 0 }); };
  if (A.right <= B.left) { h(A.right, B.left, y); guideV(B.left); }
  else if (B.right <= A.left) { h(B.right, A.left, y); guideV(B.right); }
  if (A.bottom <= B.top) { v(A.bottom, B.top, x); guideH(B.top); }
  else if (B.bottom <= A.top) { v(B.bottom, A.top, x); guideH(B.bottom); }
  return { traits, guides };
}
let zone = null;
function dessiner() {
  if (!doc() || !doc().body) return;
  const c = rectCadre(), k = echelle;
  let html = '';
  const vivant = el => el && el.isConnected && el.getClientRects().length;
  const sel = selection.filter(vivant);
  sel.forEach(el => { html += boite(el.getBoundingClientRect(), 'outil-contour outil-contour--selection'); });
  if (zone) zone.forEach(r => { html += boite(r, 'outil-zone'); });
  const cible = inspection && vivant(survol) ? survol : null;
  if (cible && mesure && sel.length && !sel.includes(cible)) {
    const B = cible.getBoundingClientRect(), m = mesures(union(sel.map(e => e.getBoundingClientRect())), B);
    html += boite(B, 'outil-contour outil-contour--mesure');
    m.guides.forEach(g => { html += `<div class="outil-mesure outil-mesure--guide" style="left:${g.x * k}px;top:${g.y * k}px;width:${g.w * k}px;height:${g.h * k}px"></div>`; });
    m.traits.forEach(t => {
      html += `<div class="outil-mesure" style="left:${t.x * k}px;top:${t.y * k}px;width:${Math.max(1, t.w * k)}px;height:${Math.max(1, t.h * k)}px"></div>`;
      html += `<p class="outil-mesure__valeur fr-text--xs fr-mb-0" style="left:${(t.x + t.w / 2) * k}px;top:${(t.y + t.h / 2) * k}px">${Math.round(t.v * 10) / 10}</p>`;
    });
  } else if (cible) {
    const r = cible.getBoundingClientRect();
    if (!selection.includes(cible)) html += boite(r, 'outil-contour');
    const haut = r.top * k > 24;
    html += `<p class="outil-etiquette fr-text--xs fr-mb-0" style="left:${Math.max(0, r.left * k)}px;top:${haut ? r.top * k : r.bottom * k}px;transform:translateY(${haut ? '-100%' : '0'})">${esc(nom(cible))} · ${dims(cible)}</p>`;
  }
  calque.innerHTML = `<div class="outil-calque__cadre" style="left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px">${html}</div>`;
}
function majMesure(etat) { if (etat !== mesure) { mesure = etat; if (inspection) dessiner(); } }
/* Le bouton Inspecteur ouvre l'inspecteur et active le mode inspection ; le fermer quitte ce mode */
function basculerInspection(etat, clavier) {
  inspection = etat === undefined ? !inspection : etat;
  $('inspecter').setAttribute('aria-pressed', String(inspection));
  if (!inspection) { survol = null; selection = []; zone = null; fermerInspecteur(); annoncer('Inspecteur fermé'); }
  else {
    ouvrirInspecteur();
    if (clavier) {
      survol = portee(); frame.focus();
      annoncer('Inspecteur ouvert. Flèches haut et bas pour passer au parent ou à l\'enfant, gauche et droite entre éléments voisins, Entrée pour sélectionner, Échap pour quitter.');
    } else annoncer('Inspecteur ouvert. Cliquez sur un élément du prototype.');
  }
  dessiner();
}
function selectionner(el, ajout) {
  if (ajout) selection = selection.includes(el) ? selection.filter(x => x !== el) : selection.concat(el);
  else selection = [el];
  if (!selection.length) return deselectionner();
  rafraichir(); dessiner();
  annoncer(`Sélectionné : ${selection.length > 1 ? selection.length + ' éléments' : typeComplet(el) + ', ' + nom(el)}`);
}
function deselectionner() {
  if (!selection.length && !zone) return;
  selection = []; zone = null;
  rafraichir(); dessiner();
}
$('inspecter').addEventListener('click', e => basculerInspection(undefined, e.detail === 0));
$('insp-fermer').addEventListener('click', () => { basculerInspection(false); $('inspecter').focus(); });
$('insp-agrandir').addEventListener('click', e => {
  const on = inspecteur.classList.toggle('outil-inspecteur--agrandi');
  e.currentTarget.setAttribute('aria-pressed', String(on));
  e.currentTarget.classList.toggle('fr-icon-arrow-up-s-line', !on); e.currentTarget.classList.toggle('fr-icon-arrow-down-s-line', on);
  e.currentTarget.textContent = on ? 'Réduire l\'inspecteur' : 'Agrandir l\'inspecteur';
});

/* Navigation au clavier en mode inspection */
function naviguer(e) {
  const d = doc(), cur = survol && survol.isConnected ? survol : (selection[0] || portee());
  const visible = el => el && el.getClientRects().length;
  let next = null;
  if (e.key === 'ArrowUp') next = cur.parentElement && cur !== d.body ? cur.parentElement : null;
  else if (e.key === 'ArrowDown') next = [...cur.children].find(visible);
  else if (e.key === 'ArrowRight') { next = cur.nextElementSibling; while (next && !visible(next)) next = next.nextElementSibling; }
  else if (e.key === 'ArrowLeft') { next = cur.previousElementSibling; while (next && !visible(next)) next = next.previousElementSibling; }
  else if (e.key === 'Enter') { e.preventDefault(); selectionner(cur, e.shiftKey); return true; }
  else return false;
  e.preventDefault();
  if (next) { survol = next; next.scrollIntoView({ block: 'nearest' }); dessiner(); annoncer(`${typeComplet(next)}, ${nom(next)}, ${dims(next)}`); }
  return true;
}

/* Échap : liste ouverte, puis sélection, puis inspecteur */
function echap() {
  if (listeOuverte()) { fermerListe(true); return true; }
  if (selection.length) { deselectionner(); annoncer('Sélection effacée'); return true; }
  if (inspection) { basculerInspection(false); return true; }
  return false;
}
function clavier(e, dansCadre) {
  if (e.key === 'Alt') { majMesure(true); if (inspection) e.preventDefault(); return; }
  if (e.key === 'Escape') { if (echap()) e.preventDefault(); return; }
  const t = e.target;
  const saisie = t.isContentEditable || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && !['radio', 'checkbox', 'button'].includes(t.type));
  /* @ s'obtient avec une touche de modification sur certains claviers */
  if (e.key === '@' && !saisie) { e.preventDefault(); basculerBarre(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (inspection && dansCadre && naviguer(e)) return;
  if (saisie) return;
  /* Flèche gauche : Retour du prototype, comme le bouton Android (les boutons radio gardent leurs flèches) */
  if (e.key === 'ArrowLeft') {
    if (e.defaultPrevented || e.shiftKey || t.type === 'radio' || (!dansCadre && t !== document.body && !frame.contains(t))) return;
    e.preventDefault(); cmd('back'); return;
  }
  const k = e.key.toLowerCase();
  if (petit() && (k === 'i' || k === 'm')) return; // absents de la barre sur téléphone
  if (k === 'i') { e.preventDefault(); basculerInspection(undefined, true); }
  else if (k === 'r') { e.preventDefault(); recommencer(); }
  else if (k === 'f') { e.preventDefault(); remplir(); }
  else if (k === 'm') { e.preventDefault(); basculerFormat(); }
}
document.addEventListener('keydown', e => clavier(e, false));
document.addEventListener('keyup', e => { if (e.key === 'Alt') majMesure(false); });
window.addEventListener('blur', () => { if (!frame.contains(document.activeElement) && document.activeElement !== frame) majMesure(false); });

/* Écoute de l'iframe (même origine) */
let installe = null;
function installer() {
  const d = doc();
  if (!d || !d.body || installe === d) return;
  installe = d;
  const bloquer = e => { if (!inspection) return; e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); };
  ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'dblclick', 'submit'].forEach(t => d.addEventListener(t, bloquer, true));
  d.addEventListener('click', e => { if (!inspection) return; bloquer(e); selectionner(e.target.nodeType === 1 ? e.target : e.target.parentElement, e.shiftKey); }, true);
  d.addEventListener('mousemove', e => {
    if (!inspection) return;
    const m = e.altKey !== mesure;
    mesure = e.altKey;
    if (survol !== e.target || m) { survol = e.target; dessiner(); }
  }, true);
  d.addEventListener('keyup', e => { if (e.key === 'Alt') majMesure(false); }, true);
  d.addEventListener('mouseleave', () => { if (inspection) { survol = null; dessiner(); } });
  d.addEventListener('keydown', e => clavier(e, true), true);
  d.addEventListener('mousedown', () => fermerListe(false));
  win().addEventListener('scroll', () => dessiner(), true);
  win().addEventListener('resize', () => dessiner());
  let attente = 0;
  new (win().MutationObserver)(() => { cancelAnimationFrame(attente); attente = requestAnimationFrame(() => { majRemplir(); dessiner(); if (!inspecteur.hidden) rafraichir(); }); })
    .observe(d.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  majRemplir();
  formApp = false; majRemplir();
  /* Lien direct vers un parcours (#parcours=…), ou page rechargée pendant un parcours : lu une seule fois,
     quand l'application est chargée dans le cadre (pas sur la page vide qui la précède, la commande serait perdue) */
  const h = location.hash.match(/^#parcours=(.+)$/);
  if (!lienLu && d.querySelector('.screen')) {
    lienLu = true;
    const c = h && decodeURIComponent(h[1]);
    if (c && trouverParcours(c)) setTimeout(() => choisirParcours(DATA.interface, c), 0);
    else if (h) history.replaceState(null, '', location.pathname + location.search);
  }
}
let recharge = false, lienLu = false;
frame.addEventListener('load', () => { if (recharge) { recharge = false; fonduCadre(); } installer(); });
if (doc() && doc().readyState === 'complete') installer();

/* ---------- Lecture des styles : règles, déclarations, tokens ---------- */
/* Les règles sont lues une seule fois : sélecteurs découpés, spécificité, validité, et un index par
   classe, id ou balise du dernier composé du sélecteur (comme un navigateur). Un élément n'est ainsi
   comparé qu'aux quelques règles qui peuvent le viser, au lieu des ~3 000 règles du DSFR. */
let REGLES = null, TOKENS = null, INDEX = null;
const ETATS = /:(hover|active|focus-visible|focus-within|focus)\b/g;
function valide(s) { try { doc().documentElement.matches(s); return true; } catch (e) { return false; } }
/* Clé d'index d'un sélecteur : id, sinon classe, sinon balise du dernier composé, sinon * */
function cle(s) {
  let prof = 0, debut = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') prof++;
    else if (c === ')' || c === ']') prof--;
    else if (!prof && (c === ' ' || c === '>' || c === '+' || c === '~')) debut = i + 1;
  }
  let comp = s.slice(debut).replace(/\[[^\]]*\]/g, '');
  if (comp.includes('\\')) return '*';
  while (/\([^()]*\)/.test(comp)) comp = comp.replace(/\([^()]*\)/g, '');
  comp = comp.replace(/::?[\w-]+/g, '');
  const m = /#([\w-]+)/.exec(comp) || /\.([\w-]+)/.exec(comp);
  if (m) return m[0][0] + m[1];
  const t = /^[a-zA-Z][\w-]*/.exec(comp);
  return t ? t[0].toLowerCase() : '*';
}
function regles() {
  if (REGLES) return REGLES;
  REGLES = []; TOKENS = { clair: new Map(), sombre: new Map() }; INDEX = new Map();
  const parcourir = (liste, src, media) => {
    for (const r of liste) {
      if (r.selectorText !== undefined && r.style) {
        const regle = { r, src, media, ordre: REGLES.length };
        regle.sels = decouper(r.selectorText).map(s => {
          const sans = s.replace(ETATS, '') || '*';
          return { s, sans, sp: specificite(s), ok: valide(s), okSans: sans === s ? null : valide(sans), regle };
        });
        regle.sels.forEach(x => { const k = cle(x.sans); if (!INDEX.has(k)) INDEX.set(k, []); INDEX.get(k).push(x); });
        REGLES.push(regle);
        if (!media && (r.selectorText === ':root' || r.selectorText === ':root[data-fr-theme=dark]' || r.selectorText === ':root[data-fr-theme="dark"]')) {
          const m = r.selectorText === ':root' ? TOKENS.clair : TOKENS.sombre;
          for (const p of r.style) if (p.startsWith('--')) m.set(p, r.style.getPropertyValue(p).trim());
        }
      } else if (r.cssRules) parcourir(r.cssRules, src, r.media ? r.media.mediaText : media);
    }
  };
  [...doc().styleSheets].forEach(s => { try { parcourir(s.cssRules, s.ownerNode && s.ownerNode.id === 'mobilic' ? 'mobilic' : 'dsfr', null); } catch (e) { /* feuille illisible */ } });
  return REGLES;
}
function specificite(sel) {
  const s = sel.replace(/:where\([^()]*\)/g, '').replace(/:(not|is|has)\(([^()]*)\)/g, ' $2');
  const a = (s.match(/#[\w-]+/g) || []).length;
  const b = (s.match(/\.[\w-]+|\[[^\]]+\]|(^|[^:]):[\w-]+/g) || []).length;
  const c = (s.replace(/\[[^\]]+\]/g, '').match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length + (s.match(/::[\w-]+/g) || []).length;
  return a * 10000 + b * 100 + c;
}
const decouper = sel => sel.split(/,(?![^(]*\))/).map(x => x.trim());
/* Résultat des @media, mis en cache pour une largeur de cadre donnée */
let cacheMedia = new Map(), largeurMedia = 0;
function mediaActif(m) {
  const lc = doc().documentElement.clientWidth;
  if (lc !== largeurMedia) { cacheMedia = new Map(); largeurMedia = lc; }
  if (!cacheMedia.has(m)) cacheMedia.set(m, win().matchMedia(m).matches);
  return cacheMedia.get(m);
}
/* Règles qui visent l'élément, dans l'ordre des feuilles de style. avecEtats : en ignorant :hover, :focus…
   toutesMedias : y compris les règles dont le @media ne s'applique pas à la largeur actuelle. */
function correspondances(el, avecEtats, toutesMedias) {
  regles();
  const cles = ['*', el.tagName.toLowerCase()];
  if (el.id) cles.push('#' + el.id);
  for (const c of el.classList) cles.push('.' + c);
  const trouvees = new Map();
  for (const k of cles) for (const x of INDEX.get(k) || []) {
    const { regle } = x;
    if (regle.media && !toutesMedias && !mediaActif(regle.media)) continue;
    if (x.ok && el.matches(x.s)) trouvees.set(regle, Math.max(trouvees.get(regle) ?? -1, x.sp));
    else if (avecEtats && x.okSans && !trouvees.has(regle) && el.matches(x.sans)) trouvees.set(regle, -1);
  }
  return [...trouvees].sort((a, b) => a[0].ordre - b[0].ordre).map(([regle, sp]) => ({ ...regle, sp }));
}
const RACCOURCIS = {
  'background-color': ['background'], 'background-image': ['background'], color: [],
  'border-top-color': ['border-color', 'border-top', 'border'], 'border-top-width': ['border-width', 'border-top', 'border'],
  'border-top-style': ['border-style', 'border-top', 'border'], 'box-shadow': [], 'border-top-left-radius': ['border-radius'],
  'padding-top': ['padding'], 'padding-right': ['padding'], 'padding-bottom': ['padding'], 'padding-left': ['padding'],
  'margin-top': ['margin'], 'margin-right': ['margin'], 'margin-bottom': ['margin'], 'margin-left': ['margin'],
  'font-size': ['font'], 'font-weight': ['font'], 'line-height': ['font'], 'font-family': ['font'],
  width: [], height: [], gap: [], 'row-gap': ['gap'], 'column-gap': ['gap'], opacity: [], filter: [], 'outline-color': ['outline']
};
const HERITEES = ['color', 'font-size', 'font-weight', 'line-height', 'font-family', 'text-align'];
/* Règles qui s'appliquent à un élément, mises en cache pour une largeur de cadre donnée (les @media changent avec elle) */
let cacheCorr = new WeakMap(), largeurCorr = 0;
/* Déclaration gagnante d'une propriété : style en ligne, !important, spécificité puis ordre ; héritage pour le texte. */
function declaration(el, prop, profondeur = 0) {
  const noms = [prop].concat(RACCOURCIS[prop] || []);
  const lire = st => { for (const n of noms) { const v = st.getPropertyValue(n); if (v) return { v: v.trim(), imp: st.getPropertyPriority(n) === 'important', p: n }; } return null; };
  const lc = doc().documentElement.clientWidth;
  if (lc !== largeurCorr) { cacheCorr = new WeakMap(); largeurCorr = lc; }
  if (!cacheCorr.has(el)) cacheCorr.set(el, correspondances(el, false));
  let best = null;
  for (const x of cacheCorr.get(el)) {
    const d = lire(x.r.style); if (!d) continue;
    const score = [d.imp ? 1 : 0, 0, x.sp, x.ordre];
    if (!best || comparer(score, best.score) >= 0) best = { ...d, score, source: x.src, selecteur: x.r.selectorText };
  }
  const inl = lire(el.style);
  if (inl && (!best || inl.imp || !best.imp)) best = { ...inl, score: [inl.imp ? 1 : 0, 1, 0, 0], source: 'inline', selecteur: 'style' };
  if (!best && HERITEES.includes(prop) && el.parentElement && profondeur < 30) {
    const h = declaration(el.parentElement, prop, profondeur + 1);
    return h ? { ...h, herite: h.herite || el.parentElement } : null;
  }
  return best;
}
function comparer(a, b) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }
const tokenDe = v => { const m = /var\((--[\w-]+)/.exec(v || ''); return m ? m[1] : null; };
function chaine(nomTok, theme) {
  regles();
  const res = [], vus = new Set();
  let n = nomTok;
  while (n && !vus.has(n)) {
    vus.add(n);
    const v = theme === 'sombre' ? (TOKENS.sombre.get(n) ?? TOKENS.clair.get(n)) : TOKENS.clair.get(n);
    if (v === undefined) { res.push({ nom: n, introuvable: true }); break; }
    res.push({ nom: n, valeur: v });
    const m = /^var\((--[\w-]+)\)$/.exec(v);
    n = m ? m[1] : null;
  }
  return res;
}
const finale = ch => ch.length && !ch[ch.length - 1].introuvable ? ch[ch.length - 1].valeur : null;
function existe(nomTok, el) { regles(); return TOKENS.clair.has(nomTok) || TOKENS.sombre.has(nomTok) || !!win().getComputedStyle(el).getPropertyValue(nomTok).trim(); }
function hex(v) {
  const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(v || '');
  if (!m) return v;
  if (m[4] !== undefined && m[4] !== '1') return v;
  return '#' + [m[1], m[2], m[3]].map(x => Number(x).toString(16).padStart(2, '0')).join('');
}
/* Taille de texte DSFR qui s'applique : classe fr-text--* ou fr-h*, titre h1-h6, ou taille de base du DSFR (fr-text--md, 1rem sur body) */
function classeTaille(el, profondeur = 0) {
  const d = declaration(el, 'font-size');
  if (!d) return 'fr-text--md';
  if (/^(inherit|unset)$/.test(d.v) && el.parentElement && profondeur < 30) return classeTaille(el.parentElement, profondeur + 1);
  if (d.source !== 'dsfr') return null;
  const cible = d.herite || el;
  for (const s of decouper(d.selecteur)) {
    let ok = false; try { ok = cible.matches(s); } catch (e) { /* sélecteur non pris en charge */ }
    if (!ok) continue;
    const m = /\.fr-(h[1-6]|text--(?:xs|sm|md|lg|xl|lead))(?![\w-])/.exec(s);
    if (m) return 'fr-' + m[1];
    const t = /^(h[1-6])(?![\w-])/.exec(s);
    if (t) return 'fr-' + t[1];
    if (/^(html|body|:root)$/.test(s)) return 'fr-text--md';
  }
  return null;
}
const UTILITAIRE = /^\.fr-(m|p)[trblxy]?-(?:(?:sm|md|lg|xl)-)?n?\d+[vw]?$|^\.fr-text--(xs|sm|lg|lead|bold|regular|heavy)$|^\.fr-h[1-6]$/;

/* ---------- Propriétés ---------- */
const transparent = v => !v || v === 'rgba(0, 0, 0, 0)' || v === 'transparent';
const quatre = (cs, p) => ['top', 'right', 'bottom', 'left'].map(s => parseFloat(cs.getPropertyValue(`${p}-${s}${p === 'border' ? '-width' : ''}`)) || 0);
/* Raccourci CSS sur 4 côtés (1, 2, 3 ou 4 valeurs), comme dans le code : 0 sans unité */
function raccourci(v, f) {
  const t = v.map(x => (Math.abs(x) < 0.01 ? '0' : f(x)));
  if (t.every(x => x === t[0])) return t[0];
  if (t[0] === t[2] && t[1] === t[3]) return `${t[0]} ${t[1]}`;
  if (t[1] === t[3]) return `${t[0]} ${t[1]} ${t[2]}`;
  return t.join(' ');
}
const ecrire4 = v => raccourci(v, px);
function largeurMode(el, cs, axe) {
  const d = declaration(el, axe);
  if (d && !/^(auto|fit-content|max-content|min-content)$/.test(d.v)) return /%$/.test(d.v) && d.v === '100%' ? 'fill' : 'fixed';
  const pcs = el.parentElement ? win().getComputedStyle(el.parentElement) : null;
  const flexP = pcs && /flex/.test(pcs.display), ligne = flexP && !/column/.test(pcs.flexDirection);
  if (axe === 'width') {
    if (/^inline|table-cell/.test(cs.display) || /absolute|fixed/.test(cs.position) || cs.float !== 'none') return 'hug';
    if (flexP) return ligne ? (parseFloat(cs.flexGrow) > 0 ? 'fill' : 'hug') : (/stretch|normal/.test(cs.alignSelf === 'auto' ? pcs.alignItems : cs.alignSelf) ? 'fill' : 'hug');
    return 'fill';
  }
  if (flexP && ((ligne && /stretch|normal/.test(cs.alignSelf === 'auto' ? pcs.alignItems : cs.alignSelf)) || (!ligne && parseFloat(cs.flexGrow) > 0))) return 'fill';
  return 'hug';
}
/* Ombres calculées, avec le token de couleur écrit par l'auteur */
function ombres(el, cs) {
  if (cs.boxShadow === 'none') return [];
  const d = declaration(el, 'box-shadow'), auteur = d ? decouper(d.v) : [];
  return decouper(cs.boxShadow).map((texte, i) => {
    const couleur = (texte.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/i) || [''])[0];
    const [x = 0, y = 0, flou = 0, etendue = 0] = texte.replace(couleur, '').replace('inset', '').trim().split(/\s+/).map(parseFloat);
    return { texte, inset: /\binset\b/.test(texte), couleur, x, y, flou, etendue, token: tokenDe(auteur[i]) };
  });
}
/* Ombre sans flou lue comme une bordure : épaisseur et côté(s) */
function traitOmbre(o) {
  if (!o.x && !o.y) return `${px(Math.abs(o.etendue))}${o.inset ? '' : ' outside'}`;
  const cotes = [];
  if (o.y) cotes.push(`${px(Math.abs(o.y))} ${(o.y > 0) === o.inset ? 'top' : 'bottom'}`);
  if (o.x) cotes.push(`${px(Math.abs(o.x))} ${(o.x > 0) === o.inset ? 'left' : 'right'}`);
  return cotes.join(', ');
}
/* Bordures que le DSFR dessine avec des dégradés d'une seule couleur (linear-gradient(var(--x), var(--x))) */
function borduresDegrade(el) {
  const d = declaration(el, 'background-image');
  if (!d) return [];
  const vus = new Set(), res = [];
  for (const m of d.v.matchAll(/linear-gradient\(\s*(?:[-\d.]+deg\s*,\s*)?var\((--[\w-]+)\)\s*,\s*var\(\1\)\s*\)/g)) {
    if (vus.has(m[1])) continue;
    vus.add(m[1]);
    const v = finale(chaine(m[1], 'clair')) || '';
    res.push({ valeur: hex(v), couleur: v, token: m[1], introuvable: !existe(m[1], el) });
  }
  return res;
}
/* Vraie image de fond (pas une icône ni un dessin interne du DSFR, comme --data-uri-svg) */
function fondImage(el, cs) {
  const m = /url\("?([^")]+)"?\)/.exec(cs.backgroundImage);
  if (!m || /^data:image\/svg/.test(m[1])) return null;
  return m[1].length > 60 ? m[1].slice(0, 60) + '…' : m[1];
}
/* Une ligne : libellé, valeur, et éventuellement token ou classe DSFR qui la porte. */
function ligne(groupe, label, valeur, opts = {}) { return { groupe, label, valeur: String(valeur), ...opts }; }
function avecToken(el, prop, valeur) {
  const d = declaration(el, prop);
  if (!d) return { valeur };
  const t = tokenDe(d.v);
  if (t) return { valeur, token: t, introuvable: !existe(t, el) };
  const c = classeUtilitaire(el, d);
  return c ? { valeur, classe: c } : { valeur };
}
/* Classe utilitaire DSFR qui porte une déclaration ; le DSFR regroupe ses sélecteurs (.fr-mb-3v,.fr-my-3v) */
function classeUtilitaire(el, d) {
  if (!d || d.source !== 'dsfr') return null;
  const s = decouper(d.selecteur).find(x => UTILITAIRE.test(x) && (() => { try { return el.matches(x); } catch (e) { return false; } })());
  return s ? s.slice(1) : null;
}
/* Unités : le DSFR travaille en rem (1 rem = 16 px). Le px reste pour les traits fins et les mesures du rendu. */
const rem = v => `${Math.round(v / 16 * 1000) / 1000}rem`;
const rem4 = v => raccourci(v, rem);
const remDe = v => /^-?[\d.]+px$/.test(v) ? rem(parseFloat(v)) : v;
/* Échelle d'espacement du DSFR : multiples de 1v (0,25 rem), jusqu'à 32v (8 rem) */
const horsEchelle = v => v.some(x => Math.abs(x) > 128 || Math.abs(x / 4 - Math.round(x / 4)) > 0.01);
const HORS_ECHELLE = 'Off DSFR scale', VERS_GAP = 'Use gap on parent';
/* Classes utilitaires DSFR (fr-p-*, fr-mb-*…) qui portent un padding ou une marge */
function classesEspacement(el, prop) {
  const noms = new Set();
  ['top', 'right', 'bottom', 'left'].forEach(c => { const n = classeUtilitaire(el, declaration(el, `${prop}-${c}`)); if (n && /^fr-[mp]/.test(n)) noms.add(n); });
  return [...noms].map(n => ({ texte: n, actif: true, copiable: true }));
}
/* Marge qui espace des enfants de flex ou de grille : l'espace devrait être un gap sur le parent.
   Les marges de texte que le DSFR pose lui-même (--text-spacing, --title-spacing) ne comptent pas. */
function margeEntreFreres(el, cs, pcs) {
  if (!pcs || !/flex|grid/.test(pcs.display)) return false;
  const freres = [...el.parentElement.children].filter(x => x !== el && x.getClientRects().length);
  if (!freres.length) return false;
  const col = /grid/.test(pcs.display) || /column/.test(pcs.flexDirection);
  return (col ? ['top', 'bottom'] : ['left', 'right']).some(c => {
    if (!parseFloat(cs.getPropertyValue(`margin-${c}`))) return false;
    const d = declaration(el, `margin-${c}`);
    return d && (d.source !== 'dsfr' || classeUtilitaire(el, d));
  });
}
/* Schéma 3 × 3 de l'alignement des enfants, comme dans Figma */
function schemaAlignement(principal, secondaire, colonne) {
  const pos = v => /^(flex-)?start$|^normal$|^left$|baseline/.test(v) ? [0] : /center/.test(v) ? [1] : /^(flex-)?end$|^right$/.test(v) ? [2] : [0, 1, 2];
  const pm = pos(principal), ps = pos(secondaire === 'normal' ? 'stretch' : secondaire);
  let cases = '';
  for (let rangee = 0; rangee < 3; rangee++) for (let col = 0; col < 3; col++) {
    const [m, c] = colonne ? [rangee, col] : [col, rangee];
    cases += `<span${pm.includes(m) && ps.includes(c) ? ' class="outil-alignement__actif"' : ''}></span>`;
  }
  return `<span class="outil-alignement fr-mb-1v" aria-hidden="true">${cases}</span>`;
}
/* Paliers du DSFR : xs < 576 px ≤ sm < 768 px ≤ md < 992 px ≤ lg < 1248 px ≤ xl */
const PALIERS = [['xs', 0], ['sm', 576], ['md', 768], ['lg', 992], ['xl', 1248]];
const rangPalier = n => PALIERS.findIndex(x => x[0] === n);
function palier() { const w = doc().documentElement.clientWidth; return PALIERS.filter(x => w >= x[1]).pop()[0]; }
function responsive(el) {
  const out = [], actuel = rangPalier(palier());
  const familles = new Map();
  for (const c of el.classList) {
    const m = /^(fr-[a-z-]+?)-(sm|md|lg|xl)(?:-[\w-]+)?$/.exec(c);
    if (m && !familles.has(m[1])) familles.set(m[1], [...el.classList].filter(x => x === m[1] || x.startsWith(m[1] + '-')));
  }
  familles.forEach((membres, base) => {
    const avec = membres.map(c => { const m = new RegExp(`^${base}-(sm|md|lg|xl)(?:-|$)`).exec(c); return { c, rang: rangPalier(m ? m[1] : 'xs') }; }).sort((a, b) => a.rang - b.rang);
    const actif = avec.filter(x => x.rang <= actuel).pop();
    out.push(ligne('Responsive', base, membres.join(' '), { items: avec.map(x => ({ texte: `${x.c}`, actif: x === actif, copiable: true })) }));
  });
  /* Règles propres à Mobilic qui dépendent de la largeur */
  const medias = new Set();
  correspondances(el, false, true).forEach(x => { if (x.src === 'mobilic' && x.media) medias.add(x.media); });
  if (medias.size) out.push(ligne('Responsive', 'Mobilic @media', [...medias].join(' '), { items: [...medias].map(m => ({ texte: `@media ${m}`, actif: mediaActif(m) })) }));
  if (out.length) { const p = palier(), seuil = PALIERS.find(x => x[0] === p)[1]; out.unshift(ligne('Responsive', 'breakpoint', seuil ? `${p} · ≥ ${seuil}px` : `${p} · < 576px`)); }
  return out;
}
function proprietes(el) {
  const W = win(), cs = W.getComputedStyle(el), r = el.getBoundingClientRect();
  const out = [];
  const p = el.parentElement, pcs = p ? W.getComputedStyle(p) : null;
  // Mise en page : comment l'élément organise ses enfants
  const flex = /flex/.test(cs.display), grille = /grid/.test(cs.display);
  if (flex || grille) {
    const colonne = flex && /column/.test(cs.flexDirection);
    const nbCol = grille ? cs.gridTemplateColumns.split(/\s+(?![^(]*\))/).filter(Boolean).length : 0;
    out.push(ligne('Mise en page', 'display', cs.display));
    if (flex) out.push(ligne('Mise en page', 'flex-direction', cs.flexDirection));
    if (grille) out.push(ligne('Mise en page', 'grid-template-columns', cs.gridTemplateColumns.split(/\s+(?![^(]*\))/).filter(Boolean).map(remDe).join(' ') + ` (${nbCol})`));
    if (flex && cs.flexWrap !== 'nowrap') out.push(ligne('Mise en page', 'flex-wrap', cs.flexWrap));
    const [j, a] = grille ? [cs.justifyItems, cs.alignItems] : [cs.justifyContent, cs.alignItems];
    const lj = grille ? 'justify-items' : 'justify-content';
    out.push(ligne('Mise en page', 'alignment', `${j} ${a}`, { schema: schemaAlignement(j, a, colonne), valeurs: [`${lj}: ${j}`, `align-items: ${a}`] }));
    const gaps = grille ? [parseFloat(cs.rowGap) || 0, parseFloat(cs.columnGap) || 0] : [(colonne ? parseFloat(cs.rowGap) : parseFloat(cs.columnGap)) || 0];
    if (gaps.some(Boolean)) out.push(ligne('Mise en page', 'gap', grille && gaps[0] !== gaps[1] ? `${rem(gaps[0])} ${rem(gaps[1])}` : rem(gaps.find(Boolean)), { zone: 'gap', badge: horsEchelle(gaps) ? HORS_ECHELLE : '' }));
  }
  // Dimensions : comportement, contraintes, comportement dans un flex ou une grille
  const lm = largeurMode(el, cs, 'width'), hm = largeurMode(el, cs, 'height');
  out.push(ligne('Dimensions', 'width', `${lm} · ${px(r.width)}`));
  out.push(ligne('Dimensions', 'height', `${hm} · ${px(r.height)}`));
  [['min-width', 'min-width'], ['max-width', 'max-width'], ['min-height', 'min-height'], ['max-height', 'max-height']].forEach(([prop, label]) => {
    const v = cs.getPropertyValue(prop);
    if (!/^(auto|none|0px)$/.test(v)) out.push(ligne('Dimensions', label, remDe(v)));
  });
  if (pcs && /flex/.test(pcs.display)) {
    if (cs.flexGrow !== '0' || cs.flexShrink !== '1' || cs.flexBasis !== 'auto') out.push(ligne('Dimensions', 'flex', `${cs.flexGrow} ${cs.flexShrink} ${remDe(cs.flexBasis)}`));
    if (cs.alignSelf !== 'auto') out.push(ligne('Dimensions', 'align-self', cs.alignSelf));
  }
  if (pcs && /grid/.test(pcs.display)) {
    if (cs.gridColumnStart !== 'auto' || cs.gridColumnEnd !== 'auto') out.push(ligne('Dimensions', 'grid-column', `${cs.gridColumnStart} / ${cs.gridColumnEnd}`));
    if (cs.gridRowStart !== 'auto' || cs.gridRowEnd !== 'auto') out.push(ligne('Dimensions', 'grid-row', `${cs.gridRowStart} / ${cs.gridRowEnd}`));
  }
  // Espacements : classe DSFR d'abord, puis la valeur en rem
  ['padding', 'margin'].forEach(prop => {
    const v = quatre(cs, prop);
    if (!v.some(Boolean)) return;
    const cl = classesEspacement(el, prop), tok = avecToken(el, prop === 'padding' ? 'padding-top' : 'margin-bottom', rem4(v));
    out.push(ligne('Espacements', prop, rem4(v), { zone: prop, token: tok.token, introuvable: tok.introuvable, items: cl,
      badge: !cl.length && horsEchelle(v) ? HORS_ECHELLE : prop === 'margin' && margeEntreFreres(el, cs, pcs) ? VERS_GAP : '' }));
  });
  responsive(el).forEach(x => out.push(x));
  // Position : seulement si l'élément sort du flux normal
  if (/absolute|fixed|sticky/.test(cs.position)) {
    out.push(ligne('Position', 'position', cs.position));
    ['top', 'right', 'bottom', 'left'].forEach(pp => { if (cs.getPropertyValue(pp) !== 'auto') out.push(ligne('Position', pp, remDe(cs.getPropertyValue(pp)))); });
    if (cs.zIndex !== 'auto') out.push(ligne('Position', 'z-index', cs.zIndex));
  }
  // Style : fond, bordures, rayon, ombres, opacité, filtre
  if (!transparent(cs.backgroundColor)) out.push(ligne('Style', 'background-color', hex(cs.backgroundColor), { couleur: cs.backgroundColor, ...avecToken(el, 'background-color', hex(cs.backgroundColor)) }));
  const bordures = [];
  const bw = quatre(cs, 'border');
  if (bw.some(Boolean)) bordures.push({ valeur: ecrire4(bw) + ` ${cs.borderTopStyle}`, couleur: cs.borderTopColor, ...avecToken(el, 'border-top-color', hex(cs.borderTopColor)) });
  const ombresPortees = [];
  ombres(el, cs).forEach(o => {
    if (transparent(o.couleur)) return;
    const t = o.token ? { token: o.token, introuvable: !existe(o.token, el) } : {};
    /* Le DSFR dessine la plupart de ses bordures avec des ombres sans flou : ce sont des bordures */
    if (!o.flou) bordures.push({ valeur: traitOmbre(o), couleur: o.couleur, ...t });
    else ombresPortees.push({ valeur: o.texte, couleur: o.couleur, ...t });
  });
  borduresDegrade(el).forEach(b => bordures.push(b));
  bordures.forEach((b, i) => out.push(ligne('Style', bordures.length > 1 ? `border ${i + 1}` : 'border', b.valeur, { ...b, valeur: b.valeur })));
  if (fondImage(el, cs)) out.push(ligne('Style', 'background-image', fondImage(el, cs)));
  const rad = ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map(c => parseFloat(cs.getPropertyValue(`border-${c}-radius`)) || 0);
  if (rad.some(Boolean)) out.push(ligne('Style', 'border-radius', rem4(rad)));
  ombresPortees.forEach((o, i) => out.push(ligne('Style', ombresPortees.length > 1 ? `box-shadow ${i + 1}` : 'box-shadow', o.valeur, o)));
  if (parseFloat(cs.opacity) < 1) out.push(ligne('Style', 'opacity', cs.opacity));
  if (cs.filter !== 'none') out.push(ligne('Style', 'filter', cs.filter));
  // Texte : dès que l'élément contient du texte (le sien ou celui de ses enfants)
  const aTexte = !!el.textContent.trim() || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName);
  if (aTexte) {
    out.push(ligne('Texte', 'font-family', cs.fontFamily.split(',')[0].replace(/"/g, '')));
    /* Classe DSFR de taille si elle s'applique, puis la valeur en rem ; hors DSFR, la valeur seule */
    const tok = avecToken(el, 'font-size', rem(parseFloat(cs.fontSize)));
    out.push(ligne('Texte', 'font-size', rem(parseFloat(cs.fontSize)), { ...tok, classe: classeTaille(el) || tok.classe }));
    out.push(ligne('Texte', 'line-height', cs.lineHeight === 'normal' ? 'normal' : rem(parseFloat(cs.lineHeight))));
    out.push(ligne('Texte', 'font-weight', cs.fontWeight));
    out.push(ligne('Texte', 'color', hex(cs.color), { couleur: cs.color, ...avecToken(el, 'color', hex(cs.color)) }));
    if (cs.textAlign !== 'start' && cs.textAlign !== 'left') out.push(ligne('Texte', 'text-align', cs.textAlign));
  }
  return out;
}
const GROUPES = ['Mise en page', 'Dimensions', 'Espacements', 'Responsive', 'Position', 'Style', 'Texte'];
function fusion(listes) {
  if (listes.length === 1) return listes[0];
  const cles = [];
  listes.forEach(l => l.forEach(x => { const k = x.groupe + '|' + x.label; if (!cles.includes(k)) cles.push(k); }));
  return cles.map(k => {
    const xs = listes.map(l => l.find(x => x.groupe + '|' + x.label === k));
    const sig = x => x ? `${x.token || ''}|${x.valeur}` : '∅';
    const pareil = xs.every(x => sig(x) === sig(xs[0]));
    const [groupe, label] = k.split('|');
    return pareil ? { ...xs[0], mention: '', zone: null } : { groupe, label, valeur: 'mixed', mixte: true };
  });
}
/* Hiérarchie commune aux quatre onglets : sections séparées par un trait, titre fr-text--sm gras, action éventuelle à droite du titre */
function titreSection(titre, action = '', code = false) {
  return `<div class="outil-groupe__tete fr-mb-1w"><h3 class="fr-text--sm fr-text--bold fr-mb-0">${esc(titre)}</h3>${action}</div>`;
}
const section = (titre, corps, action = '', code = false) => `<section class="outil-groupe fr-pt-1w fr-pb-1w">${titreSection(titre, action, code)}${corps}</section>`;
/* En-tête de l'élément, au-dessus des onglets : type, origine, lien Storybook DSFR, nom de l'élément */
function rendreElement(els) {
  const z = $('insp-element');
  if (els.length > 1) { z.innerHTML = `<h3 class="fr-h6 fr-mb-0">${els.length} éléments</h3><p class="fr-text--xs fr-mb-0 outil-mention">Sélection multiple</p>`; return; }
  const id = identite(els[0]), sb = lienStorybook(id);
  z.innerHTML = `<div class="outil-element__titre"><h3 class="fr-h6 fr-mb-0">${esc(id.type)}</h3>`
    + (id.origine ? `<span class="fr-badge fr-badge--sm fr-badge--no-icon fr-badge--blue-france">Composant ${id.origine}</span>` : '')
    + (sb ? `<button type="button" class="fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-external-link-line" data-lien="${esc(sb)}" title="Ouvrir ${esc(id.type)} dans le Storybook du DSFR (nouvel onglet)">Ouvrir ${esc(id.type)} dans le Storybook du DSFR</button>` : '')
    + `</div><p class="fr-text--xs fr-mb-0 outil-mention outil-element__nom">${esc(nom(els[0]))}${els[0].id ? ' #' + esc(els[0].id) : ''}</p>`;
}
$('insp-element').addEventListener('click', e => { const b = e.target.closest('[data-lien]'); if (b) window.open(b.dataset.lien, '_blank', 'noopener'); });
/* Valeur non copiable (seuls les tokens et les classes se copient) */
function texteValeur(texte, cls = '', avant = '') {
  return `<span class="outil-valeur outil-valeur--fixe fr-text--sm fr-mb-0 ${cls}">${avant}<span>${esc(texte)}</span></span>`;
}
function boutonValeur(texte, copie, cls = '', avant = '') {
  return `<button type="button" class="outil-valeur fr-text--sm fr-mb-0 ${cls}" data-copie="${esc(copie)}" title="Copier ${esc(copie)}">${avant}<span>${esc(texte)}</span></button>`;
}
function rendreProprietes() {
  const els = selection.filter(x => x.isConnected);
  if (!els.length) { $('panneau-proprietes').innerHTML = '<p class="fr-text--sm fr-mb-0">Sélectionnez un élément pour voir ses propriétés</p>'; return; }
  const lignes = fusion(els.map(proprietes));
  let html = '';
  GROUPES.forEach(g => {
    const ls = lignes.filter(x => x.groupe === g);
    if (!ls.length) return;
    html += `<section class="outil-groupe fr-pt-1w fr-pb-1w">${titreSection(g)}`;
    ls.forEach(x => {
      const pastille = x.couleur ? `<span class="outil-pastille" style="background-color:${esc(x.couleur)}"></span>` : '';
      let v = '';
      if (x.mixte) v = `<span class="fr-text--sm fr-mb-0 outil-mention">mixed</span>`;
      else {
        if (x.token) v += boutonValeur(x.token, `var(${x.token})`, 'outil-valeur--token', pastille);
        if (x.classe) v += boutonValeur(x.classe, x.classe, 'outil-valeur--token');
        /* Liste de classes ou de règles : celle qui s'applique en bleu, les autres en gris */
        (x.items || []).forEach(it => { v += it.copiable ? boutonValeur(it.texte, it.texte, it.actif ? 'outil-valeur--token' : 'outil-mention') : texteValeur(it.texte, it.actif ? 'outil-valeur--token' : 'outil-mention'); });
        if (x.schema) v += x.schema;
        if (x.valeurs) x.valeurs.forEach(t => { v += texteValeur(t); });
        else if (x.valeur && !(x.items && x.items.length && !x.zone)) v += texteValeur(x.valeur, x.token || x.classe || (x.items && x.items.length) ? 'outil-mention' : '', x.token ? '' : pastille);
        if (x.introuvable) v += '<p class="fr-text--xs fr-mb-0 outil-mention">Variable introuvable, valeur d\'origine affichée</p>';
        if (x.badge) v += `<span class="fr-badge fr-badge--sm fr-badge--no-icon fr-badge--warning fr-mt-1v">${esc(x.badge)}</span>`;
      }
      html += `<div class="outil-prop fr-mb-1w"${x.zone ? ` data-zone="${x.zone}"` : ''}><p class="fr-text--sm fr-mb-0">${esc(x.label)}</p><div class="outil-prop__valeurs">${v}</div></div>`;
    });
    html += '</section>';
  });
  $('panneau-proprietes').innerHTML = html;
}
/* Mise en évidence des espacements dans le prototype */
function zones(el, type) {
  const cs = win().getComputedStyle(el), r = el.getBoundingClientRect();
  const R = (left, top, width, height) => ({ left, top, width, height });
  if (type === 'padding' || type === 'margin') {
    const b = quatre(cs, 'border'), v = quatre(cs, type);
    const o = type === 'padding' ? { l: r.left + b[3], t: r.top + b[0], w: r.width - b[1] - b[3], h: r.height - b[0] - b[2] }
      : { l: r.left - v[3], t: r.top - v[0], w: r.width + v[1] + v[3], h: r.height + v[0] + v[2] };
    return [R(o.l, o.t, o.w, v[0]), R(o.l, o.t + o.h - v[2], o.w, v[2]), R(o.l, o.t + v[0], v[3], o.h - v[0] - v[2]), R(o.l + o.w - v[1], o.t + v[0], v[1], o.h - v[0] - v[2])].filter(x => x.width > 0 && x.height > 0);
  }
  const enfants = [...el.children].filter(c => c.getClientRects().length).map(c => c.getBoundingClientRect());
  const col = /column/.test(cs.flexDirection);
  const res = [];
  for (let i = 1; i < enfants.length; i++) {
    const a = enfants[i - 1], b = enfants[i];
    if (col && b.top > a.bottom) res.push(R(r.left, a.bottom, r.width, b.top - a.bottom));
    else if (!col && b.left > a.right) res.push(R(a.right, Math.min(a.top, b.top), b.left - a.right, Math.max(a.bottom, b.bottom) - Math.min(a.top, b.top)));
  }
  return res;
}
const panneauProps = $('panneau-proprietes');
const montrerZone = e => { const z = e.target.closest('[data-zone]'); const nz = z && selection.length === 1 ? zones(selection[0], z.dataset.zone) : null; if (nz !== zone) { zone = nz; dessiner(); } };
panneauProps.addEventListener('mouseover', montrerZone); panneauProps.addEventListener('focusin', montrerZone);
panneauProps.addEventListener('mouseleave', () => { zone = null; dessiner(); });

/* Copie d'une valeur ou du code */
function copier(texte, bouton) {
  const fin = () => {
    annoncer('Copié');
    const span = bouton.querySelector('span:last-child') || bouton, avant = span.textContent;
    if (bouton.dataset.copieEnCours) return;
    bouton.dataset.copieEnCours = '1'; span.textContent = 'Copié';
    setTimeout(() => { span.textContent = avant; delete bouton.dataset.copieEnCours; }, 1200);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(fin, () => { secours(texte); fin(); });
  else { secours(texte); fin(); }
}
function secours(texte) { const t = document.createElement('textarea'); t.value = texte; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { /* rien */ } t.remove(); }
inspecteur.addEventListener('click', e => { const b = e.target.closest('[data-copie]'); if (b) copier(b.dataset.copie, b); });

/* ---------- Tokens ---------- */
const PROPS_TOKENS = [['background-color', 'background-color'], ['color', 'color'], ['border-top-color', 'border-color'], ['box-shadow', 'box-shadow'], ['background-image', 'background-image'], ['outline-color', 'outline-color']];
function rendreTokens() {
  const el = selection.find(x => x.isConnected);
  if (!el) { $('panneau-tokens').innerHTML = '<p class="fr-text--sm fr-mb-0">Sélectionnez un élément pour voir ses tokens</p>'; return; }
  const cs = win().getComputedStyle(el);
  let html = selection.length > 1 ? '<p class="fr-text--xs fr-mb-2w outil-mention">Premier élément de la sélection.</p>' : '';
  let k = 0;
  PROPS_TOKENS.forEach(([prop, label]) => {
    const calc = cs.getPropertyValue(prop);
    if (prop === 'background-image' ? calc === 'none' : prop === 'box-shadow' ? calc === 'none' : prop === 'border-top-color' ? !parseFloat(cs.borderTopWidth) : prop === 'outline-color' ? cs.outlineStyle === 'none' : transparent(calc)) return;
    const d = declaration(el, prop);
    const toks = d ? [...d.v.matchAll(/var\((--[\w-]+)/g)].map(m => m[1]) : [];
    html += `<section class="outil-groupe fr-pt-1w fr-pb-1w">${titreSection(label, '', true)}`;
    if (!toks.length) {
      html += texteValeur(hex(calc), '', prop.includes('color') ? `<span class="outil-pastille" style="background-color:${esc(calc)}"></span>` : '');
      html += '<p class="fr-text--xs fr-mb-0 outil-mention">Valeur fixe, aucune variable liée</p>';
    }
    toks.forEach(t => {
      if (!existe(t, el)) {
        html += texteValeur(hex(calc)) + `<p class="fr-text--xs fr-mb-0 outil-mention">Variable introuvable, valeur d'origine affichée (${esc(t)})</p>`;
        return;
      }
      const cl = chaine(t, 'clair'), fc = finale(cl) || '';
      const id = `chaine-${k++}`;
      html += `<div class="fr-mb-1w">${boutonValeur(t, `var(${t})`, 'outil-valeur--token', fc && !/var\(/.test(fc) ? `<span class="outil-pastille" style="background-color:${esc(fc)}"></span>` : '')}`
        + texteValeur(fc, 'outil-mention');
      if (cl.length > 1) {
        const ligneCh = ch => ch.map(x => esc(x.nom)).join(' → ') + (finale(ch) ? ' → ' + esc(finale(ch)) : '');
        html += `<button type="button" class="fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-btn--icon-left fr-icon-arrow-down-s-line" aria-expanded="false" aria-controls="${id}" data-chaine>Afficher la chaîne d'alias</button>`
          + `<div id="${id}" hidden><p class="outil-chaine fr-text--xs fr-mb-0">${ligneCh(cl)}</p></div>`;
      }
      html += '</div>';
    });
    html += '</section>';
  });
  if (!k && !/<section/.test(html)) html += '<p class="fr-text--sm fr-mb-0">Aucune couleur ni ombre sur cet élément.</p>';
  $('panneau-tokens').innerHTML = html;
}
$('panneau-tokens').addEventListener('click', e => {
  const b = e.target.closest('[data-chaine]'); if (!b) return;
  const on = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', String(on)); $(b.getAttribute('aria-controls')).hidden = !on;
  b.textContent = on ? 'Masquer la chaîne d\'alias' : 'Afficher la chaîne d\'alias';
  b.classList.toggle('fr-icon-arrow-down-s-line', !on); b.classList.toggle('fr-icon-arrow-up-s-line', on);
});

/* ---------- Code : React (JSX) et CSS propre à Mobilic ---------- */
let langage = local.lire('langage', 'react');
if (!['react', 'css'].includes(langage)) langage = 'react';
const ATTRS = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', inputmode: 'inputMode', autocomplete: 'autoComplete', colspan: 'colSpan', rowspan: 'rowSpan', srcset: 'srcSet', viewbox: 'viewBox', 'stroke-width': 'strokeWidth', 'stroke-linejoin': 'strokeLinejoin' };
const VIDES = ['input', 'img', 'br', 'hr', 'meta', 'link', 'source'];
const BOOLEENS = ['disabled', 'required', 'hidden', 'checked', 'selected', 'readonly', 'multiple'];
function jsx(el, niveau, nonSupporte) {
  const ind = '  '.repeat(niveau), tag = el.tagName.toLowerCase();
  const attrs = [];
  for (const a of el.attributes) {
    if (/^on/.test(a.name)) { nonSupporte.add(`${a.name} (gestionnaire en ligne, à remplacer par une prop ${a.name.replace(/^on(.)/, (m, c) => 'on' + c.toUpperCase())})`); continue; }
    const n = ATTRS[a.name] || a.name;
    if (a.name === 'style') {
      const o = [...el.style].map(p => `${p.replace(/-([a-z])/g, (m, c) => c.toUpperCase())}: '${el.style.getPropertyValue(p).replace(/'/g, "\\'")}'`).join(', ');
      attrs.push(`style={{ ${o} }}`);
    } else if (BOOLEENS.includes(a.name) && (a.value === '' || a.value === a.name)) attrs.push(a.name === 'readonly' ? 'readOnly' : a.name === 'checked' ? 'defaultChecked' : a.name === 'selected' ? 'selected' : n);
    else attrs.push(`${n}="${(a.value.length > 60 && /^data:/.test(a.value) ? a.value.slice(0, 40) + '…' : a.value).replace(/"/g, '&quot;')}"`);
  }
  const ouvre = `${ind}<${tag}${attrs.length ? ' ' + attrs.join(' ') : ''}`;
  const enfants = [...el.childNodes].filter(n => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
  if (VIDES.includes(tag) || !enfants.length) return ouvre + ' />';
  if (enfants.length === 1 && enfants[0].nodeType === 3) return `${ouvre}>${texteJsx(enfants[0].textContent)}</${tag}>`;
  if (niveau >= 4) return `${ouvre}>{/* … */}</${tag}>`;
  const lignes = enfants.slice(0, 12).map(n => n.nodeType === 3 ? ind + '  ' + texteJsx(n.textContent) : jsx(n, niveau + 1, nonSupporte));
  if (enfants.length > 12) lignes.push(`${ind}  {/* … ${enfants.length - 12} autres éléments */}`);
  return `${ouvre}>\n${lignes.join('\n')}\n${ind}</${tag}>`;
}
const texteJsx = t => t.trim().replace(/\s+/g, ' ').replace(/[{}<>]/g, c => `{'${c}'}`);
const DEFAUTS = { opacity: ['1'], transform: ['none', 'rotate(0)', 'rotate(0deg)'], rotate: ['0', '0deg', 'none'] };
function cssPropre(el) {
  const rs = correspondances(el, true).filter(x => x.src === 'mobilic');
  const blocs = rs.map(({ r, media }) => {
    const decl = [...r.style].length ? r.style.cssText.split(/;\s*/).filter(Boolean) : [];
    const garde = decl.filter(d => { const [p, ...v] = d.split(':'); return !(DEFAUTS[p.trim()] || []).includes(v.join(':').trim()); });
    if (!garde.length) return '';
    const corps = `${decouper(r.selectorText).join(',\n')} {\n${garde.map(d => '  ' + d.trim() + ';').join('\n')}\n}`;
    return media ? `@media ${media} {\n${corps.replace(/^/gm, '  ')}\n}` : corps;
  }).filter(Boolean);
  const inl = el.getAttribute('style');
  if (inl) blocs.push(`/* Style en ligne */\n${el.tagName.toLowerCase()} {\n${inl.split(/;\s*/).filter(Boolean).filter(d => { const [p, ...v] = d.split(':'); return !(DEFAUTS[p.trim()] || []).includes(v.join(':').trim()); }).map(d => '  ' + d.trim() + ';').join('\n')}\n}`);
  if (!blocs.length) return `/* Aucun style propre à Mobilic : l'élément utilise uniquement les classes DSFR. */\n/* Classes : ${[...el.classList].join(' ') || 'aucune'} */`;
  return blocs.join('\n\n');
}
function code(el) {
  if (langage === 'css') return cssPropre(el);
  const ns = new Set(), corps = jsx(el, 0, ns), id = identite(el);
  const tete = [];
  if (id.react) tete.push(`// Composant react-dsfr équivalent : <${id.react} />`);
  ns.forEach(x => tete.push(`// Non supporté en React : ${x}`));
  return (tete.length ? tete.join('\n') + '\n' : '') + corps;
}
function rendreCode() {
  const els = selection.filter(x => x.isConnected);
  if (!els.length) { $('panneau-code').innerHTML = '<p class="fr-text--sm fr-mb-0">Sélectionnez un élément pour voir son code</p>'; return; }
  const texte = els.map(code).join('\n\n');
  $('panneau-code').innerHTML = section('Langage', `<fieldset class="fr-segmented fr-segmented--sm fr-segmented--no-legend fr-mb-1w"><legend class="fr-segmented__legend">Langage</legend><div class="fr-segmented__elements">
      <div class="fr-segmented__element"><input value="react" type="radio" id="lang-react" name="langage"${langage === 'react' ? ' checked' : ''}><label class="fr-label" for="lang-react">React</label></div>
      <div class="fr-segmented__element"><input value="css" type="radio" id="lang-css" name="langage"${langage === 'css' ? ' checked' : ''}><label class="fr-label" for="lang-css">CSS</label></div>
    </div></fieldset>`)
    + section('Code', `<pre class="outil-code fr-text--xs fr-mb-1w"><code>${esc(texte)}</code></pre>`, `<button type="button" class="fr-btn fr-btn--secondary fr-btn--sm" data-copie="${esc(texte)}"><span>Copier</span></button>`);
}
$('panneau-code').addEventListener('change', e => { if (e.target.name === 'langage') { langage = e.target.value; local.ecrire('langage', langage); rendreCode(); $('lang-' + langage).focus(); } });

/* ---------- Assets ---------- */
let assetFormat = 'png', assetEchelle = 1;
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'asset';
function visibleEl(el) {
  const cs = win().getComputedStyle(el), r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0;
}
function assets(el) {
  const res = [];
  [el, ...el.querySelectorAll('*')].forEach(n => {
    if (!visibleEl(n)) return;
    const tag = n.tagName.toLowerCase(), r = n.getBoundingClientRect();
    if (tag === 'img' && n.currentSrc) res.push({ nom: slug(n.alt || 'image'), raster: n.currentSrc, w: r.width, h: r.height, fond: fondDe(n) });
    else if (tag === 'svg') res.push({ nom: slug(n.getAttribute('aria-label') || nom(n.parentElement) || 'svg'), svg: n.outerHTML, w: r.width, h: r.height, fond: fondDe(n), couleur: win().getComputedStyle(n).color });
    const icone = [...n.classList].find(c => c.startsWith('fr-icon-'));
    if (icone) {
      for (const pseudo of ['::before', '::after']) {
        const ps = win().getComputedStyle(n, pseudo), m = (ps.maskImage && ps.maskImage !== 'none' ? ps.maskImage : ps.webkitMaskImage) || '';
        const b64 = /url\("?data:image\/svg\+xml;base64,([^")]+)/.exec(m);
        if (!b64 || ps.display === 'none') continue;
        const w = parseFloat(ps.width) || 24, h = parseFloat(ps.height) || 24;
        res.push({ nom: icone, svg: atob(b64[1]), w, h, couleur: ps.backgroundColor, fond: fondDe(n) });
        break;
      }
    }
  });
  return res;
}
function fondDe(n) { for (let x = n; x; x = x.parentElement) { const b = win().getComputedStyle(x).backgroundColor; if (!transparent(b)) return b; } return win().getComputedStyle(doc().body).backgroundColor; }
function svgTexte(a) {
  if (a.raster) return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${a.w}" height="${a.h}" viewBox="0 0 ${a.w} ${a.h}"><image width="${a.w}" height="${a.h}" href="${a.raster}" xlink:href="${a.raster}"/></svg>`;
  const d = new DOMParser().parseFromString(a.svg, 'image/svg+xml').documentElement;
  d.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); d.setAttribute('width', a.w); d.setAttribute('height', a.h);
  if (!d.getAttribute('viewBox')) d.setAttribute('viewBox', `0 0 ${a.w} ${a.h}`);
  if (a.couleur && !transparent(a.couleur)) { d.setAttribute('fill', hex(a.couleur)); d.setAttribute('color', hex(a.couleur)); }
  return new XMLSerializer().serializeToString(d);
}
async function rendre(a, fmt, k) {
  const svg = svgTexte(a);
  if (fmt === 'svg') return new Blob([svg], { type: 'image/svg+xml' });
  const img = new Image();
  img.src = a.raster || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(a.w * k)); c.height = Math.max(1, Math.round(a.h * k));
  const g = c.getContext('2d');
  if (fmt === 'jpg') { g.fillStyle = a.fond; g.fillRect(0, 0, c.width, c.height); }
  g.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, fmt === 'jpg' ? 'image/jpeg' : 'image/png', 0.92));
}
function nomsFichiers(liste) {
  const vus = {};
  return liste.map(a => {
    let base = slug(a.nom);
    vus[base] = (vus[base] || 0) + 1;
    if (vus[base] > 1) base += '-' + vus[base];
    return base + (assetFormat !== 'svg' && assetEchelle > 1 ? `@${assetEchelle}x` : '') + '.' + assetFormat;
  });
}
let assetsCourants = [];
function rendreAssets() {
  const el = selection.filter(x => x.isConnected);
  const p = $('panneau-assets');
  if (!el.length) { p.innerHTML = '<p class="fr-text--sm fr-mb-0">Sélectionnez un élément pour exporter ses images et icônes</p>'; return; }
  if (el.every(x => !visibleEl(x) || !x.getClientRects().length)) { p.innerHTML = '<p class="fr-text--sm fr-mb-0">Rien à exporter : cet élément est vide ou masqué</p>'; assetsCourants = []; return; }
  assetsCourants = el.flatMap(assets);
  if (!assetsCourants.length) { p.innerHTML = '<p class="fr-text--sm fr-mb-0">Aucune image ni icône dans cet élément.</p>'; return; }
  const seg = (name, label, vals, cur, cls = '') => `<fieldset class="fr-segmented fr-segmented--sm fr-mb-1w ${cls}"><legend class="fr-segmented__legend fr-text--sm">${label}</legend><div class="fr-segmented__elements">`
    + vals.map(([v, l]) => `<div class="fr-segmented__element"><input value="${v}" type="radio" id="${name}-${v}" name="${name}"${String(cur) === String(v) ? ' checked' : ''}><label class="fr-label" for="${name}-${v}">${l}</label></div>`).join('') + '</div></fieldset>';
  const noms = nomsFichiers(assetsCourants);
  p.innerHTML = section('Export', seg('asset-format', 'Format', [['png', 'PNG'], ['jpg', 'JPG'], ['svg', 'SVG']], assetFormat, 'fr-mr-3w')
    + (assetFormat === 'svg' ? '<p class="fr-text--xs fr-mb-1w outil-mention">SVG : format vectoriel, sans échelle.</p>' : seg('asset-echelle', 'Échelle', [[1, '1x'], [2, '2x'], [3, '3x'], [4, '4x']], assetEchelle)))
    + section('Aperçu', '<div class="outil-apercu fr-mb-1w" id="asset-apercu"></div>')
    + section('Fichiers', `<fieldset class="fr-fieldset fr-mb-0 outil-fichiers"><legend class="fr-sr-only">Fichiers à exporter</legend>`
    + assetsCourants.map((a, i) => `<div class="fr-fieldset__element"><div class="fr-checkbox-group fr-checkbox-group--sm"><input type="checkbox" id="asset-${i}" checked data-asset="${i}"><label class="fr-label" for="asset-${i}"><span class="outil-asset"><span class="outil-asset__vignette" id="asset-vignette-${i}"></span><span class="outil-asset__nom fr-text--sm fr-mb-0">${esc(noms[i])}</span></span></label></div></div>`).join('')
    + '</fieldset><button type="button" class="fr-btn fr-btn--sm fr-btn--icon-left fr-icon-download-line fr-mb-1w" id="asset-exporter">Télécharger</button>');
  apercus();
}
async function apercus() {
  const fmt = assetFormat, k = assetEchelle, liste0 = assetsCourants;
  for (let i = 0; i < liste0.length; i++) {
    let blob; try { blob = await rendre(liste0[i], fmt, k); } catch (e) { continue; }
    if (liste0 !== assetsCourants || fmt !== assetFormat || k !== assetEchelle) return;
    const url = URL.createObjectURL(blob);
    const v = $('asset-vignette-' + i); if (v) v.innerHTML = `<img src="${url}" alt="">`;
    if (i === 0) $('asset-apercu').innerHTML = `<img src="${url}" alt="Aperçu de ${esc(nomsFichiers(liste0)[0])}">`;
  }
}
$('panneau-assets').addEventListener('change', e => {
  if (e.target.name === 'asset-format') { assetFormat = e.target.value; rendreAssets(); $('asset-format-' + assetFormat).focus(); }
  if (e.target.name === 'asset-echelle') { assetEchelle = Number(e.target.value); rendreAssets(); $('asset-echelle-' + assetEchelle).focus(); }
});
$('panneau-assets').addEventListener('click', async e => {
  if (e.target.id !== 'asset-exporter') return;
  const noms = nomsFichiers(assetsCourants);
  const choisis = [...$('panneau-assets').querySelectorAll('[data-asset]:checked')].map(c => Number(c.dataset.asset));
  if (!choisis.length) { annoncer('Aucun asset coché'); return; }
  const fichiers = [];
  for (const i of choisis) fichiers.push({ nom: noms[i], blob: await rendre(assetsCourants[i], assetFormat, assetEchelle) });
  if (fichiers.length === 1) telecharger(fichiers[0].blob, fichiers[0].nom);
  else telecharger(await zip(fichiers), slug(nom(selection[0])) + '.zip');
  annoncer(`${fichiers.length > 1 ? fichiers.length + ' assets téléchargés dans une archive' : 'Asset téléchargé'}`);
});
function telecharger(blob, nomFichier) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nomFichier;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/* Archive ZIP sans compression (aucune dépendance) */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = d => { let c = 0xFFFFFFFF; for (const b of d) c = CRC[(c ^ b) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
async function zip(fichiers) {
  const enc = new TextEncoder(), parts = [], central = [];
  let offset = 0;
  const entete = (taille, champs) => { const b = new DataView(new ArrayBuffer(taille)); champs.forEach(([o, v, n]) => n === 4 ? b.setUint32(o, v, true) : b.setUint16(o, v, true)); return new Uint8Array(b.buffer); };
  for (const f of fichiers) {
    const nomB = enc.encode(f.nom), data = new Uint8Array(await f.blob.arrayBuffer()), crc = crc32(data);
    const loc = entete(30, [[0, 0x04034b50, 4], [4, 20], [6, 0x0800], [8, 0], [10, 0], [12, 0x21], [14, crc, 4], [18, data.length, 4], [22, data.length, 4], [26, nomB.length], [28, 0]]);
    central.push(entete(46, [[0, 0x02014b50, 4], [4, 20], [6, 20], [8, 0x0800], [10, 0], [12, 0], [14, 0x21], [16, crc, 4], [20, data.length, 4], [24, data.length, 4], [28, nomB.length], [30, 0], [32, 0], [34, 0], [36, 0], [38, 0, 4], [42, offset, 4]]), nomB);
    parts.push(loc, nomB, data);
    offset += loc.length + nomB.length + data.length;
  }
  const tailleCentrale = central.reduce((s, x) => s + x.length, 0);
  const fin = entete(22, [[0, 0x06054b50, 4], [4, 0], [6, 0], [8, fichiers.length], [10, fichiers.length], [12, tailleCentrale, 4], [16, offset, 4], [20, 0]]);
  return new Blob([...parts, ...central, fin], { type: 'application/zip' });
}

/* ---------- Panneau inspecteur : ouverture, onglets ---------- */
const onglets = [...inspecteur.querySelectorAll('[role="tab"]')];
let onglet = 'proprietes';
/* Sans sélection : état vide ; avec sélection : onglets */
function rafraichir() {
  if (inspecteur.hidden) return;
  const els = selection.filter(x => x.isConnected);
  const premier = $('insp-contenu').hidden;
  $('insp-vide').hidden = els.length > 0; $('insp-contenu').hidden = !els.length;
  if (!els.length) return;
  if (premier) placerIndicateur(false);
  rendreElement(els);
  ({ proprietes: rendreProprietes, code: rendreCode, tokens: rendreTokens, assets: rendreAssets })[onglet]();
}
function ouvrirInspecteur() {
  if (inspecteur.hidden) { inspecteur.hidden = false; void inspecteur.offsetWidth; }
  outil.classList.add('outil--inspecteur');
  ajuster(); rafraichir();
  /* Lecture des règles CSS pendant un temps mort, pour que le premier clic soit aussi rapide que les suivants */
  if (!REGLES) (window.requestIdleCallback || setTimeout)(() => { if (doc() && doc().body) regles(); });
}
function fermerInspecteur() {
  if (inspecteur.hidden) return;
  outil.classList.remove('outil--inspecteur');
  ajuster();
  apresTransition(() => { if (!outil.classList.contains('outil--inspecteur')) inspecteur.hidden = true; });
}
/* Place le soulignement sous l'onglet actif ; il glisse au clic, sans animation au clavier ou au premier affichage */
function placerIndicateur(animer) {
  const o = onglets.find(x => x.getAttribute('aria-selected') === 'true'), ind = $('onglets-indicateur');
  if (!o || !o.offsetWidth) return;
  ind.classList.toggle('outil-onglets__indicateur--fixe', !animer);
  ind.style.transform = `translateX(${o.offsetLeft}px) scaleX(${o.offsetWidth})`;
}
function choisirOnglet(o, focus) {
  placerIndicateur(false);
  onglet = o.id.replace('onglet-', '');
  onglets.forEach(x => { const on = x === o; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !on; });
  if (focus) o.focus();
  void $('onglets-indicateur').offsetWidth; placerIndicateur(!focus);
  rafraichir();
  /* Le nouveau contenu apparaît en fondu, en même temps que le soulignement glisse (pas au clavier) */
  if (fondu) fondu.cancel();
  fondu = focus ? null : $(o.getAttribute('aria-controls')).animate({ opacity: [0, 1] }, { duration: 200, easing: 'cubic-bezier(.23, 1, .32, 1)' });
}
let fondu = null;
onglets.forEach((o, i) => {
  o.addEventListener('click', () => choisirOnglet(o));
  o.addEventListener('keydown', e => {
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: onglets.length - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault(); choisirOnglet(onglets[(j + onglets.length) % onglets.length], true);
  });
});

/* Attend la fin d'une transition (ou tout de suite sans animation) */
function finTransition(el, fn) {
  const d = Math.max(...getComputedStyle(el).transitionDuration.split(',').map(parseFloat), 0);
  if (!d) return fn();
  let fait = false;
  const fin = e => { if (fait || (e && e.target !== el)) return; fait = true; el.removeEventListener('transitionend', fin); fn(); };
  el.addEventListener('transitionend', fin); setTimeout(fin, d * 1000 + 100);
}
const apresTransition = fn => finTransition(inspecteur, fn);

/* ---------- Démarrage ---------- */
libelleParcours();
ajuster();
activer(0);
})();
