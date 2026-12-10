/**
 * Forklaringstabellen: for hvert tall motoren gir, formel (tekst og LaTeX), sats i
 * grunnlagsartikkelen, Lean-navn der satsen er maskinbevist, og forutsetning.
 * Webflaten slår opp `Tall.forklaring` her og trenger ingen egen kunnskap om teorien.
 *
 * Satsnumre og delnumre viser til docs/teori/grunnlagsartikkel.md. Lean-navn viser til
 * lean/Kindex/*.lean.
 */
import type { Tallklasse } from './modell.js';
import { FORKLARINGSTEKSTER_EN } from './forklaringer_en.js';
import type { Sprak } from './sprak.js';

export interface Forklaring {
  /** Kort navn på tallet, til overskrifter og tabellhoder. */
  navn: string;
  /** Hva tallet sier, i én eller to setninger. */
  beskrivelse: string;
  /** Formel i ren tekst. */
  formel: string;
  /** Formel i LaTeX (KaTeX-kompatibel). */
  latex: string;
  /** Sats eller del i grunnlagsartikkelen, f.eks. «Sats 2» eller «Del 6.5». */
  sats: string;
  /** Lean-navn der påstanden er maskinbevist. Tom når den ikke er det. */
  lean: string[];
  /** Status for påstanden: maskinbevist, bevist i teksten, litteratur eller definisjon. */
  status: 'lean' | 'tekst' | 'litteratur' | 'definisjon';
  /** Forutsetningene tallet hviler på. */
  forutsetning: string;
  klasse: Tallklasse;
  /** Enhet tallet er gitt i. */
  enhet: string;
  /**
   * Språkuavhengig anker til delen i grunnlagsartikkelen tallet hviler på, utledet av
   * delnummeret: del 7.4 → 'del-7-4', del 7 → 'del-7', tillegg A.2 → 'tillegg-a-2',
   * tillegg B → 'tillegg-b'. Se `ankerForDel`.
   */
  anker: string;
}

/** Tekstene i en forklaring som avhenger av språket. Formel og LaTeX kan overstyres der de inneholder ord. */
export interface Forklaringstekst {
  navn: string;
  beskrivelse: string;
  /** Sats eller del, f.eks. «Theorem 17» eller «Section 6.5». */
  sats: string;
  forutsetning: string;
  enhet: string;
  /** Bare når formelen på norsk inneholder norske ord. */
  formel?: string;
  /** Bare når LaTeX-formelen på norsk inneholder norske ord. */
  latex?: string;
}

/**
 * Anker fra delnummer i grunnlagsartikkelen: '7.4' → 'del-7-4', '7' → 'del-7', 'A.2' →
 * 'tillegg-a-2', 'B' → 'tillegg-b'.
 */
export function ankerForDel(del: string): string {
  const d = del.trim().toLowerCase().replace(/\./g, '-');
  return /^[a-z]/.test(d) ? `tillegg-${d}` : `del-${d}`;
}

const STRUKTURELL =
  'Koblingen mellom naboledd er den strukturelle: størst entropi gitt andelene og tilgangsmatrisen (del 2, tillegg A), kontrollert mot sats A9.';
const KUNDEVIS =
  'Leverandørene konkurrerer om hver kunde for seg, med andeler lik kundens leverandørportefølje i den strukturelle koblingen (del 5.2).';

