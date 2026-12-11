const $ = id => document.getElementById(id);
const v = id => $(id).value.trim();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Données fictives : le salarié connecté, ses collègues, son entreprise, ses adresses enregistrées */
const MOI = 'Arthur Vincent';
const COLLEGUES = ['Marie Durand', 'Thomas Petit', 'Martin Dupont', 'Alice Legrand'];
const ENTREPRISE = 'DUPONT TRANSPORT SARL (SIREN 110014016)';
const ADRESSES = [
  ['Site logistique Rungis', '8 rue du Cabri, 94150 Rungis'],
  ['Plateforme logistique Aubervilliers', '12 rue de la Gare, 93300 Aubervilliers'],
  ['Quai de chargement Bonneuil-sur-Marne', '20 rue des Coquetiers, 94380 Bonneuil-sur-Marne'],
];
/* Position actuelle fictive, selon le champ */
const POSITION = { 'd-lieu': '12 rue de la Paix 75002 Paris', 'f-lieu': '8 rue André Gill 75018 Paris' };
const FRAIS = ['Repas Midi', 'Repas Soir', 'Découché', 'Casse-Croûte'];

/* Types d'activité (composant « Sélecteur d'activité ») */
const TYPES = {
  conduite: { libelle: 'Conduite', icone: 'truck-fill', depuis: 'Vous conduisez depuis' },
  accompagnement: { libelle: 'Accompagnement', icone: 'truck-fill', depuis: 'Vous accompagnez depuis' },
  autre: { libelle: 'Autre tâche', icone: 'dropbox-fill', depuis: 'Autre tâche commencée depuis' },
  pause: { libelle: 'Pause', icone: 'cup-fill', depuis: 'Vous êtes en pause depuis' },
};
const BOUTONS = ['conduite', 'autre', 'pause'];

let state = {};
/* Secteur de l'entreprise du salarié : en transport sanitaire (TRS), la mission peut être une délégation SAMU */
let secteurTRS = false;
const mission = () => state.mission;
const enCours = () => mission() && mission().activites.find(a => !a.fin);
const prenom = nom => nom.split(' ')[0];

/* ---------- Formats ---------- */
const heure = d => d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
const versHM = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
function duree(ms) {   /* 30min, 3h30 */
  const min = Math.max(0, Math.round(ms / 60000)), h = Math.floor(min / 60), m = min % 60;
  return h ? `${h}h${String(m).padStart(2, '0')}` : `${m}min`;
}
function chrono(ms) {  /* 25min 15s, 2h 12min 12s : les secondes en plus léger */
  const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return `${h ? h + 'h ' : ''}${m}min <span class="bandeau-activite__secondes">${s % 60}s</span>`;
}

/* ---------- Navigation ---------- */
let current = 'accueil';
const FORMULAIRES = ['debut', 'equipe', 'coequipiers', 'modif-equipe', 'fin'];
function go(name) {
  fermerAdresses();
  current = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
  window.scrollTo(0, 0);
  parent.postMessage({ type: 'screen', name, form: FORMULAIRES.includes(name) }, '*');
}
/* Le logo ramène à l'accueil, ou à la mission en cours */
function allerAccueil() { if (enCours()) { renderMission(); go('mission'); } else go('accueil'); }
/* Retour Android / Échap */
function back() {
  if (document.querySelector('.adresses:not([hidden])')) return fermerAdresses();
  const open = document.querySelector('.fr-modal--opened');
  if (open) return closeModal(open.id);
  if (current === 'debut') return go('accueil');
  if (current === 'equipe') return go('debut');
  if (current === 'coequipiers') return go('equipe');
  if (current === 'premiere') return go(state.equipe ? 'coequipiers' : 'equipe');
  if (current === 'modif-equipe' && state.retourEquipe === 'recap') { renderRecap(); return go('recap'); }
  if (current === 'modif-equipe' || current === 'fin') { renderMission(); return go('mission'); }
  if (current === 'recap') { reprendreMission(); return go('fin'); }
  /* Accueil et mission en cours : premier écran, Retour ne fait rien */
}
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200);
}
function openModal(id) { const m = $(id); m.classList.add('fr-modal--opened'); m.setAttribute('aria-modal', 'true'); document.documentElement.style.overflow = 'hidden'; }
function closeModal(id) { const m = $(id); m.classList.remove('fr-modal--opened'); m.removeAttribute('aria-modal'); document.documentElement.style.overflow = ''; }
document.addEventListener('click', e => {
  if (e.target.classList && e.target.classList.contains('fr-modal')) closeModal(e.target.id);
  if (!e.target.closest('.adresse')) fermerAdresses();
});

