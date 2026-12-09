import type { Sak } from '../../../motor/src/modell.js';
import { sak as amazonWholeFoods } from './amazon-wholefoods-2017.js';
import { sak as att } from './att-1982.js';
import { sak as coopIca } from './coop-ica-2015.js';
import { sak as googleSok } from './google-sok-2025.js';
import { sak as icaNg } from './ica-ng-2013.js';
import { sak as infomediaRetriever } from './infomedia-retriever-2025.js';
import { sak as leroyHavfisk } from './leroy-havfisk-2016.js';
import { sak as microsoft } from './microsoft-2001.js';
import { sak as satsElixia } from './sats-elixia-2014.js';
import { sak as shellYx } from './shell-yx-2008.js';
import { sak as siemensAlstom } from './siemens-alstom-2019.js';
import { sak as slbChampionx } from './slb-championx-2025.js';
import { sak as teliaTele2 } from './telia-tele2-2015.js';
import { sak as tomtomTeleAtlas } from './tomtom-teleatlas-2008.js';

export const SAKER: Sak[] = [
  icaNg, coopIca, teliaTele2, satsElixia, shellYx, infomediaRetriever, slbChampionx, leroyHavfisk,
  siemensAlstom, tomtomTeleAtlas,
  att, microsoft, googleSok, amazonWholeFoods,
];