const NB = {
  H: {
    navn: 'Leddets entropi H_t',
    beskrivelse: 'Shannon-entropien i andelene på leddet. e^H er det effektive antallet aktører målt med entropi. Høyere H betyr jevnere fordeling og lavere konsentrasjon.',
    formel: 'H_t = −Σ_i s_i ln s_i',
    latex: 'H_t = -\\sum_i s_i \\ln s_i',
    sats: 'Del 3.1',
    lean: [],
    status: 'definisjon',
    forutsetning: 'Andelene er målt i volum som når sluttforbruk.',
    klasse: 'identitet',
    enhet: 'nats',
  },
  e_H: {
    navn: 'Effektive aktører (entropi)',
    beskrivelse: 'e^H: antallet like store aktører som ville gitt samme entropi.',
    formel: 'e^(H_t)',
    latex: 'e^{H_t}',
    sats: 'Del 3.2',
    lean: [],
    status: 'definisjon',
    forutsetning: 'Andelene er målt i volum som når sluttforbruk.',
    klasse: 'identitet',
    enhet: 'antall',
  },
  HHI: {
    navn: 'HHI på leddet',
    beskrivelse: 'Herfindahl–Hirschman-indeksen på skalaen 0–1. Multipliser med 10 000 for punkter. Høyere HHI betyr høyere konsentrasjon.',
    formel: 'HHI_t = Σ_i s_i²',
    latex: '\\mathrm{HHI}_t = \\sum_i s_i^2',
    sats: 'Del 3.2',
    lean: [],
    status: 'definisjon',
    forutsetning: 'Andelene er målt i volum som når sluttforbruk.',
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  e_HHI: {
    navn: 'Effektive aktører (HHI)',
    beskrivelse: '1/HHI. Aldri større enn e^H (sats 3).',
    formel: '1/HHI_t',
    latex: '1/\\mathrm{HHI}_t',
    sats: 'Sats 3',
    lean: ['hhi_ge_exp_neg_entropy'],
    status: 'lean',
    forutsetning: 'Ingen.',
    klasse: 'identitet',
    enhet: 'antall',
  },
  h: {
    navn: 'Kundemøtt entropi h_t',
    beskrivelse:
      'Entropien i leverandørvalget på ledd t slik kundene på ledd t+1 møter det. K er summen av h_t. Lavere h_t betyr færre reelle leverandørvalg, altså mer konsentrasjon. Vis alltid h_t per ledd: K alene kan skjule en flaskehals (del 5.3).',
    formel: 'h_t = H(i_t | i_{t+1}) = H_t − I_t',
    latex: 'h_t = H(i_t \\mid i_{t+1}) = H_t - I_t',
    sats: 'Sats 2',
    lean: ['chain_rule'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'nats',
  },
  h_siste: {
    navn: 'Kundemøtt entropi h_T (siste ledd)',
    beskrivelse: 'På siste ledd møter forbrukerne leddets egen entropi.',
    formel: 'h_T = H_T',
    latex: 'h_T = H_T',
    sats: 'Sats 2',
    lean: ['chain_rule'],
    status: 'lean',
    forutsetning: 'Ingen.',
    klasse: 'identitet',
    enhet: 'nats',
  },
  e_minus_h: {
    navn: 'e^(−h_t)',
    beskrivelse: 'Den entropibaserte konsentrasjonen kundene møter. Høyere tall betyr mer konsentrasjon, motsatt av h_t. Kundemøtt HHI er aldri lavere (sats 3 og 7).',
    formel: 'e^(−h_t)',
    latex: 'e^{-h_t}',
    sats: 'Sats 7',
    lean: ['cond_concentration_bound', 'hhi_ge_exp_neg_entropy'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  I: {
    navn: 'Vertikal binding I_t',
    beskrivelse:
      'Den gjensidige informasjonen mellom ledd t og t+1. Null ved åpen tilgang; stiger når bindinger låser hvem som handler med hvem. Over ln 2 har bindingene halvert kundenes effektive leverandørantall (del 8.2).',
    formel: 'I_t = H_t + H_{t+1} − H(i_t, i_{t+1}) = H_t − h_t ≥ 0',
    latex: 'I_t = H_t - h_t \\ge 0',
    sats: 'Sats 1',
    lean: ['mutual_info_nonneg'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'nats',
  },
  g: {
    navn: 'Entropi nedover g_t',
    beskrivelse: 'Entropien i kundevalget slik leverandørene på ledd t møter det. Grunnlag for kjøpermakt (del 7.3).',
    formel: 'g_t = H(i_{t+1} | i_t) = H_{t+1} − I_t',
    latex: 'g_t = H(i_{t+1} \\mid i_t) = H_{t+1} - I_t',
    sats: 'Del 7.3',
    lean: ['chain_rule'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'nats',
  },
  K: {
    navn: 'K-index',
    beskrivelse: 'Shannon-entropien over veiene fra råvare til forbruker. Summen av h_t over leddene. Høyere K betyr flere reelle veier og lavere konsentrasjon.',
    formel: 'K = −Σ_ω p(ω) ln p(ω) = Σ_t h_t = Σ_t H_t − Σ_t I_t',
    latex: 'K = \\sum_{t=1}^{T} h_t = \\sum_t H_t - \\sum_t I_t',
    sats: 'Sats 1 og 2',
    lean: ['chain_rule', 'mutual_info_nonneg'],
    status: 'lean',
    forutsetning: `${STRUKTURELL} Kjeden settes sammen ledd for ledd som en Markov-kjede. Kjederegelen er maskinbevist for to ledd og følger ved induksjon for flere.`,
    klasse: 'identitet',
    enhet: 'nats',
  },
  e_K: {
    navn: 'Effektive veier e^K',
    beskrivelse: 'Det effektive antallet uavhengige veier fra råvare til forbruker. Færre effektive veier betyr mer konsentrasjon.',
    formel: 'e^K',
    latex: 'e^{K}',
    sats: 'Del 3',
    lean: [],
    status: 'definisjon',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'antall',
  },
  sum_H: {
    navn: 'Σ H_t',
    beskrivelse: 'Summen av leddenes entropier. Lik K ved åpen tilgang (sats 4), ellers større.',
    formel: 'Σ_t H_t',
    latex: '\\sum_t H_t',
    sats: 'Sats 4',
    lean: ['entropy_prod'],
    status: 'lean',
    forutsetning: 'Ingen.',
    klasse: 'identitet',
    enhet: 'nats',
  },
  sum_I: {
    navn: 'Σ I_t',
    beskrivelse: 'Den samlede vertikale bindingen. K = Σ H_t − Σ I_t.',
    formel: 'Σ_t I_t',
    latex: '\\sum_t I_t',
    sats: 'Sats 1',
    lean: ['mutual_info_nonneg'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'nats',
  },
  sti_hhi: {
    navn: 'Sti-HHI',
    beskrivelse:
      'Sannsynligheten for at to tilfeldige enheter gikk samme vei. Lik produktet av leddenes HHI ved åpen tilgang, og aldri over et ledds HHI. Høyere sti-HHI betyr mer konsentrasjon. Målet er ikke monotont under lukking: det kan falle når en lenke stenges, og peker da feil vei. Derfor er K bærebjelken.',
    formel: 'Σ_ω p(ω)²',
    latex: '\\sum_\\omega p(\\omega)^2',
    sats: 'Sats 4, del 3.2',
    lean: ['path_hhi_mul', 'path_sq_le_marginal_sq'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  hhi_kunde: {
    navn: 'Selger-HHI kunden møter',
    beskrivelse:
      'Det kundevektede snittet av HHI i hver kundes leverandørportefølje. Høyere betyr at kundene møter et mer konsentrert ledd. Under Cournot er snittets Lerner-indeks på leddet nøyaktig denne delt på ε (sats 7).',
    formel: 'HHI^kunde_t = Σ_j c_j · Σ_i (P_ij / c_j)²',
    latex: '\\mathrm{HHI}^{\\text{kunde}}_t = \\sum_j c_j \\sum_i \\left(\\frac{P_{ij}}{c_j}\\right)^2',
    sats: 'Sats 7, regnemotoren pkt. 5',
    lean: ['cond_concentration_bound'],
    status: 'lean',
    forutsetning: `${STRUKTURELL} ${KUNDEVIS}`,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  hhi_kunde_siste: {
    navn: 'Selger-HHI forbrukerne møter',
    beskrivelse: 'På siste ledd møter forbrukerne leddets egen HHI.',
    formel: 'HHI^kunde_T = HHI_T',
    latex: '\\mathrm{HHI}^{\\text{kunde}}_T = \\mathrm{HHI}_T',
    sats: 'Sats 7',
    lean: [],
    status: 'definisjon',
    forutsetning: 'Ingen.',
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  hhi_kjoper: {
    navn: 'Kjøper-HHI leverandøren møter',
    beskrivelse:
      'Det leverandørvektede snittet av HHI i hver leverandørs kundeportefølje. Mål for kjøpermakt: høyere betyr mer kjøpermakt. Under Cournot-oligopsoni er prisnedslaget denne delt på tilbudselastisiteten (del 7.3).',
    formel: 'HHI^kjøper_t = Σ_i r_i · Σ_j (P_ij / r_i)²',
    latex: '\\mathrm{HHI}^{\\text{kjøper}}_t = \\sum_i r_i \\sum_j \\left(\\frac{P_{ij}}{r_i}\\right)^2',
    sats: 'Del 7.3, regnemotoren pkt. 5',
    lean: [],
    status: 'tekst',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  hhi_per_kunde: {
    navn: 'HHI i kundens leverandørportefølje',
    beskrivelse: 'Konsentrasjonen denne kunden møter blant sine leverandører. Viser blant annet rivalenes kundemøtte HHI ved lukking (del 6.4).',
    formel: 'HHI_j = Σ_i (P_ij / c_j)²',
    latex: '\\mathrm{HHI}_j = \\sum_i (P_{ij}/c_j)^2',
    sats: 'Del 6.3–6.4',
    lean: [],
    status: 'definisjon',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  hhi_per_leverandor: {
    navn: 'HHI i leverandørens kundeportefølje',
    beskrivelse: 'Konsentrasjonen denne leverandøren møter blant sine kunder (kjøpermakt, del 6.5).',
    formel: 'HHI_i = Σ_j (P_ij / r_i)²',
    latex: '\\mathrm{HHI}_i = \\sum_j (P_{ij}/r_i)^2',
    sats: 'Del 6.5',
    lean: [],
    status: 'definisjon',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  kobling: {
    navn: 'Strukturell kobling',
    beskrivelse: 'Volumet på hver lenke i koblingen med størst entropi. Kontrollert mot sats A9 og dermed entydig (A5).',
    formel: 'P_ij = u_i · B_ij · v_j',
    latex: 'P_{ij} = u_i\\, B_{ij}\\, v_j',
    sats: 'Sats A2, A5, A6, A7, A9',
    lean: ['product_form_max_entropy_dead', 'max_entropy_coupling_unique', 'exists_scaling', 'max_entropy_is_product_form', 'sinkhorn_tendsto_after_dead_links'],
    status: 'lean',
    forutsetning:
      'Andelene og tilgangsmatrisen tillater minst én kobling (A1), og alle andeler er positive. Sinkhorn konvergerer mot koblingen når døde lenker er fjernet først (tillegg A.2); svaret kontrolleres i tillegg.',
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  dod_lenke: {
    navn: 'Død lenke',
    beskrivelse:
      'En åpen lenke som bærer null i enhver kobling som respekterer andelene og tilgangsmatrisen. Begrunnelsen er en mettet delmengde: aktørene i R kan bare levere til C, og andelene summerer likt.',
    formel: 'R bare til C, Σ_{i∈R} r_i = Σ_{j∈C} c_j ⇒ lenker inn i C fra utenfor R er døde',
    latex: '\\textstyle\\sum_{i\\in R} r_i = \\sum_{j \\in C} c_j \\Rightarrow P_{ij} = 0 \\;\\forall i \\notin R, j \\in C',
    sats: 'Sats A8',
    lean: ['dead_link_of_tight', 'engineDead_iff_dead', 'dead_iff_exists_tight'],
    status: 'lean',
    forutsetning:
      'Motoren finner én tillatt kobling med maks-flyt og merker lenken død når det ikke går noen vei fra kunden tilbake til leverandøren i restnettet. Kriteriet finner nøyaktig de døde lenkene, og A8 er uttømmende (begge maskinbevist). Numerisk regnes flyt ≤ 1e-11 som null.',
    klasse: 'identitet',
    enhet: '',
  },
  gjensidig_last: {
    navn: 'Gjensidig låst lenke',
    beskrivelse:
      'Leverandør i og kunde j er gjensidig låst når de øvrige leverandørene ikke dekker kundens volum og de øvrige kundene ikke tar unna leverandørens.',
    formel: 's_i + c_j > 1',
    latex: 's_i + c_j > 1',
    sats: 'Del 6.5',
    lean: [],
    status: 'tekst',
    forutsetning: 'Ren volumbetingelse ved gitte andeler. Forslag til visning, ikke kalibrert terskel.',
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  internvolum: {
    navn: 'Internvolum',
    beskrivelse:
      'Volum i den strukturelle koblingen mellom aktører i samme konsern. Internleveranser bærer ikke margin, så vertikal integrasjon uten lukking senker markup (del 6.2).',
    formel: 'Σ_{i,j samme konsern} P_ij',
    latex: '\\sum_{i \\sim j} P_{ij}',
    sats: 'Del 6.2',
    lean: [],
    status: 'tekst',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },

  // ---- Markup ------------------------------------------------------------------------
  markup_cournot_hhi: {
    navn: 'Markup-grense, Cournot (fra kundemøtt HHI)',
    beskrivelse:
      'Snittets Lerner-indeks på leddet under Cournot. Nedre grense; under Cournot med kundevis konkurranse er den eksakt.',
    formel: 'L̄_t ≥ HHI^kunde_t / ε',
    latex: '\\bar L_t \\ge \\mathrm{HHI}^{\\text{kunde}}_t / \\varepsilon',
    sats: 'Sats 5 og 7',
    lean: ['cournot_lerner', 'cournot_hhi', 'cond_concentration_bound'],
    status: 'lean',
    forutsetning: `Cournot med homogen vare og elastisitet ε. ${KUNDEVIS}`,
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },
  markup_cournot_entropi: {
    navn: 'Markup-grense, Cournot (fra entropi)',
    beskrivelse: 'Nedre grense for snittets Lerner-indeks fra den kundemøtte entropien.',
    formel: 'L̄_t ≥ e^(−h_t) / ε',
    latex: '\\bar L_t \\ge e^{-h_t}/\\varepsilon',
    sats: 'Sats 7',
    lean: ['cond_concentration_bound', 'hhi_ge_exp_neg_entropy'],
    status: 'lean',
    forutsetning: `Cournot med elastisitet ε. ${KUNDEVIS}`,
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },
  markup_logit_hhi: {
    navn: 'Markup-grense, logit-Bertrand (fra kundemøtt HHI)',
    beskrivelse:
      'Nedre grense for andelsvektet α·(p − c). Del på α for markup i kroner. Med utenforandel S₀ regnes andelene mot total etterspørsel.',
    formel: 'α·M̄_t ≥ 1 / (1 − (1 − S₀)·HHI^kunde_t)',
    latex: '\\alpha \\bar M_t \\ge \\frac{1}{1 - (1-S_0)\\,\\mathrm{HHI}^{\\text{kunde}}_t}',
    sats: 'Sats 5',
    lean: ['markup_ge_of_convex', 'logit_foc_common_markup', 'logit_best_response'],
    status: 'lean',
    forutsetning:
      'Bertrand med logit-etterspørsel (Anderson, de Palma og Thisse 1992). Markupformelen følger av førsteordensbetingelsen, som gir beste respons gitt rivalenes priser, og grensen gjelder enhver stigende og konveks markup-funksjon (alt maskinbevist).',
    klasse: 'grense',
    enhet: 'α·(p − c)',
  },
  markup_logit_entropi: {
    navn: 'Markup-grense, logit-Bertrand (fra entropi)',
    beskrivelse: 'Nedre grense for andelsvektet α·(p − c) fra den kundemøtte entropien.',
    formel: 'α·M̄_t ≥ 1 / (1 − (1 − S₀)·e^(−h_t))',
    latex: '\\alpha \\bar M_t \\ge \\frac{1}{1 - (1-S_0)\\,e^{-h_t}}',
    sats: 'Sats 5 og 7',
    lean: ['markup_ge_entropy_bound', 'cond_concentration_bound', 'logit_foc_common_markup', 'logit_best_response'],
    status: 'lean',
    forutsetning: 'Bertrand med logit-etterspørsel. Følger av sats 5 og 7 og markupformelen, som alle er maskinbevist; ikke maskinbevist som én sats.',
    klasse: 'grense',
    enhet: 'α·(p − c)',
  },
  markup_logit_eps_hhi: {
    navn: 'Markup-grense, logit-Bertrand med ε (fra kundemøtt HHI)',
    beskrivelse:
      'Nedre grense for snittets Lerner-indeks under logit når leddet har oppgitt ε i stedet for α. α·p settes til ε/(1 − s̄), der s̄ er andelsvektet andel (leddets HHI).',
    formel: 'L̄_t ≥ (1 − s̄) / (ε·(1 − (1 − S₀)·HHI^kunde_t))',
    latex: '\\bar L_t \\ge \\frac{1-\\bar s}{\\varepsilon\\,(1 - (1-S_0)\\,\\mathrm{HHI}^{\\text{kunde}}_t)}',
    sats: 'Sats 5',
    lean: ['markup_ge_of_convex', 'logit_foc_common_markup', 'logit_alpha_calibration'],
    status: 'lean',
    forutsetning:
      'Bertrand med logit-etterspørsel. Kalibreringen 1/α = p̄(1 − s̄)/ε (tillegg B.2) forutsetter samme pris p̄ for alle aktørene på leddet.',
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },
  markup_logit_eps_entropi: {
    navn: 'Markup-grense, logit-Bertrand med ε (fra entropi)',
    beskrivelse: 'Nedre grense for snittets Lerner-indeks fra den kundemøtte entropien, med α·p = ε/(1 − s̄).',
    formel: 'L̄_t ≥ (1 − s̄) / (ε·(1 − (1 − S₀)·e^(−h_t)))',
    latex: '\\bar L_t \\ge \\frac{1-\\bar s}{\\varepsilon\\,(1 - (1-S_0)\\,e^{-h_t})}',
    sats: 'Sats 5 og 7',
    lean: ['markup_ge_entropy_bound', 'cond_concentration_bound', 'logit_foc_common_markup', 'logit_alpha_calibration'],
    status: 'lean',
    forutsetning: 'Som over, med samme pris p̄ for alle aktørene. Følger av sats 5 og 7 og markupformelen, som alle er maskinbevist; ikke maskinbevist som én sats.',
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },
  markup_ces_hhi: {
    navn: 'Markup-grense, CES-Bertrand (fra kundemøtt HHI)',
    beskrivelse: 'Nedre grense for snittets Lerner-indeks under Bertrand med CES-etterspørsel.',
    formel: 'L̄_t ≥ 1 / (σ − (σ − 1)·HHI^kunde_t)',
    latex: '\\bar L_t \\ge \\frac{1}{\\sigma - (\\sigma-1)\\,\\mathrm{HHI}^{\\text{kunde}}_t}',
    sats: 'Sats 5',
    lean: ['markup_ge_of_convex', 'ces_foc_common_lerner', 'ces_best_response'],
    status: 'lean',
    forutsetning:
      'Bertrand med CES-etterspørsel og substitusjonselastisitet σ > 1 (Anderson, de Palma og Thisse 1992). Lerner-formelen følger av førsteordensbetingelsen, som gir beste respons gitt rivalenes priser (maskinbevist).',
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },
  markup_ces_entropi: {
    navn: 'Markup-grense, CES-Bertrand (fra entropi)',
    beskrivelse: 'Nedre grense for snittets Lerner-indeks fra den kundemøtte entropien.',
    formel: 'L̄_t ≥ 1 / (σ − (σ − 1)·e^(−h_t))',
    latex: '\\bar L_t \\ge \\frac{1}{\\sigma - (\\sigma-1)\\,e^{-h_t}}',
    sats: 'Sats 5 og 7',
    lean: ['markup_ge_entropy_bound', 'cond_concentration_bound', 'ces_foc_common_lerner', 'ces_best_response'],
    status: 'lean',
    forutsetning: 'Bertrand med CES-etterspørsel. Følger av sats 5 og 7 og Lerner-formelen, som alle er maskinbevist; ikke maskinbevist som én sats.',
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },
  kjede_cournot_sum: {
    navn: 'Σ Lerner over kjeden, Cournot',
    beskrivelse: 'Summen av leddenes Lerner-indekser under Cournot med kundevis konkurranse.',
    formel: 'Σ_t L̄_t = Σ_t HHI^kunde_t / ε_t',
    latex: '\\sum_t \\bar L_t = \\sum_t \\mathrm{HHI}^{\\text{kunde}}_t/\\varepsilon_t',
    sats: 'Sats 7',
    lean: ['cournot_hhi', 'cond_concentration_bound'],
    status: 'lean',
    forutsetning: `Cournot på hvert ledd. ${KUNDEVIS}`,
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },
  kjede_cournot_entropi: {
    navn: 'Entropigrensen for kjeden, Cournot',
    beskrivelse: 'Nedre grense for summen av Lerner-indekser fra h_t per ledd.',
    formel: 'Σ_t L̄_t ≥ Σ_t e^(−h_t) / ε_t',
    latex: '\\sum_t \\bar L_t \\ge \\sum_t e^{-h_t}/\\varepsilon_t',
    sats: 'Sats 7 og 8',
    lean: ['cond_concentration_bound'],
    status: 'lean',
    forutsetning: `Cournot på hvert ledd. ${KUNDEVIS}`,
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },
  kjede_cournot_K: {
    navn: 'K-grensen for kjeden, Cournot',
    beskrivelse:
      'Nedre grense for summen av Lerner-indekser fra K alene. Likhet krever at alle ledd er like konsentrerte; ellers ligger grensen under den faktiske summen (flaskehalsen, del 5.3).',
    formel: 'Σ_t L̄_t ≥ (T/ε) · e^(−K/T)',
    latex: '\\sum_t \\bar L_t \\ge \\frac{T}{\\varepsilon}\\, e^{-K/T}',
    sats: 'Sats 8',
    lean: ['chain_amgm'],
    status: 'lean',
    forutsetning: 'Cournot på hvert ledd. Med ulik ε per ledd brukes den største ε, som gir en gyldig, men løsere grense.',
    klasse: 'grense',
    enhet: 'Lerner-indeks',
  },

  // ---- Lukking og avhengighet -----------------------------------------------------------
  lambda: {
    navn: 'Lukkingspotensial Λ(s)',
    beskrivelse:
      'Det største fallet i K aktøren kan utløse ved å stenge egne lenker mot ett naboledd. Størst ved 50 %. En aktør midt i kjeden kan stenge begge veier og har da inntil det dobbelte.',
    formel: '−ΔK ≤ Λ(s) = −s ln s − (1 − s) ln(1 − s)',
    latex: '\\Delta K \\le \\Lambda(s) = -s\\ln s - (1-s)\\ln(1-s)',
    sats: 'Sats 16, A4',
    lean: ['closure_potential', 'closure_potential_maxent'],
    status: 'lean',
    forutsetning: 'Aktøren stenger bare lenker i egen rad (eller kolonne) mot ett naboledd; koblingen er den strukturelle.',
    klasse: 'grense',
    enhet: 'nats',
  },
  utnyttelse: {
    navn: 'Utnyttelsesgrad',
    beskrivelse:
      'Hvor mye av lukkingspotensialet som er realisert: informasjonen om motparten i spørsmålet «er det denne aktøren eller ikke», delt på Λ(s). Er aktøren den eneste som binder, er telleren lik I_t.',
    formel: 'I(1{i_t = a}; i_{t±1}) / Λ(s_a)',
    latex: '\\frac{I(\\mathbf 1\\{i_t = a\\};\\, i_{t\\pm1})}{\\Lambda(s_a)}',
    sats: 'Del 6.6, sats 16',
    lean: ['closure_potential'],
    status: 'tekst',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  maks_tilgangstap: {
    navn: 'Største mulige tilgangstap',
    beskrivelse:
      'En aktør med andel s kan høyst stenge lenker med masse s. Tilgangstapet er da høyst (1/α)·ln(1/(1 − s)) til faste priser. Tapet er her skrevet som et positivt tall. Tallet er gitt i nats; del på α for kroner per enhet.',
    formel: 'α·|ΔCS| ≤ −ln(1 − s)',
    latex: '\\alpha\\,|\\Delta CS| \\le -\\ln(1-s)',
    sats: 'Del 6.5, sats 10',
    lean: ['closure_CS'],
    status: 'lean',
    forutsetning: 'Logit over veier (del 7.1), faste priser.',
    klasse: 'grense',
    enhet: 'nats (α·kr)',
  },

  // ---- Ufullstendige data ----------------------------------------------------------------
  hhi_intervall: {
    navn: 'HHI-intervall ved ufullstendige data',
    beskrivelse:
      'Nedre grense er en atomistisk rest; øvre er en rest der ingen er større enn m. Vet man ikke at de største er observert, er m = r.',
    formel: 'Σ_obs s² ≤ HHI ≤ Σ_obs s² + min(m, r)·r',
    latex: '\\sum_{\\text{obs}} s_i^2 \\le \\mathrm{HHI} \\le \\sum_{\\text{obs}} s_i^2 + \\min(m,r)\\,r',
    sats: 'Sats 14',
    lean: ['residual_sq_ge', 'residual_sq_le'],
    status: 'lean',
    forutsetning: 'Observerte andeler summerer til dekningsgraden c; resten er r = 1 − c.',
    klasse: 'grense',
    enhet: 'andel (0–1)',
  },
  H_intervall: {
    navn: 'Entropi-intervall ved ufullstendige data',
    beskrivelse:
      'Begge grensene er maskinbevist. Øvre grense krever et tak N på antall uobserverte aktører; uten tak er entropien ubegrenset oppad.',
    formel: 'H_obs + r ln(1/min(m, r)) ≤ H ≤ H_obs + r ln(N/r)',
    latex: 'H_{\\text{obs}} + r\\ln\\frac{1}{\\min(m,r)} \\le H \\le H_{\\text{obs}} + r \\ln\\frac{N}{r}',
    sats: 'Sats 15',
    lean: ['residual_entropy_ge', 'residual_entropy_le'],
    status: 'lean',
    forutsetning: 'Øvre grense: resten er fordelt på høyst N aktører. N = antallTak − antall observerte.',
    klasse: 'grense',
    enhet: 'nats',
  },
  h_ukjent_kobling: {
    navn: 'h_t når koblingene er ukjente',
    beskrivelse:
      'Når det ikke er kjent hvem som handler med hvem, ligger h_t mellom full binding og den strukturelle verdien med de kjente bindingene.',
    formel: 'max(0, H_t − H_{t+1}) ≤ h_t ≤ h_t^struktur',
    latex: '\\max(0, H_t - H_{t+1}) \\le h_t \\le h_t^{\\text{struktur}}',
    sats: 'Del 9.2',
    lean: ['cond_entropy_bounds'],
    status: 'lean',
    forutsetning: 'Nedre grense er maskinbevist. Øvre grense er den strukturelle verdien, som har størst entropi blant koblingene med de kjente bindingene (del 2).',
    klasse: 'grense',
    enhet: 'nats',
  },
  K_ukjent_kobling: {
    navn: 'K når koblingene er ukjente',
    beskrivelse: 'K ligger mellom det største leddets entropi og summen av leddenes entropier.',
    formel: 'max_t H_t ≤ K ≤ Σ_t H_t',
    latex: '\\max_t H_t \\le K \\le \\sum_t H_t',
    sats: 'Del 9.2',
    lean: ['K_bounds_T', 'pathDist_K_bounds'],
    status: 'lean',
    forutsetning: 'Koblingene mellom naboledd er enige om andelene på leddet de deler.',
    klasse: 'grense',
    enhet: 'nats',
  },

  // ---- Endringer ---------------------------------------------------------------------------
  delta_hhi: {
    navn: 'ΔHHI',
    beskrivelse:
      'Endringen i leddets HHI. Positiv ΔHHI betyr mer konsentrasjon. For en horisontal fusjon av a og b er den 2·s_a·s_b. Fusjoner vurderes med ΔHHI, aldri med ΔK/α.',
    formel: 'ΔHHI = HHI_etter − HHI_før (= 2·s_a·s_b ved fusjon)',
    latex: '\\Delta\\mathrm{HHI} = 2\\,s_a s_b',
    sats: 'Del 6.1, sats 6',
    lean: ['merger_hhi'],
    status: 'lean',
    forutsetning: 'Andelene etter er summen av partenes andeler før (gitte andeler).',
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  delta_h: {
    navn: 'Δh_t',
    beskrivelse: 'Endringen i kundemøtt entropi på leddet. Negativ Δh_t betyr at kundene møter et mer konsentrert ledd. Bindinger senker h_t uten å endre en andel.',
    formel: 'Δh_t = h_t,etter − h_t,før',
    latex: '\\Delta h_t',
    sats: 'Sats 2',
    lean: ['chain_rule'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'nats',
  },
  delta_I: {
    navn: 'ΔI_t',
    beskrivelse: 'Endringen i vertikal binding mellom ledd t og t+1. Positiv ΔI_t betyr sterkere binding.',
    formel: 'ΔI_t = I_t,etter − I_t,før',
    latex: '\\Delta I_t',
    sats: 'Sats 1',
    lean: ['mutual_info_nonneg'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'nats',
  },
  delta_K: {
    navn: 'ΔK',
    beskrivelse:
      'Endringen i K, etter minus før. Negativ ΔK betyr færre reelle veier, altså mer konsentrasjon. Lukking kan aldri øke K (sats 11). ΔK er et mål på omruting, ikke et velferdsanslag: kronetall regnes aldri som ΔK/α.',
    formel: 'ΔK = Σ_t Δh_t',
    latex: '\\Delta K = \\sum_t \\Delta h_t',
    sats: 'Sats 2, 11',
    lean: ['chain_rule', 'kl_ge_neg_log_mass'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'nats',
  },
  delta_markup: {
    navn: 'Endring i markup-grense',
    beskrivelse: 'Endringen i den nedre markup-grensen på leddet. Det er grensen som flytter seg, ikke et anslag på faktisk markup.',
    formel: 'Δ m(HHI^kunde_t), Δ m(e^(−h_t))',
    latex: '\\Delta\\, m(\\cdot)',
    sats: 'Sats 5, 7',
    lean: ['markup_ge_of_convex'],
    status: 'lean',
    forutsetning: 'Samme konkurranseform og parameterspenn før og etter.',
    klasse: 'grense',
    enhet: 'som markup-grensen',
  },
  lukket_masse: {
    navn: 'Lukket masse q',
    beskrivelse: 'Sannsynlighetsmassen på veiene som stenges, målt i veifordelingen før lukkingen.',
    formel: 'q = Σ_{ω bruker en stengt lenke} p_før(ω)',
    latex: 'q = \\sum_{\\omega \\in \\text{stengt}} p(\\omega)',
    sats: 'Sats 10',
    lean: ['closure_formula'],
    status: 'lean',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'andel (0–1)',
  },
  lukkingstap: {
    navn: 'Tilgangstap ved lukking',
    beskrivelse:
      'Endringen i konsumentoverskudd når veier med masse q stenges, til faste priser. Tallet er negativt: konsumentoverskuddet faller. Med prisrespons er tapet minst så stort når hele aktører stenges ute. Gjelder bare lukking, aldri fusjoner.',
    formel: 'ΔCS = (1/α)·ln(1 − q)',
    latex: '\\Delta CS = \\frac{1}{\\alpha}\\ln(1-q)',
    sats: 'Sats 10 (og 17)',
    lean: ['closure_formula', 'closure_CS'],
    status: 'lean',
    forutsetning: 'Logit over veier med prisfølsomhet α (del 7.1). Faste priser.',
    klasse: 'grense',
    enhet: 'nats (α·kr) eller kr per enhet',
  },
  lukking_K_gulv: {
    navn: 'Gulv for ΔK ved lukking fra åpen tilgang',
    beskrivelse: 'Fra åpen tilgang faller K minst med −ln(1 − q). Tallet er størrelsen på fallet, skrevet som et positivt tall.',
    formel: '−ΔK ≥ −ln(1 − q)',
    latex: '-\\Delta K \\ge -\\ln(1-q)',
    sats: 'Sats 11',
    lean: ['kl_ge_neg_log_mass'],
    status: 'lean',
    forutsetning: 'Utgangspunktet er åpen tilgang.',
    klasse: 'grense',
    enhet: 'nats',
  },

  // ---- Nivåer og friksjon -------------------------------------------------------------------
  K_strukturelt: {
    navn: 'K, strukturelt nivå',
    beskrivelse: 'K fra andeler og åpne/stengte lenker: hva strukturen tillater. K er alltid høyest på dette nivået.',
    formel: 'K med A ∈ {0, 1}',
    latex: 'K^{\\text{struktur}}',
    sats: 'Del 7.4',
    lean: [],
    status: 'tekst',
    forutsetning: STRUKTURELL,
    klasse: 'identitet',
    enhet: 'nats',
  },
  K_friksjon: {
    navn: 'K, friksjonsnivå',
    beskrivelse: 'K fra andeler og en tilgangsmatrise med hemmede lenker, estimert fra observerte strømmer: hva hemmingene tillater.',
    formel: 'K med A estimert fra strømmer (opp til rad- og kolonneskalering)',
    latex: 'K^{\\text{friksjon}}',
    sats: 'Del 7.4, sats A3',
    lean: ['cross_ratio_invariant'],
    status: 'tekst',
    forutsetning:
      'Modellen er mettet: A fanger alt parspesifikt, også geografi og vane. Ankerlenkene antas friksjonsfrie. De trengs for å lese nivået på A, ikke for K på friksjonsnivå, så lenge alle aktører med andel har strøm: da absorberer Sinkhorn skaleringen.',
    klasse: 'modellanslag',
    enhet: 'nats',
  },
  K_realisert: {
    navn: 'K, realisert nivå',
    beskrivelse: 'K fra faktiske volumstrømmer: hva som skjer. Ingen fast ordning mot friksjonsnivået.',
    formel: 'K = Σ_t H(i_t | i_{t+1}) fra observerte strømmer',
    latex: 'K^{\\text{realisert}}',
    sats: 'Del 7.4',
    lean: ['chain_rule', 'path_entropy_le_kReal'],
    status: 'lean',
    forutsetning: 'Strømmene er observert for alle leddpar; veifordelingen settes sammen som en Markov-kjede. Den faktiske veientropien er høyst dette tallet.',
    klasse: 'identitet',
    enhet: 'nats',
  },
  kryssforhold: {
    navn: 'Kryssforhold',
    beskrivelse: 'Skaleringsfrie størrelser i tilgangsmatrisen. På produktform er de like i strømmene og i A.',
    formel: 'A_ij·A_kl / (A_il·A_kj)',
    latex: '\\frac{A_{ij}A_{kl}}{A_{il}A_{kj}}',
    sats: 'Sats A3',
    lean: ['cross_ratio_invariant'],
    status: 'lean',
    forutsetning: 'Strømmene har produktform.',
    klasse: 'identitet',
    enhet: '',
  },
  friksjon_A: {
    navn: 'Estimert friksjon A_ij',
    beskrivelse: 'Tilgangsverdien på lenken estimert fra strømmene, normert med ankerlenkene (A = 1 på ankrene). Deler ankrene aktørene i c komponenter, er A bestemt på lenker innenfor hver komponent, mens lenker mellom komponentene er ikke identifisert: c − 1 faktorer mellom dem er ukjente (sats 20 c).',
    formel: 'A_ij = F_ij / (u_i · v_j), u_i·v_j = F_ij på ankerlenkene',
    latex: 'A_{ij} = F_{ij}/(u_i v_j)',
    sats: 'Del 7.4, sats 20 c og A3',
    lean: ['anchor_identification', 'anchor_components', 'anchor_components_realizable', 'anchor_normalisation_iff', 'anchor_tree_normalisation', 'cross_ratio_invariant'],
    status: 'lean',
    forutsetning: 'Modellen er mettet; ankerlenkene er friksjonsfrie. A er identifisert på lenker der selger og kjøper henger sammen gjennom ankre.',
    klasse: 'modellanslag',
    enhet: '0–1',
  },

  // ---- Kalibrering -------------------------------------------------------------------------
  kalibrering_cournot: {
    navn: 'Kalibrert ε (Cournot)',
    beskrivelse: 'Elastisiteten som gjør Cournot-modellen forenlig med observert snittmargin og HHI.',
    formel: 'ε = HHI / L̄ (per aktør: ε = s_i / L_i)',
    latex: '\\varepsilon = \\mathrm{HHI}/\\bar L',
    sats: 'Regnemotoren pkt. 11',
    lean: ['cournot_lerner', 'cournot_hhi'],
    status: 'lean',
    forutsetning: 'Atferd og elastisitet kan ikke skilles fra marginen alene. Regnskapsmargin er ikke markup.',
    klasse: 'modellanslag',
    enhet: '',
  },
  kalibrering_logit: {
    navn: 'Kalibrert α (logit)',
    beskrivelse: 'Prisfølsomheten som gjør logit-Bertrand forenlig med bedriftens margin og andel.',
    formel: 'α = 1 / ((p − c)(1 − s))',
    latex: '\\alpha = \\frac{1}{(p-c)(1-s)}',
    sats: 'Regnemotoren pkt. 11',
    lean: ['logit_foc_common_markup'],
    status: 'lean',
    forutsetning: 'Atferd og elastisitet kan ikke skilles fra marginen alene. Regnskapsmargin er ikke markup.',
    klasse: 'modellanslag',
    enhet: '1/kr',
  },
  kalibrering_ces: {
    navn: 'Kalibrert σ (CES)',
    beskrivelse: 'Substitusjonselastisiteten som gjør CES-Bertrand forenlig med bedriftens Lerner-indeks og andel.',
    formel: 'σ = (1/L − s) / (1 − s)',
    latex: '\\sigma = \\frac{1/L - s}{1-s}',
    sats: 'Regnemotoren pkt. 11',
    lean: ['ces_foc_common_lerner'],
    status: 'lean',
    forutsetning: 'Atferd og elastisitet kan ikke skilles fra marginen alene. Regnskapsmargin er ikke markup.',
    klasse: 'modellanslag',
    enhet: '',
  },

  // ---- Fusjonssimulering (tillegg B) ----------------------------------------------------
  fusjon_cournot_pris: {
    navn: 'Prisendring etter fusjon (Cournot)',
    beskrivelse:
      'Simulert endring i markedsprisen når partene slår seg sammen og produserer ved det billigste anlegget. Virker som om den minste parten forsvinner. Modellanslag, ikke grense.',
    formel: 'P₁/P₀ − 1 = s_min / (ε(n − 1) − 1)',
    latex: '\\frac{P_1}{P_0} - 1 = \\frac{s_{\\min}}{\\varepsilon (n-1) - 1}',
    sats: 'Sats B1 (tillegg B.1)',
    lean: ['cournot_calibration', 'b1_price', 'b1_no_eq', 'eq_unique', 'eq_best_response'],
    status: 'lean',
    forutsetning:
      'Homogen vare, Cournot, konstante marginalkostnader kalibrert fra c_i = 1 − s_i/ε, etterspørsel Q = Q₀·P^(−ε). Krever ε(n − 1) > 1; ellers finnes ingen likevekt etter fusjonen. At Kuhn–Tucker-betingelsene gir beste respons, er maskinbevist (tillegg B.1). Ingen effektivitetsgevinst, nyetablering eller samordning.',
    klasse: 'modellanslag',
    enhet: '%',
  },
  fusjon_cournot_tap: {
    navn: 'Tap i konsumentoverskudd (Cournot)',
    beskrivelse: 'Arealet under etterspørselskurven mellom gammel og ny pris, med markedsstørrelsen M før fusjonen.',
    formel: 'ΔW = M·(P₁^(1−ε) − 1)/(1 − ε)  (M·ln P₁ når ε = 1)',
    latex: '\\Delta W = M\\,\\frac{P_1^{1-\\varepsilon} - 1}{1-\\varepsilon}',
    sats: 'Tillegg B.1',
    lean: ['b1_welfare_integral', 'b1_welfare_integral_one', 'b1_welfare_cs', 'b1_welfare_bounds', 'b1_welfare'],
    status: 'lean',
    forutsetning: 'Som for prisendringen; konstant elastisitet over hele prisendringen.',
    klasse: 'modellanslag',
    enhet: 'mill. kr/år',
  },
  fusjon_cournot_kompenserende: {
    navn: 'Kompenserende kostnadsreduksjon (Cournot)',
    beskrivelse:
      'Hvor mye marginalkostnaden ved det billigste anlegget må falle for at prisen skal bli uendret. Et krav, ikke et anslag på gevinstene.',
    formel: 'Δc*/P₀ = s_min/ε  (generelt c_m = Σ c_j − (k − 1)·P)',
    latex: '\\Delta c^*/P_0 = s_{\\min}/\\varepsilon',
    sats: 'Sats B1 (tillegg B.1)',
    lean: ['b1_compensating', 'b1_delta_c', 'compensating_general', 'compensating_cost_pos', 'compensating_delta', 'compensating_delta_two'],
    status: 'lean',
    forutsetning:
      'Finnes bare når partenes samlede andel er under ε; ellers må c_m være ≤ 0, og appen viser «finnes ikke». Betingelsen c_m = c_a + c_b − P gjelder for enhver etterspørselsform (Farrell og Shapiro 1990). Med flere enn to parter er Δc*/P₀ = (Σ partenes andeler − den største)/ε, også maskinbevist.',
    klasse: 'modellanslag',
    enhet: '% av pris',
  },
  fusjon_logit_pris: {
    navn: 'Prisendring etter fusjon (logit)',
    beskrivelse:
      'Simulert prisendring i multiprodukt-logit-Bertrand med utenforalternativ. Typene identifiseres fra andelene og S₀, partenes typer legges sammen, og likevekten løses på nytt. Andelsvektet over aktørene før.',
    formel: 'α·Δp_f = m_f,etter − m_f,før;  Δp/p̄ = α·Δp·(1 − s̄)/ε,  s̄ = Σ S_f²/Σ S_f',
    latex: '\\frac{\\Delta p}{\\bar p} = (m_{\\text{etter}} - m_{\\text{før}})\\,\\frac{1-\\bar s}{\\varepsilon}',
    sats: 'Sats B2 (tillegg B.2, del 7.5)',
    lean: ['logit_calibration', 'equilibrium_unique_logit', 'price_equilibrium_existsUnique', 'logit_best_response', 'logit_alpha_calibration'],
    status: 'lean',
    forutsetning:
      'Bertrand, logit-etterspørsel, konstante marginalkostnader, S₀ > 0. Kalibreringen 1/α = p̄(1 − s̄)/ε forutsetter samme pris p̄ for alle aktørene. Identifikasjon, entydig likevekt og at førsteordensbetingelsene gir beste respons, er maskinbevist.',
    klasse: 'modellanslag',
    enhet: '%',
  },
  fusjon_logit_tap: {
    navn: 'Tap i konsumentoverskudd (logit)',
    beskrivelse: 'Endringen i log-summen per kjøp, α·ΔCS = ln(𝒜_etter/𝒜_før), ganget med antall kjøp og omregnet til kroner med 1/α. Tapet vises som et positivt tall.',
    formel: 'ΔW = M/(1 − S₀) · (1 − s̄)/ε · |ln(𝒜_etter/𝒜_før)|',
    latex: '\\Delta W = \\frac{M}{1-S_0}\\cdot\\frac{1-\\bar s}{\\varepsilon}\\cdot\\left|\\ln\\frac{\\mathcal{A}_{\\text{etter}}}{\\mathcal{A}_{\\text{før}}}\\right|',
    sats: 'Tillegg B.2',
    lean: [],
    status: 'litteratur',
    forutsetning: 'Log-summen som mål på konsumentoverskudd (Small og Rosen 1981); 1/α = p̄·(1 − s̄)/ε, som forutsetter samme pris p̄ for alle aktørene.',
    klasse: 'modellanslag',
    enhet: 'mill. kr/år',
  },
  fusjon_logit_kompenserende: {
    navn: 'Kompenserende kostnadsreduksjon (logit)',
    beskrivelse:
      'Den like reduksjonen i marginalkostnad på alle den fusjonertes produkter som holder 𝒜 og dermed forbrukerne skadesløse. Lukket form; ingen ytre rotfinning.',
    formel: 'α·Δc* = ln φ,  φ = x*_m·e^(1/(1−S*_m))/T_m;  Δc*/p̄ = ln φ·(1 − s̄)/ε',
    latex: '\\alpha\\,\\Delta c^* = \\ln\\varphi',
    sats: 'Sats B3 (tillegg B.2)',
    lean: ['logit_compensating', 'xStar_merger'],
    status: 'lean',
    forutsetning:
      'Som for prisendringen. Krever x*_m > 0, som alltid holder ved en ren fusjon. φ er den minste faktoren som holder forbrukerne skadesløse. Et krav til gevinstene, ikke et anslag på dem.',
    klasse: 'modellanslag',
    enhet: '% av snittpris',
  },
  fusjon_ces_pris: {
    navn: 'Prisendring etter fusjon (CES)',
    beskrivelse: 'Simulert relativ prisendring i CES-Bertrand med utenforalternativ, fra endringen i Lerner-indeksene. Andelsvektet over aktørene før.',
    formel: 'p_etter/p_før = (1 − L_før)/(1 − L_etter),  L = 1/(σ − (σ − 1)S)',
    latex: '\\frac{p_{\\text{etter}}}{p_{\\text{før}}} = \\frac{1-L_{\\text{før}}}{1-L_{\\text{etter}}}',
    sats: 'Tillegg B.3 (identifikasjon som sats B2)',
    lean: ['ces_calibration', 'ces_equilibrium_existsUnique', 'ces_best_response'],
    status: 'lean',
    forutsetning: 'Bertrand, CES-etterspørsel med fast utgift på sektoren, σ > 1, S₀ > 0, konstante marginalkostnader.',
    klasse: 'modellanslag',
    enhet: '%',
  },
  fusjon_ces_tap: {
    navn: 'Tap i konsumentoverskudd (CES)',
    beskrivelse: 'Kompenserende variasjon: hvor mye utgiften Y = M/(1 − S₀) måtte øke for å holde nytten uendret.',
    formel: 'ΔW = Y·[(H_før/H_etter)^(1/(σ−1)) − 1]',
    latex: '\\Delta W = Y\\left[\\left(\\frac{H_{\\text{før}}}{H_{\\text{etter}}}\\right)^{1/(\\sigma-1)} - 1\\right]',
    sats: 'Tillegg B.3',
    lean: ['ces_indirect_utility', 'ces_log_V', 'ces_cv_spec', 'closure_cv_ces'],
    status: 'lean',
    forutsetning: 'Som for prisendringen; kompenserende variasjon i CES-nytte.',
    klasse: 'modellanslag',
    enhet: 'mill. kr/år',
  },
  fusjon_ces_kompenserende: {
    navn: 'Kompenserende kostnadsreduksjon (CES)',
    beskrivelse: 'Den proporsjonale reduksjonen i marginalkostnaden til den fusjonerte som holder H og dermed forbrukerne skadesløse.',
    formel: 'δ = 1 − φ^(−1/(σ−1)),  φ = T*/T_m',
    latex: '\\delta = 1 - \\varphi^{-1/(\\sigma-1)}',
    sats: 'Tillegg B.3 (som sats B3)',
    lean: ['ces_compensating'],
    status: 'lean',
    forutsetning: 'Som for prisendringen. Krever S*_m > 0, som alltid holder ved en ren fusjon. Et krav til gevinstene, ikke et anslag på dem.',
    klasse: 'modellanslag',
    enhet: '% av marginalkostnad',
  },
  tiltak_pris: {
    navn: 'Prisendring etter fusjon med salg (tiltak)',
    beskrivelse:
      'Simulert prisendring når fusjonen kombineres med salg av en del av virksomheten, for eksempel butikker. I logit og CES flyttes den solgte delen av den fusjonerte aktørens type til kjøperen i forhold til andelen som selges (typen er summen over produktene, og produktene til én aktør har samme markup). I Cournot tar kjøperen med seg kostnaden til den solgte delen; den nye aktøren får den laveste kostnaden den eier. Likevekten løses på nytt med alle stegene på leddet. Andelsvektet over aktørene før.',
    formel: 'T_kjøper,etter = T_kjøper + (δ/s_selger)·T_selger;  T_selger,etter = (1 − δ/s_selger)·T_selger;  Δp som i B.1–B.3',
    latex: 'T_{k}^{\\text{etter}} = T_k + \\frac{\\delta}{s_s}\\,T_s,\\quad T_{s}^{\\text{etter}} = \\Bigl(1-\\frac{\\delta}{s_s}\\Bigr)T_s',
    sats: 'Tillegg B.1–B.3, utvidet med salg',
    lean: [],
    status: 'tekst',
    forutsetning:
      'Som for fusjonssimuleringen. I tillegg: den solgte delen kommer forholdsmessig fra partene, og den har samme attraktivitet og kostnad hos kjøperen som hos selgeren. Hvilke butikker som selges og hvor de ligger (lokale markeder), er ikke med.',
    klasse: 'modellanslag',
    enhet: '%',
  },

  // ---- Terskler ------------------------------------------------------------------------------
  terskel_entropi: {
    navn: 'Entropi-ekvivalent til en HHI-terskel',
    beskrivelse:
      'Er h_t under ln(10 000/HHI*), er kundemøtt HHI over HHI*. Det motsatte gjelder ikke: entropitersklene er mildere enn HHI-tersklene, altså flagger de færre ledd.',
    formel: 'h* = ln(10 000 / HHI*) = ln(1/HHI*) på skala 0–1',
    latex: 'h^* = \\ln(1/\\mathrm{HHI}^*)',
    sats: 'Sats 12',
    lean: ['hhi_ge_exp_neg_entropy', 'cond_concentration_bound'],
    status: 'lean',
    forutsetning: 'Følger av sats 3 og 7.',
    klasse: 'grense',
    enhet: 'nats',
  },
  terskel_kjede: {
    navn: 'Kjedeterskel',
    beskrivelse: 'Er K under T·ln(1/HHI*), har minst ett ledd h_t under ln(1/HHI*). Et K over grensen frikjenner ikke.',
    formel: 'K < T·ln(1/HHI*) ⇒ ∃t: h_t < ln(1/HHI*)',
    latex: 'K < T \\ln(1/\\mathrm{HHI}^*) \\Rightarrow \\exists t: h_t < \\ln(1/\\mathrm{HHI}^*)',
    sats: 'Sats 13',
    lean: ['chain_threshold', 'chain_threshold_hhi'],
    status: 'lean',
    forutsetning: 'Gjennomsnittet kan ikke ligge under alle leddene.',
    klasse: 'grense',
    enhet: 'nats',
  },

  // ---- Saksbiblioteket ------------------------------------------------------------------------
  saksvurdering: {
    navn: 'Kindex-beslutning i en sak',
    beskrivelse:
      'En åpen regel som gjør tallene i en sak om til en av tre beslutninger: ingen grunn til inngrep, bør undersøkes eller grunnlag for inngrep. Den bygger på ΔHHI mot terskelsettet som gjaldt da vedtaket ble fattet, simulert snittprisendring, døde lenker og rivalenes kundemøtte HHI. Kindex er et screeningverktøy; regelen ser bare på tallene.',
    formel:
      'Grunnlag: (utenfor trygg havn og simulert snittpris > 5 %) eller nye døde lenker eller rival-HHI^kunde > 2 500 og økende eller umulig lukking. Ingen grunn: alle fusjoner i trygg havn, ingen stengte lenker, vertikal integrasjon med hver part < 30 % og HHI < 2 000. Ellers: bør undersøkes.',
    latex:
      '\\text{grunnlag} \\iff (\\neg\\text{trygg} \\wedge \\overline{\\Delta p} > 5\\,\\%) \\vee \\text{døde lenker} \\vee \\mathrm{HHI}^{\\text{kunde}}_{\\text{rival}} > 2\\,500 \\vee \\text{umulig lukking}',
    sats: 'Del 8.3',
    lean: [],
    status: 'definisjon',
    forutsetning:
      'Simuleringen holder kostnadene faste: ingen synergier, nyetablering eller samordning. Lokale markeder, kjøpermakt, innovasjon og «failing firm» vurderes ikke. For oppsplitting og atferd gjelder regelen strukturen før (status quo).',
    klasse: 'modellanslag',
    enhet: 'beslutning',
  },
  ettertid: {
    navn: 'Myndigheten og Kindex i ettertid',
    beskrivelse:
      'En åpen regel som dømmer myndighetens vedtak og Kindex-beslutningen mot det som faktisk skjedde: traff, bommet, delvis eller uavklart. Hva som skjedde (konkurransen svekket, holdt eller uavklart) bygger bare på dokumenterte senere utviklinger med kilder, aldri på Kindex. Er utviklingen uavklart, er dommen uavklart. Der saken er uavklart eller grunnlaget svakt, viser saken hva som ville avgjort den, og regelen gir dommene for begge utfallene (svekket og holdt).',
    formel:
      'Myndigheten: omgjort pga. feil grunnlag ⇒ bommet; godkjent (med eller uten vilkår) og svekket ⇒ bommet, og holdt ⇒ traff; stanset og faren bekreftet ⇒ traff, og holdt ⇒ uavklart; oppsplitting ikke pålagt og svekket ⇒ bommet, og holdt ⇒ traff. Kindex: varslet (grunnlag eller bør undersøkes) og svekket ⇒ traff; ingen grunn og svekket ⇒ bommet; ingen grunn og holdt ⇒ traff; bør undersøkes og holdt ⇒ delvis; grunnlag og holdt ⇒ bommet bare når godkjent som meldt.',
    latex: '\\text{dom} = f(\\text{utfall}, \\text{beslutning}, \\text{utvikling}, \\text{omgjort})',
    sats: 'Del 8.3',
    lean: [],
    status: 'definisjon',
    forutsetning:
      'Utviklingen er en vurdering av dokumenterte kilder (ex post-studier, senere vedtak og dommer, andeler og priser), og mange saker er uavklarte. Uten kontrafaktisk sammenligning kan en svekkelse også ha andre årsaker enn vedtaket. Omgjøring påvirker bare myndighetens dom.',
    klasse: 'modellanslag',
    enhet: 'dom',
  },
} as const satisfies Record<string, Omit<Forklaring, 'anker'>>;

export type ForklaringId = keyof typeof NB;

/** Delen i grunnlagsartikkelen hver forklaring hører til. Ankeret utledes av denne. */
const DEL: Record<ForklaringId, string> = {
  H: '3.1',
  e_H: '3.2',
  HHI: '3.2',
  e_HHI: '3.2',
  h: '3.1',
  h_siste: '3.1',
  e_minus_h: '5.2',
  I: '3.1',
  g: '7.3',
  K: '3.1',
  e_K: '3',
  sum_H: '3.2',
  sum_I: '3.1',
  sti_hhi: '3.2',
  hhi_kunde: '5.2',
  hhi_kunde_siste: '5.2',
  hhi_kjoper: '7.3',
  hhi_per_kunde: '6.3',
  hhi_per_leverandor: '6.5',
  kobling: 'A',
  dod_lenke: 'A.2',
  gjensidig_last: '6.5',
  internvolum: '6.2',
  markup_cournot_hhi: '5.2',
  markup_cournot_entropi: '5.2',
  markup_logit_hhi: '4.2',
  markup_logit_entropi: '4.2',
  markup_logit_eps_hhi: '4.2',
  markup_logit_eps_entropi: '4.2',
  markup_ces_hhi: '4.2',
  markup_ces_entropi: '4.2',
  kjede_cournot_sum: '5.2',
  kjede_cournot_entropi: '5.2',
  kjede_cournot_K: '5.2',
  lambda: '6.6',
  utnyttelse: '6.6',
  maks_tilgangstap: '6.5',
  hhi_intervall: '9.1',
  H_intervall: '9.1',
  h_ukjent_kobling: '9.2',
  K_ukjent_kobling: '9.2',
  delta_hhi: '6.1',
  delta_h: '3.1',
  delta_I: '3.1',
  delta_K: '7.1',
  delta_markup: '4.2',
  lukket_masse: '7.1',
  lukkingstap: '7.1',
  lukking_K_gulv: '7.1',
  K_strukturelt: '7.4',
  K_friksjon: '7.4',
  K_realisert: '7.4',
  kryssforhold: 'A',
  friksjon_A: '7.4',
  kalibrering_cournot: '4.1',
  kalibrering_logit: '4.1',
  kalibrering_ces: '4.1',
  fusjon_cournot_pris: 'B.1',
  fusjon_cournot_tap: 'B.1',
  fusjon_cournot_kompenserende: 'B.1',
  fusjon_logit_pris: 'B.2',
  fusjon_logit_tap: 'B.2',
  fusjon_logit_kompenserende: 'B.2',
  fusjon_ces_pris: 'B.3',
  fusjon_ces_tap: 'B.3',
  fusjon_ces_kompenserende: 'B.3',
  tiltak_pris: 'B',
  terskel_entropi: '8.1',
  terskel_kjede: '8.1',
  saksvurdering: '8.3',
  ettertid: '8.3',
};

const IDER = Object.keys(NB) as ForklaringId[];

/** Forklaringstabellen på norsk (bakoverkompatibel). Webflaten slår opp `Tall.forklaring` her. */
export const FORKLARINGER: Record<ForklaringId, Forklaring> = Object.fromEntries(
  IDER.map((id) => [id, { ...NB[id], lean: [...NB[id].lean], anker: ankerForDel(DEL[id]) }]),
) as Record<ForklaringId, Forklaring>;

/** Forklaringstabellen på engelsk. Formel, LaTeX, Lean-navn, status, klasse og anker er felles med norsk. */
export const FORKLARINGER_EN: Record<ForklaringId, Forklaring> = Object.fromEntries(
  IDER.map((id) => [id, { ...FORKLARINGER[id], ...FORKLARINGSTEKSTER_EN[id] }]),
) as Record<ForklaringId, Forklaring>;

/** Alle forklaringene på valgt språk. */
export function forklaringer(sprak?: Sprak): Record<ForklaringId, Forklaring> {
  return sprak === 'en' ? FORKLARINGER_EN : FORKLARINGER;
}

/** Om id-en er en kjent forklaring. */
export function erForklaringId(id: string): id is ForklaringId {
  return Object.prototype.hasOwnProperty.call(NB, id);
}

/** Slår opp forklaringen til et tall på valgt språk (standard 'nb'). Ukjent id kaster en feil. */
export function forklaring(id: string, sprak?: Sprak): Forklaring {
  if (!erForklaringId(id)) throw new Error(sprak === 'en' ? `Unknown explanation id: ${id}` : `Ukjent forklaring: ${id}`);
  return forklaringer(sprak)[id];
}

/** Type I- og type II-risiko per bruk av indeksen (grunnlagsartikkelen del 8.3). */
export const RISIKO_PER_BRUK = [
  {
    bruk: 'Nivå på et ledd (h_t under terskel)',
    typeI: 'lav',
    typeII: 'reell',
    betydning: 'Konsentrasjonen er over terskelen, også målt med HHI.',
  },
  {
    bruk: 'Horisontal fusjon (ΔHHI)',
    typeI: 'som i dagens praksis',
    typeII: 'som i dagens praksis',
    betydning: 'Samme test som tilsynene bruker.',
  },
  {
    bruk: 'Vertikal lukking (fall i h_t)',
    typeI: 'avhenger av gevinsten',
    typeII: 'lav for tilgangstap',
    betydning: 'Tilgangen er svekket og kundemøtt konsentrasjon har økt; nettoeffekten er åpen.',
  },
  {
    bruk: 'Vertikal integrasjon uten lukking',
    typeI: 'ingen',
    typeII: 'reell',
    betydning: 'Indeksen gir ikke utslag.',
  },
] as const;

/** Én rad i risikotabellen. */
export interface Risikorad {
  bruk: string;
  typeI: string;
  typeII: string;
  betydning: string;
}

/** Risikotabellen på engelsk (samme rekkefølge som RISIKO_PER_BRUK). */
export const RISIKO_PER_BRUK_EN: readonly Risikorad[] = [
  {
    bruk: 'Level at a stage (h_t below threshold)',
    typeI: 'low',
    typeII: 'real',
    betydning: 'Concentration is above the threshold, also when measured by HHI.',
  },
  {
    bruk: 'Horizontal merger (ΔHHI)',
    typeI: 'as in current practice',
    typeII: 'as in current practice',
    betydning: 'The same test the competition authorities use.',
  },
  {
    bruk: 'Vertical closure (fall in h_t)',
    typeI: 'depends on the efficiency gain',
    typeII: 'low for the access loss',
    betydning: 'Access has weakened and customer-facing concentration has risen; the net effect is open.',
  },
  {
    bruk: 'Vertical integration without foreclosure',
    typeI: 'none',
    typeII: 'real',
    betydning: 'The index does not register it.',
  },
];

/** Type I- og type II-risiko per bruk på valgt språk (grunnlagsartikkelen del 8.3). */
export function risikoPerBruk(sprak?: Sprak): readonly Risikorad[] {
  return sprak === 'en' ? RISIKO_PER_BRUK_EN : RISIKO_PER_BRUK;
}

/** Ankeret til delen om type I- og type II-risiko (del 8.3). */
export const RISIKO_ANKER = ankerForDel('8.3');