/* ---------- Liste d'adresses (composant « Liste d'adresses ») ---------- */
function ouvrirAdresses(champ) {
  const liste = $(champ + '-liste');
  if (v(champ)) return;
  liste.innerHTML = `<p class="fr-text--sm mention fr-mb-1w">Adresses proches</p>
    <button type="button" class="fr-btn fr-btn--secondary fr-btn--sm fr-icon-map-pin-line fr-btn--icon-left" onclick="choisirAdresse('${champ}', POSITION['${champ}'])">Utiliser ma position actuelle</button>
    <p class="fr-message fr-message--info fr-mt-1w fr-mb-0">Vos déplacements ne seront pas géolocalisés</p>
    <hr class="fr-hr fr-mt-2w fr-pb-2w">
    <p class="fr-text--sm mention fr-mb-1w">Adresses enregistrées</p>
    <ul class="adresses__liste">${ADRESSES.map(([nom, adr]) => `<li><button type="button" class="adresses__choix" onclick="choisirAdresse('${champ}', '${esc(adr)}')"><span class="fr-text--bold">${esc(nom)}</span><span class="fr-text--xs mention fr-mb-0">${esc(adr)}</span></button></li>`).join('')}</ul>`;
  liste.hidden = false; $(champ).setAttribute('aria-expanded', 'true');
}
function fermerAdresses() {
  document.querySelectorAll('.adresses:not([hidden])').forEach(l => { l.hidden = true; $(l.id.replace('-liste', '')).setAttribute('aria-expanded', 'false'); });
}
function choisirAdresse(champ, adresse) {
  $(champ).value = adresse; fermerAdresses();
  $(champ).dispatchEvent(new Event('input', { bubbles: true }));
}
/* La liste se referme dès qu'on tape une adresse */
document.addEventListener('input', e => { if (e.target.matches('.adresse .fr-input') && v(e.target.id)) fermerAdresses(); });

/* ---------- 1. Commencer une mission : informations ---------- */
function commencerMission() {
  state = {};
  ['d-nom', 'd-lieu', 'd-vehicule', 'd-km'].forEach(id => $(id).value = '');
  document.querySelectorAll('input[name="pour-qui"], input[name="d-type-mission"]').forEach(r => r.checked = false);
  $('d-type').hidden = !secteurTRS;
  dValidate(); qChange(); go('debut');
}
function dValidate() {
  /* Le relevé kilométrique n'est demandé qu'avec un véhicule */
  $('d-km-group').hidden = !v('d-vehicule');
  const typeOk = !secteurTRS || document.querySelector('input[name="d-type-mission"]:checked');
  $('d-submit').disabled = !(v('d-nom') && v('d-lieu') && typeOk);
}
function dSubmit() { go('equipe'); }

