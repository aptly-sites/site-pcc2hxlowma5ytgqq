const trigger=document.querySelector('[data-requirements]');
const modal=document.createElement('dialog');
modal.className='rental-dialog listing-requirements';
modal.setAttribute('aria-labelledby','requirements-title');
modal.innerHTML='<button type="button" class="dialog-close" aria-label="Close rental requirements">×</button><h2 id="requirements-title">Tenant Selection Criteria</h2><div data-criteria></div>';
document.body.append(modal);
const content=modal.querySelector('[data-criteria]');
modal.querySelector('button').onclick=()=>modal.close();
modal.addEventListener('click',event=>{if(event.target===modal)modal.close()});
let loaded=false;
trigger.addEventListener('click',async event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 modal.showModal();
 modal.scrollTop=0;
 if(loaded)return;
 content.textContent='Loading rental requirements…';
 try{
  const response=await fetch(trigger.href);
  if(!response.ok)throw Error();
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');
  const criteria=doc.querySelector('#selection-criteria .criteria-content');
  if(!criteria)throw Error();
  for(const link of criteria.querySelectorAll('a[href]'))link.href=new URL(link.getAttribute('href'),response.url).href;
  content.replaceChildren(criteria);
  loaded=true;
 }catch{
  const link=document.createElement('a');
  link.href=trigger.href;
  link.textContent='Read tenant selection criteria on the residents page';
  content.replaceChildren(link);
 }
});
const share=document.querySelector('.listing-share');
share.onclick=async()=>{
 try{
  if(navigator.share)await navigator.share({title:document.title,url:location.href});
  else{await navigator.clipboard.writeText(location.href);document.querySelector('[data-share-status]').textContent='Listing link copied';share.title='Link copied'}
 }catch(error){if(error.name!=='AbortError')window.prompt('Copy listing link',location.href)}
};
