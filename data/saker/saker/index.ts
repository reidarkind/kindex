import type { Sak } from '../../../motor/src/modell.js';
import { sak as amazonWholeFoods } from './amazon-wholefoods-2017.js';
import { sak as airtours } from './airtours-first-choice-1999.js';
import { sak as arlaGefleorten } from './arla-gefleorten-1991.js';
import { sak as att } from './att-1982.js';
import { sak as colorLarvik } from './color-larvik-1996.js';
import { sak as coopIca } from './coop-ica-2015.js';
import { sak as dnbGjensidige } from './dnb-gjensidige-2003.js';
import { sak as evanston } from './evanston-highland-park-2000.js';
import { sak as exxonMobil } from './exxon-mobil-1999.js';
import { sak as gildePrior } from './gilde-prior-2006.js';
import { sak as googleDoubleclick } from './google-doubleclick-2007.js';
import { sak as googleSok } from './google-sok-2025.js';
import { sak as icaNg } from './ica-ng-2013.js';
import { sak as infomediaRetriever } from './infomedia-retriever-2025.js';
import { sak as leroyHavfisk } from './leroy-havfisk-2016.js';
import { sak as microsoft } from './microsoft-2001.js';
import { sak as millerCoors } from './miller-coors-2008.js';
import { sak as ngMckesson } from './ng-mckesson-2025.js';
import { sak as sasBraathens } from './sas-braathens-2001.js';
import { sak as satsElixia } from './sats-elixia-2014.js';
import { sak as shellYx } from './shell-yx-2008.js';
import { sak as siemensAlstom } from './siemens-alstom-2019.js';
import { sak as slbChampionx } from './slb-championx-2025.js';
import { sak as svedalaSkega } from './svedala-skega-1995.js';
import { sak as teliaTele2 } from './telia-tele2-2015.js';
import { sak as ticketmaster } from './ticketmaster-live-nation-2010.js';
import { sak as tomtomTeleAtlas } from './tomtom-teleatlas-2008.js';
import { sak as mestergruppenOptimera } from './mestergruppen-optimera-2026.js';
import { sak as whirlpoolMaytag } from './whirlpool-maytag-2006.js';

export const SAKER: Sak[] = [
  mestergruppenOptimera,
  icaNg, coopIca, teliaTele2, satsElixia, shellYx, infomediaRetriever, ngMckesson, slbChampionx, leroyHavfisk,
  siemensAlstom, tomtomTeleAtlas,
  att, microsoft, googleSok, amazonWholeFoods,
  evanston, whirlpoolMaytag, millerCoors, sasBraathens, airtours, ticketmaster, googleDoubleclick, exxonMobil,
  colorLarvik, dnbGjensidige, gildePrior, arlaGefleorten, svedalaSkega,
];