/* ---------- 2. Pour qui ---------- */
function qChange() {
  const choix = document.querySelector('input[name="pour-qui"]:checked');
  $('q-avertissement').hidden = !(choix && choix.value === 'equipe');
  $('q-submit').disabled = !choix;
}
function qSubmit() {
  state.equipe = document.querySelector('input[name="pour-qui"]:checked').value === 'equipe';
  if (!state.equipe) return ouvrirPremiere();
  $('c-liste').innerHTML = $('c-liste').querySelector('legend').outerHTML + casesCollegues('c', state.coequipiers || []);
  cValidate(); go('coequipiers');
}
const casesCollegues = (prefixe, coches) => COLLEGUES.map((n, i) => `<div class="fr-fieldset__element"><div class="fr-checkbox-group"><input type="checkbox" id="${prefixe}-${i}" value="${esc(n)}"${coches.includes(n) ? ' checked' : ''}><label class="fr-label" for="${prefixe}-${i}">${esc(n)}</label></div></div>`).join('');
const cochees = conteneur => [...$(conteneur).querySelectorAll('input:checked')].map(c => c.value);

/* ---------- 3. Coéquipiers ---------- */
function cValidate() { $('c-submit').disabled = cochees('c-liste').length === 0; }
function cSubmit() { state.coequipiers = cochees('c-liste'); ouvrirPremiere(); }

/* ---------- 4. Première activité ---------- */
function ouvrirPremiere() { $('p-activites').innerHTML = boutonsActivite('p', true); go('premiere'); }
/* Seul le rond est un bouton ; le libellé dessous le nomme (aria-labelledby) */
const boutonsActivite = (prefixe, depart) => BOUTONS.map(t => `<div class="bouton-activite bouton-activite--${t}${depart ? ' bouton-activite--depart' : ''}" data-type="${t}"><button type="button" class="bouton-activite__rond" aria-labelledby="${prefixe}-${t}"${depart ? '' : ' aria-pressed="false"'} onclick="choisirActivite('${t}')"><span class="fr-icon-${TYPES[t].icone}" aria-hidden="true"></span></button><span class="bouton-activite__libelle" id="${prefixe}-${t}">${TYPES[t].libelle}</span></div>`).join('');
/* Activité en cours : mise à jour sur place, pour que le rond s'agrandisse avec une transition.
   Boutons tout juste créés : l'état est appliqué deux images plus tard, une fois l'écran affiché, pour animer aussi le premier agrandissement. */
function majActivites(type) {
  const c = $('m-activites'), actif = type === 'accompagnement' ? 'conduite' : type;
  const appliquer = () => c.querySelectorAll('.bouton-activite').forEach(b => {
    const on = b.dataset.type === actif;
    b.className = `bouton-activite bouton-activite--${on ? type : b.dataset.type}${on ? ' bouton-activite--actif' : ''}`;
    b.querySelector('button').setAttribute('aria-pressed', on);
  });
  if (c.children.length) return appliquer();
  c.innerHTML = boutonsActivite('m', false);
  requestAnimationFrame(() => requestAnimationFrame(appliquer));
}
/* Choix d'une activité : la conduite demande d'abord le véhicule et le conducteur */
function choisirActivite(type) {
  const enc = enCours();
  if (enc && (enc.type === type || (type === 'conduite' && enc.type === 'accompagnement'))) return;
  if (type === 'conduite') {
    /* Salarié seul dont le véhicule est connu : il est forcément le conducteur, la conduite démarre sans question */
    const m = mission(), seul = m ? !m.equipe : !state.equipe, vehicule = m ? m.vehicule : v('d-vehicule');
    return seul && vehicule ? demarrer('conduite') : ouvrirConduite();
  }
  demarrer(type);
}
function demarrer(type) {
  const maintenant = new Date();
  if (!mission()) {
    $('m-activites').innerHTML = '';
    state.mission = { nom: v('d-nom'), lieu: v('d-lieu'), vehicule: v('d-vehicule'), kmDebut: v('d-km'), debut: maintenant,
      equipe: !!state.equipe, coequipiers: (state.equipe ? state.coequipiers : []).map(nom => ({ nom, ajoute: maintenant })),
      activites: [], frais: [], observations: [], lieuFin: '', kmFin: '',
      trs: secteurTRS, samu: secteurTRS && (document.querySelector('input[name="d-type-mission"]:checked') || {}).value === 'samu' };
  }
  const enc = enCours(); if (enc) enc.fin = maintenant;
  mission().activites.push({ type, debut: maintenant, fin: null });
  renderMission(); go('mission');
}

