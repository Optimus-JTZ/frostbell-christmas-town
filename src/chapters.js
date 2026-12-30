import {classroom} from './school-halls.js';
import {dressMarket} from './market-scenes.js';
import {clouds,ribbons,pots,tailor} from './handmade.js';
import {inn,hugs,fernhouse,nesting,butterflies,foxden} from './forest-rooms.js';
import {nutwood,ponies,waltz,pinebooks,press} from './old-quarter.js';
import {harbour,kites,flyers,cape,watermill} from './tidal.js';
import {cocoaCafe,candy,icecream,biscuit,pastryShop} from './oven-shop.js';
import {palace,firefly,atlas,globeHouse,observatory} from './sky-houses.js';
import {switchHouse,tower,depot,miniature} from './rail-theatres.js';
import {Studio} from './boutique.js';

// Same index as maker-names.js and the exterior town entrances.
const rooms=[
  nutwood,clouds,inn,harbour,hugs,palace,candy,fernhouse,nesting,firefly,
  icecream,atlas,globeHouse,ribbons,ponies,kites,waltz,biscuit,switchHouse,miniature,
  flyers,pots,pinebooks,cocoaCafe,tailor,butterflies,cape,press,foxden,pastryShop,
  watermill,tower,depot,observatory
];
export function buildShop(set){
  const b=new Studio(set);
  if(set.site.arcade){classroom(b);b.finish();return}
  rooms[set.site.i](b);
  dressMarket(b);b.finish()
}
