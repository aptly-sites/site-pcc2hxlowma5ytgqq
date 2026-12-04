import {findPublishedRental} from '../../assets/rental-feed.mjs';
import {DEFAULT_RENTER_LEADS_BOARD_ID} from './renter-lead.js';

const respond = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});


export async function onRequestGet({request,env}) {
  const id = new URL(request.url).searchParams.get('listing');
  if (!/^[a-zA-Z0-9]{1,80}$/.test(id || '')) return respond({},400);
  if (!env.APTLY_API_TOKEN) return respond({},503);
  try {
    if (!await findPublishedRental(id)) return respond({},404);
    const board = env.APTLY_RENTER_LEADS_BOARD_ID || DEFAULT_RENTER_LEADS_BOARD_ID;
    const seen = new Set();
    const interested = new Set(), applicants = new Set();
    let linkedCards = 0;
    const signal = AbortSignal.timeout(8000);
    for (let page=0;;page++) {
      const url=new URL('https://core-api.getaptly.com/api/board/'+encodeURIComponent(board));
      url.search=new URLSearchParams({page,pageSize:100});
      const result=await fetch(url,{headers:{'x-token':env.APTLY_API_TOKEN},signal,redirect:'error'});
      if (!result.ok) throw Error('board unavailable');
      const batch=await result.json();
      if (!Array.isArray(batch.data)||!Number.isSafeInteger(batch.count)||batch.page!==page||batch.pageSize!==100) throw Error('invalid page');
      for (const card of batch.data) {
        if (!card._id || seen.has(card._id)) continue;
        seen.add(card._id);
        if (card.archived) continue;
        const units=Array.isArray(card.unit)?card.unit:[];
        const siteListing=String(card.description||'').match(/(?:^|<br\s*\/?\s*>|\n)Listing ID: ([a-zA-Z0-9]+)(?=<br|\n|<\/p>|$)/)?.[1];
        if (!(units.length?units.some(unit=>unit?._id===id):siteListing===id)) continue;
        if (['Lost','Disqualified'].includes(card.stage)) continue;
        linkedCards++;
        const person = card.contact?._id;
        if (!person) continue;
        interested.add(person);
        if (card.stage === 'Applied' || card.stageHistory?.some(entry => entry.stage === 'Applied' || entry.stage === 'zrjuqrnNmAMNThDfn') || card['8ugWAzXGEWaudcbNP']) applicants.add(person);
      }
      if ((page+1)*100>=batch.count) break;
      if (batch.data.length!==100) throw Error('incomplete page');
    }
    return respond({listingId:id,inquiries:interested.size,applications:applicants.size,hasActivity:linkedCards>0});
  } catch { return respond({},503); }
}