/* Démarrer la conduite : véhicule (prérempli), relevé kilométrique si un véhicule est indiqué, conducteur */
function ouvrirConduite() {
  const m = mission();
  $('mc-vehicule').value = m ? m.vehicule : v('d-vehicule'); $('mc-km').value = '';
  const equipe = m ? m.coequipiers.map(c => c.nom) : (state.equipe ? state.coequipiers : []);
  /* Salarié seul : il est forcément le conducteur, la question n'est pas posée */
  state.conduiteSeul = m ? !m.equipe : !state.equipe;
  $('mc-conducteurs').hidden = state.conduiteSeul;
  $('mc-conducteurs').innerHTML = $('mc-conducteurs').querySelector('legend').outerHTML
    + [MOI, ...equipe, 'Une autre personne'].map((n, i) => `<div class="fr-fieldset__element"><div class="fr-radio-group"><input type="radio" id="mc-c${i}" name="conducteur" value="${i === 0 ? 'moi' : 'autre'}"><label class="fr-label" for="mc-c${i}">${esc(n)}</label></div></div>`).join('');
  mcValidate(); openModal('modal-conduite');
}
function mcValidate() {
  $('mc-km-group').hidden = !v('mc-vehicule');
  $('mc-submit').disabled = !state.conduiteSeul && !document.querySelector('input[name="conducteur"]:checked');
}
function mcSubmit() {
  const moi = state.conduiteSeul || document.querySelector('input[name="conducteur"]:checked').value === 'moi';
  closeModal('modal-conduite');
  if (!mission()) { $('d-vehicule').value = v('mc-vehicule'); if (!v('d-km')) $('d-km').value = v('mc-km'); }
  demarrer(moi ? 'conduite' : 'accompagnement');
  const m = mission();
  if (v('mc-vehicule')) m.vehicule = v('mc-vehicule');
  if (v('mc-km') && !m.kmDebut) m.kmDebut = v('mc-km');
  renderMission();
}

/* ---------- 5. Mission en cours ---------- */
function renderMission() {
  const m = mission(), enc = enCours(); if (!m || !enc) return;
  $('m-bandeau').className = 'bandeau-activite bandeau-activite--' + enc.type;
  $('m-samu').hidden = !m.samu;
  majActivites(enc.type);
  $('m-details').innerHTML = details('mission');
  tic();
}
function tic() {
  const m = mission(), enc = enCours(); if (!enc) return;
  const now = Date.now();
  $('m-depuis').innerHTML = `${TYPES[enc.type].depuis.replace(/ (\S+)$/, '\u00a0$1')}<br>${chrono(now - enc.debut)}`;
  $('m-mission').textContent = `Mission ${m.nom} démarrée depuis ${duree(now - m.debut).replace('min', '')}`.replace(/depuis (\d+)$/, 'depuis $1 min');
}
setInterval(tic, 1000);

