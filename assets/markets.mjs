import {compareScenarios} from './calculator-math.mjs';
import {loadGoogleMaps,pillIcon} from './google-maps.mjs?v=2';
import {themeColor} from './theme.mjs?v=1';
const mapNode=document.querySelector('#service-area-map');
async function initServiceAreaMap(){
 if(!mapNode)return;
 const loading=document.createElement('div');loading.className='crown-loader map-loading';loading.innerHTML='<img src="/assets/brand/b-mark-navy.png" alt=""><span>Exploring North Texas…</span>';mapNode.append(loading);
 try{
  const maps=await loadGoogleMaps(),m=new maps.Map(mapNode,{center:{lat:32.95,lng:-96.92},zoom:9,scrollwheel:false,mapTypeControl:false,streetViewControl:false,fullscreenControl:false}),bounds=new maps.LatLngBounds(),info=new maps.InfoWindow();
  const markerWhite=themeColor('white'),markerNavy=themeColor('navy');
  document.querySelectorAll('[data-city-marker]').forEach(a=>{const position={lat:Number(a.dataset.lat),lng:Number(a.dataset.lng)},marker=new maps.Marker({map:m,position,title:a.dataset.city,label:{text:a.dataset.city,color:markerWhite,fontSize:'11px',fontWeight:'700'},icon:pillIcon(maps,markerNavy,110,36)});bounds.extend(position);marker.addListener('click',()=>{info.setContent(`<a href="${a.getAttribute('href')}">Explore ${a.dataset.city}</a>`);info.open({map:m,anchor:marker})})});
  m.fitBounds(bounds,55);maps.event.addListenerOnce(m,'idle',()=>loading.remove());setTimeout(()=>loading.remove(),12000);
 }catch{loading.remove();mapNode.insertAdjacentHTML('afterend','<p class="source-note">The map is unavailable. All six city guides are linked alongside it.</p>')}
}
initServiceAreaMap();
const calculator=document.querySelector('#rent-sell'),output=document.querySelector('#calculator-results');let summary='';
if(calculator){const lead=document.querySelector('.lead-form');lead?.querySelector('textarea').setAttribute('maxlength','1300');const label=document.createElement('label');label.className='calculator-share';label.innerHTML='<input type="checkbox" name="includeCalculation"> Include my current calculator assumptions and results with this inquiry';lead?.querySelector('.notice').before(label);const money=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
 const calculate=()=>{if(!calculator.reportValidity()){summary='';return}try{const a=Object.fromEntries([...new FormData(calculator)].map(([k,v])=>[k,v===''?NaN:Number(v)])),r=compareScenarios(a);output.innerHTML=`<span class="eyebrow">YOUR ${a.years}-YEAR SCENARIO</span><h2>Two Paths to Compare</h2><div class="calc-values"><div><span>Rent, then sell · net proceeds plus cash flow</span><strong>${money(r.rentOutcome)}</strong></div><div><span>Sell now · proceeds with assumed investment growth</span><strong>${money(r.sellOutcome)}</strong></div><div><span>First-year rental cash flow</span><strong>${money(r.firstYear)}</strong></div></div><p>Net proceeds if sold today: ${money(r.proceeds)}. Loan balance after ${a.years} years: ${money(r.balance)}.</p>`;summary='Calculator assumptions: '+Object.entries(a).map(([k,v])=>`${k}=${v}`).join(', ')+`. Results: rental path ${money(r.rentOutcome)}; sell path ${money(r.sellOutcome)}; first-year cash flow ${money(r.firstYear)}. Educational estimate.`;}catch(e){summary='';output.textContent=e.message}};
 calculator.addEventListener('submit',e=>{e.preventDefault();calculate()});calculator.addEventListener('input',()=>{summary='';output.textContent='Assumptions changed. Select Compare scenarios to update the results.'});lead?.addEventListener('formdata',e=>{if(lead.elements.includeCalculation.checked&&summary)e.formData.set('message',(e.formData.get('message')||'')+'\n\n'+summary);e.formData.delete('includeCalculation')});calculate();}
// Provide immediate feedback during same-origin listing navigation, including a slow server response.
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;const u=new URL(a.href);
 // Fragment links stay in this document, so no page-load event will clear a mask.
 if(u.origin===location.origin && u.pathname===location.pathname && u.search===location.search)return;
 if(u.origin===location.origin&&/^\/properties\/[^/]+\/[^/]+\/?$/.test(u.pathname)){document.querySelector('.crown-navigation')?.remove();const n=document.createElement('div');n.className='crown-loader crown-navigation';n.setAttribute('role','status');n.innerHTML='<img src="/assets/brand/b-mark-navy.png" alt=""><span>Opening your next home…</span>';document.body.append(n);setTimeout(()=>n.remove(),20000)}});window.addEventListener('pageshow',()=>document.querySelector('.crown-navigation')?.remove());
// Count once when city statistics enter view; retain stable accessible values.
const statisticNodes=[...document.querySelectorAll('[data-count-to]')],motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const finishStatistic=n=>n.textContent=(n.dataset.countPrefix||'')+Number(n.dataset.countTo).toLocaleString('en-US');
if(statisticNodes.length&&!motionPreference.matches&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const n=entry.target;observer.unobserve(n);const total=Number(n.dataset.countTo),start=performance.now();function frame(now){if(motionPreference.matches){finishStatistic(n);return}const progress=Math.min(1,(now-start)/1250),value=Math.round(total*(1-(1-progress)**3));n.textContent=(n.dataset.countPrefix||'')+value.toLocaleString('en-US');if(progress<1)requestAnimationFrame(frame);else finishStatistic(n)}requestAnimationFrame(frame)}},{threshold:.5});statisticNodes.forEach(n=>observer.observe(n));motionPreference.addEventListener('change',()=>{if(motionPreference.matches){observer.disconnect();statisticNodes.forEach(finishStatistic)}})}

// Decorative regional map behind the Service Areas introduction.
const heroMapNode=document.querySelector('#service-hero-map');
if(heroMapNode){
 loadGoogleMaps().then(maps=>new maps.Map(heroMapNode,{center:{lat:32.93,lng:-97.35},zoom:9,disableDefaultUI:true,gestureHandling:'none',keyboardShortcuts:false})).catch(()=>heroMapNode.remove());
}
