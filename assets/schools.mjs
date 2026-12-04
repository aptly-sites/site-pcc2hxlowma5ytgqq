import {esc} from './rental-data.mjs';
import './vendor/leaflet.js';
const section=document.querySelector('[data-nearby-schools]');
if(section){
 const output=section.querySelector('[data-school-results]');
 const status=section.querySelector('[data-school-status]');
 const retry=section.querySelector('[data-school-retry]');
 let map;
 const gradeRange=grades=>{const values=String(grades||'').split(',').map(v=>v.trim()).filter(Boolean);return values.length>1?`${values[0]}–${values.at(-1)}`:values[0]||''};
 const location=s=>[s.street,[s.city,s.state].filter(Boolean).join(', '),s.zip].filter(Boolean).join(' ');
 const validPoint=(lat,lon)=>Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
 async function showSchools(data){
  map?.remove();
  const schools=data.schools;
  if(!schools.length){output.innerHTML='';status.textContent=data.reason==='location'?'School search is unavailable until this home’s location is confirmed.':'No nearby schools were returned within 5 miles.';return}
  output.innerHTML=`<div class="school-filters"><label>School type<select aria-label="School type" name="schoolType"><option value="">All schools</option><option>Public</option><option>Private</option><option>Charter</option></select></label><label>Grade level<select aria-label="Grade level" name="schoolGrade"><option value="">All grade levels</option><option value="pre">Preschool</option><option value="elementary">Elementary school</option><option value="middle">Middle school</option><option value="high">High school</option></select></label></div><div class="schools-layout"><div class="school-map" data-school-map aria-label="Map of nearby schools and this rental home"></div><ol class="school-list" aria-label="Nearby schools"></ol></div>`;
  const L=window.L;
  map=L.map(output.querySelector('[data-school-map]'),{scrollWheelZoom:false});
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri and contributors'}).addTo(map);
  const pins=L.layerGroup().addTo(map);
  const home=data.home&&validPoint(data.home.lat,data.home.lon)?[data.home.lat,data.home.lon]:null;
  function pin(point,label,title,homePin=false){
   const icon=L.divIcon({className:'school-pin-wrap',html:`<span class="${homePin?'school-home-pin':'school-map-pin'}">${label}</span>`,iconSize:[34,34]});
   return L.marker(point,{icon,title,zIndexOffset:homePin?500:0});
  }
  if(home)pin(home,'⌂','Rental home',true).bindPopup('Rental home').addTo(map);
  const level=g=>g==='K'?'elementary':/^\d+$/.test(g)?(+g<=5?'elementary':+g<=8?'middle':'high'):'pre';
  const list=output.querySelector('ol');
  function render(){
   const type=output.querySelector('[name=schoolType]').value.toLowerCase();
   const grade=output.querySelector('[name=schoolGrade]').value;
   const matches=schools.filter(s=>(!type||s.type?.toLowerCase()===type)&&(!grade||String(s.grades||'').split(',').some(g=>level(g.trim())===grade)));
   status.textContent=matches.length?`${matches.length} nearby ${matches.length===1?'school':'schools'} within 5 miles.`:'No schools match these filters.';
   list.innerHTML=`${matches.map((s,i)=>{
   const details=[s.type?`${s.type.charAt(0).toUpperCase()}${s.type.slice(1)} school`:'',gradeRange(s.grades)?`Grades ${gradeRange(s.grades)}`:'',s.distance!==null?`${s.distance.toFixed(1)} miles away`:''].filter(Boolean);
   return `<li class="school-card" data-school-index="${i}"><span class="school-number" aria-hidden="true">${i+1}</span><div><h3><a href="${esc(s.url)}" target="_blank" rel="noopener nofollow noreferrer">${esc(s.name)}<span class="sr-only"> (opens in a new tab)</span></a></h3><p>${details.map(esc).join(' · ')}</p>${location(s)?`<address>${esc(location(s))}</address>`:''}</div></li>`
   }).join('')}`;
   pins.clearLayers();
   const points=home?[home]:[];
   matches.forEach((school,i)=>{
    if(!validPoint(school.lat,school.lon))return;
    const point=[school.lat,school.lon];
    points.push(point);
    const link=list.children[i].querySelector('a').cloneNode(true);
    pin(point,i+1,school.name).bindPopup(link).addTo(pins);
   });
   if(points.length)map.fitBounds(points,{padding:[28,28],maxZoom:15});
   list.scrollTop=0;
  }
  output.querySelector('.school-filters').addEventListener('change',render);
  render();
 }
 async function load(){
  retry.hidden=true;status.textContent='Finding nearby schools…';section.setAttribute('aria-busy','true');
  try{
   const query='?listing='+encodeURIComponent(section.dataset.nearbySchools);
   const r=await fetch('/api/nearby-schools'+query,{signal:AbortSignal.timeout(25000),cache:'no-store'});
   if(!r.ok)throw Error('schools');const data=await r.json();if(!Array.isArray(data.schools))throw Error('schools');
   await showSchools(data);
  }catch{output.innerHTML='';status.textContent='Nearby schools are temporarily unavailable. You can still explore schools on GreatSchools.org.';retry.hidden=false}
  finally{section.removeAttribute('aria-busy')}
 }
 retry.addEventListener('click',load);
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){observer.disconnect();load()}},{rootMargin:'250px'});observer.observe(section)}else load();
}