/* Sections communes à la mission en cours et au récapitulatif */
const ligne = (icone, texte, extra = '') => `<li class="info-ligne"><span class="fr-icon-${icone} fr-icon--sm mention" aria-hidden="true"></span><span>${texte}</span>${extra}</li>`;
const entete = (titre, bouton) => `<div class="section-entete"><h2 class="fr-h6 fr-mb-0">${titre}</h2>${bouton || ''}</div>`;
const btnSm = (libelle, action, titre) => `<button type="button" class="fr-btn fr-btn--secondary fr-btn--sm" onclick="${action}"${titre ? ` title="${titre}"` : ''}>${libelle}</button>`;
function details(mode) {
  const m = mission(), recap = mode === 'recap';
  const km = (val, quoi) => ligne('dashboard-3-line', val ? `${Number(val).toLocaleString('fr-FR')} km` : '<span class="mention">Non renseigné</span>', btnSm('Modifier', `ouvrirKm('${quoi}')`, 'Modifier le relevé kilométrique'));
  let h = `<section class="section">${entete('Activités', btnSm('Ajouter', "toast('Ajouter une activité : hors scope')"))}
    <fieldset class="fr-segmented fr-segmented--sm fr-segmented--no-legend fr-mt-2w"><legend class="fr-segmented__legend">Affichage des activités</legend><div class="fr-segmented__elements">
      ${['Liste', 'Frise', 'Global'].map((l, i) => `<div class="fr-segmented__element"><input type="radio" id="${mode}-vue-${i}" name="${mode}-vue"${i === 0 ? ' checked' : ''} onchange="if(${i})toast('Vue ${l} : hors scope')"><label class="fr-label" for="${mode}-vue-${i}">${l}</label></div>`).join('')}
    </div></fieldset>
    <ul class="cartes-activite fr-mt-2w">${m.activites.map((a, i) => carteActivite(a, i)).join('')}</ul></section>`;
  if (m.equipe) {
    h += `<section class="section">${entete('Coéquipiers', btnSm('Modifier', 'ouvrirModifEquipe()', "Modifier l'équipe"))}
      ${recap ? '' : `<div class="fr-notice fr-notice--info encart fr-mt-2w"><div class="fr-container"><div class="fr-notice__body"><p><span class="fr-notice__desc">Vos saisies s'appliquent à toute l'équipe. Tout coéquipier qui modifie sa propre activité en sera exclu.</span></p></div></div></div>`}
      <ul class="info-lignes fr-mt-2w">${m.coequipiers.map(c => ligne('user-line', `${esc(prenom(c.nom))} <span class="fr-text--xs mention">ajouté(e) à ${heure(c.ajoute)}</span>`)).join('')}</ul></section>`;
  }
  if (recap && m.frais.length) h += `<section class="section">${entete('Frais', btnSm('Modifier', 'reprendreMission();ouvrirFin()', 'Modifier les frais'))}<ul class="fr-tags-group fr-mt-2w">${m.frais.map(f => `<li><p class="fr-tag fr-tag--sm">${esc(f)}</p></li>`).join('')}</ul></section>`;
  if (m.trs) h += `<section class="section">${entete('Type de mission', btnSm('Modifier', 'ouvrirType()', 'Modifier le type de mission'))}<p class="fr-mt-2w fr-mb-0">${m.samu ? 'Délégation SAMU' : 'Mission classique'}</p></section>`;
  if (m.vehicule) h += `<section class="section">${entete('Véhicule', btnSm('Modifier', 'ouvrirVehicule()', 'Modifier le véhicule'))}<ul class="info-lignes fr-mt-2w">${ligne('car-line', esc(m.vehicule))}</ul></section>`;
  h += `<section class="section">${entete('Prise de service')}<ul class="info-lignes fr-mt-2w">${ligne('map-pin-line', esc(m.lieu))}${km(m.kmDebut, 'debut')}</ul></section>`;
  if (recap) {
    h += `<section class="section">${entete('Fin de service')}<ul class="info-lignes fr-mt-2w">${ligne('map-pin-line', esc(m.lieuFin))}${km(m.kmFin, 'fin')}</ul></section>`;
    h += `<section class="section">${entete('Observations', btnSm('Ajouter', 'ouvrirObs()', 'Ajouter une observation'))}${m.observations.map((o, i) => `<div class="observation fr-mt-2w"><div class="observation__haut"><p class="fr-text--sm fr-mb-0"><span class="fr-text--bold observation__auteur">${esc(o.auteur)}</span> <span class="mention">${heure(o.date)}</span></p><button type="button" class="fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-delete-line" title="Supprimer l'observation" onclick="demanderSuppressionObs(${i})">Supprimer l'observation</button></div><p class="fr-text--sm fr-mb-0">${esc(o.texte)}</p></div>`).join('')}</section>`;
  }
  h += `<section class="section">${entete('Entreprise')}<ul class="info-lignes fr-mt-2w">${ligne('building-line', ENTREPRISE)}</ul></section>`;
  return h;
}
function carteActivite(a, i) {
  const t = TYPES[a.type];
  const temps = a.fin ? `<span class="carte-activite__duree carte-activite__duree--texte">${duree(a.fin - a.debut)}</span> ${heure(a.debut)} - ${heure(a.fin)}`
    : `<span class="carte-activite__duree carte-activite__duree--texte">En cours</span> depuis ${heure(a.debut)}`;
  return `<li class="carte-activite"><span class="carte-activite__rond bouton-activite--${a.type}"><span class="fr-icon-${t.icone}" aria-hidden="true"></span></span>
    <div class="carte-activite__texte"><p class="fr-mb-0 carte-activite__titre">${t.libelle}</p><p class="fr-text--sm fr-mb-0"><span class="fr-icon-time-line fr-icon--xs carte-activite__duree" aria-hidden="true"></span> ${temps}</p></div>
    <button type="button" class="fr-btn fr-btn--tertiary-no-outline fr-btn--sm" title="Modifier l'activité ${t.libelle}" onclick="ouvrirActivite(${i})">Modifier</button></li>`;
}
function rafraichir() { if (current === 'recap') renderRecap(); else renderMission(); }

