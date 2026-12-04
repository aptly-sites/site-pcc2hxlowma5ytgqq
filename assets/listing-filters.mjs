export function wireFilterPanel(form){
 const close=()=>form.querySelectorAll('details[open]').forEach(menu=>menu.open=false);
 document.addEventListener('pointerdown',event=>{if(!event.target.closest('.listing-filter-menu'))close()});
 form.addEventListener('keydown',event=>{if(event.key==='Escape'){const menu=event.target.closest('details');close();menu?.querySelector('summary').focus()}});
 form.addEventListener('click',event=>{if(event.target.closest('.filter-apply,.filter-afford'))close()});
 form.addEventListener('input',event=>{
  const slider=event.target;
  if(!slider.dataset.slider)return;
  const isMin=slider.dataset.slider==='min',other=form.elements[isMin?'rent':'min'].value;
  const value=other?(isMin?Math.min(+other,+slider.value):Math.max(+other,+slider.value)):+slider.value;
  form.elements[slider.dataset.slider].value=value===Number(isMin?slider.min:slider.max)?'':value;
 });
}
export function refreshFilterPanel(form,inventory,count){
 const city=form.elements.city.value;
 const prices=inventory.filter(x=>!city||x.address?.city?.trim()===city).map(x=>x.marketRent?.amount).filter(Number.isFinite).map(n=>n/100);
 const low=prices.length?Math.min(...prices):0,high=prices.length?Math.max(...prices):0;
 const bins=Array(16).fill(0),step=Math.max(1,(high-low)/16);
 prices.forEach(p=>bins[Math.min(15,Math.floor((p-low)/step))]++);
 const bottom=Math.floor(low/25)*25,top=Math.max(bottom+25,Math.ceil(high/25)*25);
 for(const slider of form.querySelectorAll('[data-slider]')){
  slider.min=bottom;slider.max=top;slider.step=25;
  slider.value=form.elements[slider.dataset.slider].value||(slider.dataset.slider==='min'?bottom:top);
 }
 const peak=Math.max(1,...bins);
 form.querySelector('.price-histogram').innerHTML=bins.map((n,i)=>{
  const muted=low+(i+1)*step<Number(form.elements.min.value)||form.elements.rent.value&&low+i*step>Number(form.elements.rent.value);
  return '<i style="height:'+Math.max(3,100*n/peak)+'%;opacity:'+(muted?.22:1)+'"></i>';
 }).join('');
 const dollars=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
 form.querySelector('.price-endpoints').innerHTML='<span>'+dollars(low)+'</span><span>'+dollars(high)+'</span>';
 form.querySelector('[data-price-summary]').textContent='Monthly rent · '+prices.length+' listings';
 form.querySelectorAll('.filter-apply').forEach(b=>b.textContent='See '+count+' results');
 for(const radio of form.querySelectorAll('[name=beds]'))radio.nextElementSibling.textContent=radio.value?radio.value+(form.elements.exactBeds.checked?'':'+'):'Any';
}
