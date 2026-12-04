import {wireFilterPanel,refreshFilterPanel} from './listing-filters.mjs';
import {showListingActivity} from './listing-activity.mjs';
import {comparisonCard} from './comparison.mjs?v=4';
import {getRentalFeed} from './rental-feed.mjs?v=2';
import {rentBudget,withinBudget} from './affordability-math.mjs';
import {esc,title,path,photos,money,amount,tour,apply,coords,filterHomes,availability,widget} from './rental-data.mjs?v=2';
import {loadGoogleMaps,pillIcon} from './google-maps.mjs?v=2';
import {themeColor} from './theme.mjs?v=1';
const results=document.querySelector('#listing-results'),filters=document.querySelector('#filters'),status=document.querySelector('[data-feed-status]'),featured=document.querySelector('[data-featured]'),detail=document.querySelector('[data-listing-id]');
const cityResults=document.querySelector('[data-city-listings]');
const rentalHeading=document.querySelector('.rental-hero h1'),rentalHeadingHTML=rentalHeading?.innerHTML;
const shareSearch=document.querySelector('[data-share-search]');
let feedState="loading";
let inventory=[],found=[],map,markers=[],googleMaps,compared=new Set();
const searchLoading=document.querySelector('[data-search-loading]');
let feedReady=false,mapReady=false;
function finishSearchLoading(){if(feedReady&&mapReady)searchLoading?.remove()}
function card(x,{compact=false}={}){const images=photos(x),name=title(x);return `<article class="rental-card" data-home-id="${esc(x._id)}"><div class="rental-card-media"><a href="${path(x)}" target="_blank" rel="noopener noreferrer">${images.length?`<img loading="lazy" src="${esc(images[0])}" alt="${esc(name)} — photo 1">`:'<span class="no-photo">Photos coming soon</span>'}<span class="sr-only"> (opens in a new tab)</span></a><span class="availability">${esc(availability(x))}</span>${!compact?`<div class="card-tools"><button data-share aria-label="Share ${esc(name)}" type="button">⧉<small>Share</small></button><button data-compare aria-pressed="${compared.has(x._id)}" aria-label="Compare ${esc(name)}" type="button">${compared.has(x._id)?'✓':'＋'}<small>Compare</small></button></div>`:''}${images.length>1?`<button class="photo-prev" aria-label="Previous property photo" type="button"><span aria-hidden="true"></span></button><button class="photo-next" aria-label="Next property photo" type="button"><span aria-hidden="true"></span></button><span class="photo-count">1 / ${images.length}</span>`:''}</div><div class="rental-card-body"><div class="card-summary"><p class="rent">${money(x)}<small>/mo</small></p><div class="facts"><span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 18V7m20 11V9M2 15h20M5 11V8h5v3m1 0h10v4M2 11h20"/></svg><span class="sr-only">Bedrooms </span>${esc(x.beds??'—')}</span><span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12h20l-2 6H6l-3-6m2 0V6a3 3 0 0 1 6 0M7 18l-1 3m12-3 1 3"/></svg><span class="sr-only">Bathrooms </span>${esc(x.baths??'—')}</span><span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h18v18H3zM7 17 17 7m-5 0h5v5"/></svg><span class="sr-only">Square feet </span>${esc(x.totalArea?.toLocaleString('en-US')??'—')} SF</span></div></div><h3><a class="card-detail-link" href="${path(x)}" target="_blank" rel="noopener noreferrer">${esc(name)}<span class="sr-only"> (opens in a new tab)</span></a></h3><p class="card-location">${esc(x.address?.city)}, ${esc(x.address?.stateCode||'TX')} ${esc(x.address?.postalCode||'')}</p><div class="card-actions"><a href="${esc(tour(x))}" target="_blank" rel="noopener noreferrer">Tour<span class="sr-only"> (opens in a new tab)</span></a><a href="${esc(apply(x))}" target="_blank" rel="noopener noreferrer">Apply<span class="sr-only"> (opens in a new tab)</span></a></div></div></article>`}
async function createMap(id){
 const node=document.getElementById(id);if(!node)return null;
 const maps=await loadGoogleMaps();googleMaps=maps;
 const m=new maps.Map(node,{center:{lat:32.9,lng:-96.9},zoom:9,scrollwheel:false,mapTypeControl:false,streetViewControl:false,fullscreenControl:false});
 const isSearchMap=id==='rental-map';let loader=null,ended=false;
 if(!isSearchMap){loader=document.createElement('div');loader.className='crown-loader map-loading';loader.setAttribute('role','status');loader.innerHTML='<img src="/assets/brand/b-mark-navy.png" alt=""><span>Loading the map…</span>';node.append(loader)}
 const clear=()=>{if(ended)return;ended=true;node.dataset.tilesReady='true';if(isSearchMap){mapReady=true;finishSearchLoading()}else loader?.remove()};
 maps.event.addListenerOnce(m,'idle',clear);setTimeout(clear,12000);
 return m
}
function focusMapListing(id,marker){
 const article=[...results.querySelectorAll('[data-home-id]')].find(n=>n.dataset.homeId===id);if(!article)return;
 results.querySelectorAll('.map-selected').forEach(n=>n.classList.remove('map-selected'));
 document.querySelectorAll('.price-marker.is-selected').forEach(n=>n.classList.remove('is-selected'));
 article.classList.add('map-selected');article.setAttribute('tabindex','-1');article.setAttribute('aria-label',article.querySelector('h3').textContent);
 markers.forEach(item=>item.setZIndex?.(1));marker.setZIndex?.(100);
 if(matchMedia('(max-width:800px)').matches){document.querySelector('.search-layout').dataset.viewMode='list';document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view==='list')))}
 requestAnimationFrame(()=>{article.focus({preventScroll:true});article.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start',inline:'nearest'})});
}
function clearMapMarkers(){
 for(const marker of markers)marker.setMap(null);
 markers=[];
}
function mapHomes(){if(!map||!googleMaps)return;clearMapMarkers();const bounds=new googleMaps.LatLngBounds(),points=[],info=new googleMaps.InfoWindow(),markerWhite=themeColor('white'),markerNavy=themeColor('navy');for(const x of found){const point=coords(x);if(!point)continue;const position={lat:point[0],lng:point[1]};points.push(position);bounds.extend(position);const marker=new googleMaps.Marker({map,position,title:`${title(x)} · ${money(x)}`,label:{text:money(x),color:markerWhite,fontSize:'12px',fontWeight:'700'},icon:pillIcon(googleMaps,markerNavy)});marker.addListener('click',()=>{info.setContent(`<a class="map-home" href="${path(x)}" target="_blank" rel="noopener noreferrer">${photos(x)[0]?`<img src="${esc(photos(x)[0])}" alt="${esc(title(x))}">`:''}<strong>${money(x)} /mo</strong><span>${esc(title(x))}</span><span>${esc(x.beds??'—')} beds · ${esc(x.baths??'—')} baths</span><b>View details</b><span class="sr-only"> (opens in a new tab)</span></a>`);info.open({map,anchor:marker});focusMapListing(x._id,marker)});markers.push(marker)}if(points.length){map.fitBounds(bounds,45);googleMaps.event.addListenerOnce(map,'idle',()=>{if(map.getZoom()>14)map.setZoom(14)})}else{map.setCenter({lat:32.9,lng:-96.9});map.setZoom(9)}const note=document.querySelector('.map-status');if(note)note.textContent=found.length&&!points.length?'Location coordinates are unavailable for these homes.':found.length>points.length?`${found.length-points.length} homes have no map location; all appear in the list.`:''}
function searchResultsUrl(){
 const url=new URL('/properties/',location.origin),values=Object.fromEntries(new FormData(filters));
 for(const [name,value] of Object.entries(values))if(value)url.searchParams.set(name,value);
 url.hash='available-homes';return url;
}
function updateShareSearch(){
 if(!shareSearch||!filters)return;
 const url=searchResultsUrl(),subject='Blue Crown Properties rental search results',body=`Here are the Blue Crown Properties homes I found:\n\n${url}`;
 shareSearch.href=`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
function restoreSearchFilters(){
 const params=new URL(location.href).searchParams;
 for(const name of ['city','search','min','rent','beds','baths','type','sort'])if(params.has(name))filters.elements[name].value=params.get(name);
 filters.elements.exactBeds.checked=params.get('exactBeds')==='1';
 updateShareSearch();
}
function render(){if(!results)return;const values=Object.fromEntries(new FormData(filters));found=filterHomes(inventory,values);
 if(values.sort)found.sort((a,b)=>{const left=a.marketRent?.amount,right=b.marketRent?.amount;return !Number.isFinite(left)?Number.isFinite(right)?1:0:!Number.isFinite(right)?-1:values.sort==='low'?left-right:right-left});
 else found.sort((a,b)=>Number(!!photos(b).length)-Number(!!photos(a).length));
 refreshFilterPanel(filters,inventory,found.length);
 if(rentalHeading){if(values.city)rentalHeading.textContent='Homes for Rent in '+values.city;else rentalHeading.innerHTML=rentalHeadingHTML}document.querySelector('[data-home-count]').textContent=values.city?found.length:inventory.length;results.innerHTML=found.length?found.map(x=>card(x)).join(''):'<div class="empty"><h3>No available properties.</h3><p>Try adjusting your filters, or explore homes across North Texas.</p><a class="button outline" href="/properties/">Search all our listings</a></div>';status.textContent=found.length+' listing'+(found.length===1?'':'s')+' available';mapHomes()}
function updateCompare(){const bar=document.querySelector('.compare-bar');if(bar){bar.hidden=!compared.size;bar.querySelector('[data-compare-count]').textContent=`${compared.size} of 3 homes selected`;}document.querySelectorAll('[data-compare]').forEach(b=>{const active=compared.has(b.closest('[data-home-id]').dataset.homeId);b.setAttribute('aria-pressed',active);b.innerHTML=(active?'✓':'＋')+'<small>Compare</small>'})}
let returnFocus;
function dialog(content,className=''){document.querySelector('.rental-dialog[open]')?.close();const opener=document.activeElement;const d=document.createElement('dialog');d.className='rental-dialog '+className;d.innerHTML=`<button class="dialog-close" aria-label="Close dialog" type="button">×</button>${content}`;document.body.append(d);d.querySelector('.dialog-close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();opener?.focus()},{once:true});d.showModal();return d}
function openGallery(index){
 const images=[...document.querySelectorAll('[data-all-photos] a')].map(a=>a.href);
 if(!images.length)return;
 const tiles=images.map((url,i)=>`<button type="button" data-expand="${i}" aria-label="Enlarge photo ${i+1} of ${images.length}"><img src="${esc(url)}" alt="" loading="lazy"></button>`).join('');
 const d=dialog(`<h2 id="gallery-heading">Property photos</h2><div class="photo-spread">${tiles}</div><div class="photo-view" hidden><img alt=""><div class="photo-toolbar"><button type="button" data-grid>All photos</button><button type="button" data-back aria-label="Previous photo">‹</button><span aria-live="polite"></span><button type="button" data-next aria-label="Next photo">›</button></div></div>`,'listing-gallery');
 d.setAttribute('aria-labelledby','gallery-heading');
 const grid=d.querySelector('.photo-spread'),view=d.querySelector('.photo-view'),image=view.querySelector('img');
 const show=i=>{
  index=(i+images.length)%images.length;
  image.src=images[index];image.alt=`Property photo ${index+1} of ${images.length}`;
  view.querySelector('span').textContent=`${index+1} / ${images.length}`;
  grid.hidden=true;view.hidden=false;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)image.animate([{opacity:.5,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:200});
 };
 function overview(){view.hidden=true;grid.hidden=false;grid.children[index].focus()}
 grid.addEventListener('click',event=>{const tile=event.target.closest('[data-expand]');if(tile){show(Number(tile.dataset.expand));view.querySelector('[data-grid]').focus()}});
 view.querySelector('[data-grid]').onclick=overview;
 view.querySelector('[data-back]').onclick=()=>show(index-1);
 view.querySelector('[data-next]').onclick=()=>show(index+1);
 d.addEventListener('cancel',event=>{if(!view.hidden){event.preventDefault();overview()}});
 d.addEventListener('keydown',event=>{if(view.hidden)return;if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();show(index+(event.key==='ArrowLeft'?-1:1))}});
 grid.children[index]?.focus();
}
document.addEventListener('click',async event=>{const button=event.target.closest('button');if(!button)return;const article=button.closest('[data-home-id]'),x=inventory.find(x=>x._id===article?.dataset.homeId);if(button.matches('[data-photo-index]'))openGallery(Number(button.dataset.photoIndex));if(button.matches('[data-reset]')){filters.reset();render()}if(x&&button.matches('.photo-prev,.photo-next')){const images=photos(x);let i=Number(article.dataset.photo||0)+(button.matches('.photo-next')?1:-1);i=(i+images.length)%images.length;article.dataset.photo=i;article.querySelector('img').src=images[i];article.querySelector('img').alt=`${title(x)} — photo ${i+1}`;article.querySelector('.photo-count').textContent=`${i+1} / ${images.length}`;}if(x&&button.matches('[data-share]')){const url=location.origin+path(x);try{await navigator.clipboard.writeText(url);const original=button.innerHTML;button.textContent='Copied';setTimeout(()=>button.innerHTML=original,2000)}catch{const d=dialog('<h2>Share This Home</h2><label>Listing link<input readonly aria-label="Listing link"></label>');d.querySelector('input').value=url;d.querySelector('input').select()}}if(x&&button.matches('[data-compare]')){if(compared.has(x._id))compared.delete(x._id);else if(compared.size<3)compared.add(x._id);else{dialog('<h2>Compare Up to Three Homes</h2><p>Remove one selection to add another home.</p>');return}updateCompare()}});
document.querySelector('[data-clear-compare]')?.addEventListener('click',()=>{compared.clear();updateCompare()});
document.querySelector('[data-open-compare]')?.addEventListener('click',async()=>{
 const homes=inventory.filter(x=>compared.has(x._id));if(!homes.length)return;
 const d=dialog(`<span class="eyebrow">SIDE BY SIDE</span><h2 id="comparison-title">Compare Homes</h2><div class="comparison-scroll"><div class="comparison-grid" style="--compare-count:${homes.length}">${homes.map(comparisonCard).join('')}</div></div>`,'comparison-dialog');
 d.setAttribute('aria-labelledby','comparison-title');
 let comparisonWidth=0;
 const alignRows=()=>{const groups=[...d.querySelectorAll('.comparison-summary')];const rows=Array.from({length:11},(_,i)=>[...d.querySelectorAll('.comparison-facts')].map(dl=>dl.children[i]));for(const group of [groups,...rows]){group.forEach(n=>n.style.minHeight='');const height=Math.max(...group.map(n=>n.getBoundingClientRect().height));group.forEach(n=>n.style.minHeight=height+'px')}};
 const observer=new ResizeObserver(entries=>{const width=entries[0].contentRect.width;if(width!==comparisonWidth){comparisonWidth=width;alignRows()}});observer.observe(d.querySelector('.comparison-scroll'));
 d.addEventListener('close',()=>observer.disconnect(),{once:true});

 const comparisonMaps=[];for(const [i,node] of [...d.querySelectorAll('.comparison-map')].entries()){node.id='comparison-map-'+i;try{const m=await createMap(node.id);if(!m)throw new Error();const position={lat:Number(node.dataset.lat),lng:Number(node.dataset.lng)};m.setCenter(position);m.setZoom(14);new googleMaps.Marker({map:m,position,title:'Property location'});comparisonMaps.push(m)}catch{node.textContent='Map unavailable.'}}
 d.addEventListener('close',()=>comparisonMaps.forEach(m=>googleMaps?.event.clearInstanceListeners(m)),{once:true});
});

if(filters){wireFilterPanel(filters);filters.addEventListener('input',()=>{render();updateShareSearch()});filters.addEventListener('submit',e=>e.preventDefault());filters.addEventListener('reset',()=>setTimeout(()=>{render();updateShareSearch()}));shareSearch?.addEventListener('click',updateShareSearch);document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{document.querySelector('.search-layout').dataset.viewMode=b.dataset.view;document.querySelectorAll('[data-view]').forEach(v=>v.setAttribute('aria-pressed',v===b));if(map&&googleMaps)googleMaps.event.trigger(map,'resize');mapHomes()});document.querySelector('.show-all').onclick=()=>{filters.reset();render()};createMap('rental-map').then(m=>{map=m;if(!map)throw new Error();mapHomes()}).catch(()=>{document.querySelector('.map-status').textContent='The map is unavailable. Browse homes in the list.';mapReady=true;finishSearchLoading()})}

function setListingNeighbors(current){
 const ordered=[...inventory].sort((a,b)=>path(a).localeCompare(path(b)));
 const index=ordered.indexOf(current);
 if(index<0||inventory.length<2)return;
 for(const link of detail.querySelectorAll('[data-adjacent]')){
  const offset=link.dataset.adjacent==='prev'?-1:1;
  const neighbor=ordered[(index+offset+ordered.length)%ordered.length];
  link.href=path(neighbor);
  link.hidden=false;
 }
}
async function load(){try{const body=await getRentalFeed();feedState="ready";inventory=body.data.filter(x=>x.publishedForRent!==false);if(filters){const cities=new Set(inventory.map(x=>x.address?.city?.trim()).filter(Boolean));const requested=new URL(location.href).searchParams.get('city');if(requested)cities.add(requested);for(const city of [...cities].sort())filters.elements.city.add(new Option(city,city));restoreSearchFilters();document.querySelector('[data-home-count]').textContent=inventory.length;render()}if(cityResults){const city=cityResults.dataset.cityListings;const homes=inventory.filter(x=>(x.address?.city||'').trim().toLowerCase()===city.toLowerCase());cityResults.innerHTML=homes.length?homes.map(x=>card(x,{compact:true})).join(''):`<div class="empty"><h3>No homes are currently listed in ${esc(city)}.</h3><p>Availability changes. Explore our other North Texas homes or contact Blue Crown.</p><a class="button outline" href="/properties/">Browse all homes</a></div>`;status.textContent=`${homes.length} current ${homes.length===1?'home':'homes'} in ${city} · Live Blue Crown rental feed`;}if(featured){featured.innerHTML=inventory.slice(0,3).map(x=>card(x,{compact:true})).join('')||'<p>No homes are currently available. Please check back soon.</p>';status.textContent='Current availability from Blue Crown’s live rental feed.'}if(detail){const x=inventory.find(x=>x._id===detail.dataset.listingId),ds=document.querySelector('[data-detail-status]');if(!x){ds.textContent='This home is no longer available. Browse current homes for other options.';document.querySelectorAll('[data-listing-actions],#tour-times').forEach(n=>n.innerHTML='<a class="button" href="/properties/">Browse current homes</a>')}else{showListingActivity(detail,x._id);setListingNeighbors(x);ds.textContent=detail.dataset.snapshot==='true'?'This home is available in the live feed. Details below are a September 22 snapshot; refresh this page or confirm details in the rental portal.':'';const related=inventory.filter(v=>v._id!==x._id).sort((a,b)=>Number(b.address?.city===x.address?.city)-Number(a.address?.city===x.address?.city)).slice(0,3);document.querySelector('[data-related]').innerHTML=related.map(v=>card(v,{compact:true})).join('');document.querySelector('[data-related-section]').hidden=!related.length;}}}catch{feedState="failed";if(status)status.innerHTML=`Live availability is temporarily unavailable. <a class="textlink" href="${widget}" target="_blank" rel="noopener noreferrer">Check the rental portal<span class="sr-only"> (opens in a new tab)</span></a>`;if(results){mapReady=true;results.innerHTML=`<div class="empty"><h3>Let’s check the rental portal.</h3><p>We couldn’t refresh the listings.</p><a class="button" href="${widget}" target="_blank" rel="noopener noreferrer">Browse current homes<span class="sr-only"> (opens in a new tab)</span></a></div>`;clearMapMarkers();document.querySelector('.map-status').textContent='Live property locations are temporarily unavailable.'}if(featured)featured.innerHTML='';if(cityResults)cityResults.innerHTML=`<p>City listings could not refresh. <a href="${widget}" target="_blank" rel="noopener noreferrer">Check the live rental portal<span class="sr-only"> (opens in a new tab)</span></a></p>`;if(detail)document.querySelector('[data-detail-status]').textContent='Unable to refresh availability. Confirm all details with the rental portal before applying.'}finally{feedReady=true;finishSearchLoading();renderAffordableHomes()}}
if(results||featured||detail||cityResults)load();

let affordabilityDialog=null,affordabilityBudget=null;
const formatBudget=value=>value.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
function renderAffordableHomes(){
 const d=affordabilityDialog;if(!d?.open||affordabilityBudget===null)return;
 const out=d.querySelector('[data-affordable-homes]'),summary=d.querySelector('[data-affordable-summary]');
 const city=cityResults?.dataset.cityListings||'',scope=city&&!d.querySelector('[name=allMarkets]')?.checked?city:'';
 if(feedState==='loading'){summary.textContent='Checking live availability…';out.innerHTML='<div class="crown-loader" role="status"><img src="/assets/brand/b-mark-navy.png" alt=""><span>Finding homes within your estimate…</span></div>';return}
 if(feedState==='failed'){summary.textContent='Live listings could not refresh.';out.innerHTML=`<div class="empty"><p>Your estimate is ready, but current matching homes are unavailable.</p><button class="button outline neutral" type="button" data-affordable-retry>Try again</button><a class="textlink" href="${widget}" target="_blank" rel="noopener noreferrer">Open the live rental portal<span class="sr-only"> (opens in a new tab)</span></a></div>`;return}
 const matches=withinBudget(inventory,affordabilityBudget,scope);
 summary.textContent=`${matches.length} ${matches.length===1?'home':'homes'} at or below ${formatBudget(affordabilityBudget)}/month${scope?' in '+scope:' across Blue Crown markets'}.`;
 out.innerHTML=matches.length?matches.map(x=>card(x,{compact:true})).join(''):`<div class="empty"><h3>No current homes match this estimate${scope?' in '+esc(scope):''}.</h3><p>${scope?'Try searching all Blue Crown markets, or revisit when availability changes.':'You can adjust your income entry or check back as availability changes.'}</p><a class="textlink" href="${widget}" target="_blank" rel="noopener noreferrer">Browse the live rental portal<span class="sr-only"> (opens in a new tab)</span></a></div>`;
}
document.querySelectorAll('[data-affordability]').forEach(button=>button.addEventListener('click',()=>{
 const city=cityResults?.dataset.cityListings||'';affordabilityBudget=null;
 const d=dialog(`<span class="eyebrow">PLAN YOUR NEXT MOVE</span><h2 id="affordability-title">What rent fits your income?</h2><p class="affordability-intro">Start with your combined household income after taxes. This estimate uses Blue Crown’s published standard income rule: net monthly household income divided by 2.5.</p><form class="affordability-form"><label>Net household income ($)<input name="income" type="number" inputmode="decimal" min="0" max="12000000" step="0.01" placeholder="e.g. 5000" required></label><label>Income period<select name="period"><option value="monthly">Monthly</option><option value="annual">Annual</option></select></label><button class="button" type="submit">Calculate rent</button></form><div class="affordability-output" aria-live="polite"></div>${city?`<label class="affordability-scope"><input type="checkbox" name="allMarkets"> Search all Blue Crown markets, beyond ${esc(city)}</label>`:''}<p class="source-note">Your entries stay in this browser and are not saved or sent to Blue Crown. This is a screening estimate, not a personal spending recommendation or approval. Allow for utilities, debts, deposits, and other expenses. Different rules may apply to co-signers or third-party-paid rent. <a href="/residents/#selection-criteria">Review full screening criteria</a>.</p><p data-affordable-summary role="status"></p><div class="affordability-homes" data-affordable-homes></div>`,'affordability-dialog');
 affordabilityDialog=d;d.setAttribute('aria-labelledby','affordability-title');const form=d.querySelector('form'),output=d.querySelector('.affordability-output');
 form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;try{const raw=form.elements.income.value;affordabilityBudget=rentBudget(raw===''?NaN:Number(raw),form.elements.period.value);output.innerHTML=`<span>Estimated monthly rent ceiling</span><strong>${formatBudget(affordabilityBudget)}</strong><small>Net monthly income ÷ 2.5. Listings below use advertised base rent.</small>`;renderAffordableHomes()}catch(error){output.textContent=error.message;affordabilityBudget=null;d.querySelector('[data-affordable-homes]').innerHTML='';d.querySelector('[data-affordable-summary]').textContent=''}});
 form.addEventListener('input',()=>{affordabilityBudget=null;output.textContent='Select Calculate rent to update your estimate.';d.querySelector('[data-affordable-homes]').innerHTML='';d.querySelector('[data-affordable-summary]').textContent=''});
 d.querySelector('[name=allMarkets]')?.addEventListener('change',renderAffordableHomes);
 d.addEventListener('click',e=>{if(e.target.closest('[data-affordable-retry]')){feedState='loading';renderAffordableHomes();load()}});
 d.addEventListener('close',()=>{affordabilityDialog=null;affordabilityBudget=null},{once:true});
}));