/* Modifier l'équipe : les coéquipiers ajoutés le sont à l'heure de la validation */
function ouvrirModifEquipe() {
  $('e-liste').innerHTML = $('e-liste').querySelector('legend').outerHTML + casesCollegues('e', mission().coequipiers.map(c => c.nom));
  state.retourEquipe = current; go('modif-equipe');
}
function eValider() {
  const m = mission(), choix = cochees('e-liste'), maintenant = new Date();
  m.coequipiers = choix.map(nom => m.coequipiers.find(c => c.nom === nom) || { nom, ajoute: maintenant });
  if (state.retourEquipe === 'recap') { renderRecap(); go('recap'); } else { renderMission(); go('mission'); }
}

/* Type de mission (TRS) */
function ouvrirType() { $(mission().samu ? 'mt-samu' : 'mt-classique').checked = true; openModal('modal-type'); }
function mtEnregistrer() { mission().samu = $('mt-samu').checked; closeModal('modal-type'); rafraichir(); }

/* Véhicule */
function ouvrirVehicule() { $('mv-vehicule').value = mission().vehicule; $('mv-submit').disabled = !v('mv-vehicule'); openModal('modal-vehicule'); }
function mvRemplacer() { mission().vehicule = v('mv-vehicule'); closeModal('modal-vehicule'); rafraichir(); }

/* Relevé kilométrique de prise (ou de fin) de service */
function ouvrirKm(quoi) {
  state.km = quoi; const fin = quoi === 'fin';
  $('mk-titre').textContent = `Relevé kilométrique de ${fin ? 'fin' : 'prise'} de service`;
  $('mk-label').textContent = fin ? 'Kilométrage de fin' : 'Kilométrage de départ';
  $('mk-km').value = mission()[fin ? 'kmFin' : 'kmDebut'];
  openModal('modal-km');
}
function mkEnregistrer() { mission()[state.km === 'fin' ? 'kmFin' : 'kmDebut'] = v('mk-km').replace(/\D/g, ''); closeModal('modal-km'); rafraichir(); }

/* Modification d'une activité */
function ouvrirActivite(i) {
  const a = mission().activites[i]; state.activite = i;
  $('ma-type').innerHTML = `<option>${TYPES[a.type].libelle}</option>`;
  $('ma-debut').value = versHM(a.debut); $('ma-fin').value = a.fin ? versHM(a.fin) : '';
  /* Activité en cours : pas encore de fin */
  $('ma-fin').disabled = !a.fin; $('ma-fin-group').classList.toggle('fr-input-group--disabled', !a.fin);
  $('ma-motif').value = ''; maValidate(); openModal('modal-activite');
}
const aHeure = (ref, hm) => { const [h, m] = hm.split(':').map(Number), d = new Date(ref); d.setHours(h, m, 0, 0); return d; };
function maValidate() {
  const debut = v('ma-debut'), fin = v('ma-fin'), erreur = !!(debut && fin && fin <= debut);
  $('ma-erreur').hidden = !erreur; $('ma-fin-group').classList.toggle('fr-input-group--error', erreur);
  $('ma-submit').disabled = !(debut && $('ma-motif').value && !erreur);
}
function maModifier() {
  const a = mission().activites[state.activite];
  a.debut = aHeure(a.debut, v('ma-debut')); if (a.fin) a.fin = aHeure(a.fin, v('ma-fin'));
  mission().activites.sort((x, y) => x.debut - y.debut);
  closeModal('modal-activite'); rafraichir();
  /* Saisie a posteriori : rappel de l'intérêt de saisir en temps réel */
  openModal('modal-temps-reel');
}
function maSupprimer() {
  const m = mission();
  closeModal('modal-activite');
  if (m.activites.length === 1) return openModal('modal-annulation');
  const [a] = m.activites.splice(state.activite, 1);
  /* L'activité en cours supprimée : la précédente reprend */
  if (!a.fin && current === 'mission') m.activites[m.activites.length - 1].fin = null;
  rafraichir();
}

/* Abandon (ou annulation) de la mission : retour à l'accueil, saisies perdues */
function abandonner() { document.querySelectorAll('.fr-modal--opened').forEach(m => closeModal(m.id)); state = {}; go('accueil'); }

/* ---------- 6. Terminer la mission ---------- */
function ouvrirFin() {
  const m = mission();
  $('f-lieu').value = m.lieuFin; $('f-km').value = m.kmFin; $('f-obs').value = (m.observations.find(o => o.fin) || {}).texte || '';
  $('f-frais').innerHTML = $('f-frais').querySelector('legend').outerHTML + FRAIS.map((f, i) => `<div class="fr-fieldset__element"><div class="fr-checkbox-group"><input type="checkbox" id="f-frais-${i}" value="${esc(f)}"${m.frais.includes(f) ? ' checked' : ''}><label class="fr-label" for="f-frais-${i}">${esc(f)}</label></div></div>`).join('');
  fValidate(); go('fin');
}
function fValidate() { $('f-submit').disabled = !v('f-lieu'); }
function fSubmit() {
  const m = mission(), maintenant = new Date();
  m.lieuFin = v('f-lieu'); m.kmFin = v('f-km'); m.frais = cochees('f-frais');
  /* L'observation saisie ici remplace celle d'un passage précédent */
  m.observations = m.observations.filter(o => !o.fin);
  if (v('f-obs')) m.observations.unshift({ auteur: MOI, date: maintenant, texte: v('f-obs'), fin: true });
  const enc = enCours(); if (enc) { enc.fin = maintenant; m.finAuto = enc; }
  renderRecap(); go('recap');
}
/* Retour depuis le récapitulatif : la mission n'est pas encore terminée */
function reprendreMission() { const m = mission(); if (m && m.finAuto) { m.finAuto.fin = null; m.finAuto = null; } }

/* ---------- 7. Récapitulatif ---------- */
function renderRecap() {
  const m = mission(), a = m.activites, debut = a[0].debut, fin = a[a.length - 1].fin;
  const travail = a.filter(x => x.type !== 'pause').reduce((s, x) => s + (x.fin - x.debut), 0);
  $('r-nom').textContent = m.nom; $('r-samu').hidden = !m.samu;
  $('r-amplitude').textContent = duree(fin - debut).replace(/^(\d+)min$/, '0h$1');
  $('r-plage').textContent = `De ${heure(debut)} à ${heure(fin)}`;
  $('r-travail').textContent = duree(travail).replace(/^(\d+)min$/, '0h$1');
  $('r-details').innerHTML = details('recap');
}
function ouvrirObs() { $('mo-texte').value = ''; $('mo-submit').disabled = true; openModal('modal-obs'); }
function moAjouter() { mission().observations.push({ auteur: MOI, date: new Date(), texte: v('mo-texte') }); closeModal('modal-obs'); renderRecap(); }
function demanderSuppressionObs(i) { state.obs = i; openModal('modal-obs-suppr'); }
function obsSupprimer() { mission().observations.splice(state.obs, 1); closeModal('modal-obs-suppr'); renderRecap(); }
function demanderValidation() { if (state.masquerValidation) return validerMission(); $('mval-masquer').checked = false; openModal('modal-validation'); }
function validerMission() {
  /* « Ne plus afficher ce message » vaut pour les validations suivantes de la session */
  const masquer = $('mval-masquer').checked || state.masquerValidation;
  closeModal('modal-validation'); state = { masquerValidation: masquer }; go('accueil');
}

/* ---------- Scénarios de démonstration ---------- */
/* Mission en cours depuis 6 h, en équipe : autre tâche, accompagnement, pause, puis conduite en cours */
function demoMission(uneSeule) {
  const t0 = Date.now(), il = min => new Date(t0 - min * 60000);
  state = { equipe: !uneSeule, coequipiers: uneSeule ? [] : ['Thomas Petit', 'Alice Legrand'] };
  const debut = il(uneSeule ? 25 : 360);
  state.mission = { nom: 'Tournée Paris Nord', lieu: '12 rue de la Paix 75002 Paris', vehicule: 'AAA 1111 BB', kmDebut: '10000', debut,
    equipe: !uneSeule, coequipiers: state.coequipiers.map(nom => ({ nom, ajoute: debut })), frais: [], observations: [], lieuFin: '', kmFin: '',
    activites: uneSeule ? [{ type: 'autre', debut, fin: null }] : [
      { type: 'autre', debut, fin: il(330) }, { type: 'accompagnement', debut: il(330), fin: il(180) },
      { type: 'pause', debut: il(180), fin: il(105) }, { type: 'conduite', debut: il(105), fin: null }] };
}
function resetAll() {
  document.querySelectorAll('.fr-modal--opened').forEach(m => closeModal(m.id));
  document.querySelectorAll('input, select, textarea').forEach(el => { if (el.type === 'radio' || el.type === 'checkbox') el.checked = false; else el.value = ''; });
  $('m-activites').innerHTML = '';
  state = {}; current = 'accueil'; go('accueil');
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') back(); });
window.addEventListener('message', e => {
  const m = e.data || {};
  if (m.type !== 'cmd') return;
  if (m.name === 'reset') resetAll();
  if (m.name === 'flow-mission') { secteurTRS = false; resetAll(); }
  /* Entreprise de transport sanitaire : même parcours, avec le type de mission (classique ou délégation SAMU) */
  if (m.name === 'flow-mission-trs') { secteurTRS = true; resetAll(); }
  if (m.name === 'flow-mission-en-cours') { secteurTRS = false; resetAll(); demoMission(false); renderMission(); go('mission'); }
  if (m.name === 'flow-mission-une-activite') { secteurTRS = false; resetAll(); demoMission(true); renderMission(); go('mission'); }
  if (m.name === 'flow-mission-recap') {
    secteurTRS = false; resetAll(); demoMission(false);
    ouvrirFin(); $('f-lieu').value = '8 rue André Gill 75018 Paris'; $('f-km').value = '10300';
    $('f-frais-0').checked = true; $('f-frais-3').checked = true;
    $('f-obs').value = 'Léger dysfonctionnement sur le matériel au départ de la tournée, sans impact sur la tournée.';
    fSubmit();
  }
  if (m.name === 'back') back();
});
