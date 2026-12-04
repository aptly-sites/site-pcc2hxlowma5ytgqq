import {loadGoogleMaps} from './google-maps.mjs?v=2';

const wall=document.querySelector('[data-review-wall]');
function link(label,uri){
 const node=document.createElement(typeof uri==='string' && uri.startsWith('https://')?'a':'span');
 if(node.tagName==='A')node.href=uri;
 node.textContent=label;
 return node;
}
async function loadReviews(){
 const maps=await loadGoogleMaps();
 const {Place}=await maps.importLibrary('places');
 const place=new Place({id:'ChIJNejCcTInTIYRUXpVq7GCcI0'});
 await place.fetchFields({fields:['displayName','formattedAddress','reviews','attributions']});
 if(!/blue crown properties/i.test(place.displayName)||!/, TX\b|Texas/i.test(place.formattedAddress))return;
 const cards=wall.querySelector('[data-review-cards]');
 for(const review of place.reviews||[]){
  if(!review.text||!review.authorAttribution?.displayName||!Number.isInteger(review.rating)||review.rating<4||review.rating>5)continue;
  const card=document.createElement('figure'),author=document.createElement('figcaption'),rating=document.createElement('div'),quote=document.createElement('blockquote');
  author.append(link(review.authorAttribution.displayName,review.authorAttribution.uri));
  rating.className='testimonial-rating';rating.setAttribute('role','img');rating.setAttribute('aria-label',review.rating+' out of 5 stars');rating.textContent='★'.repeat(review.rating)+'☆'.repeat(5-review.rating);
  quote.textContent=review.text;
  card.append(author,rating,quote);
  if(review.googleMapsURI)card.append(link('Read this review on Google',review.googleMapsURI));
  cards.append(card);
 }
 if(!cards.childElementCount)return;
 const credit=wall.querySelector('[data-google-credit]');
 for(const attribution of place.attributions||[])credit.append(' · ',link(attribution.provider,attribution.providerURI));
 credit.hidden=false;
 wall.querySelector('[data-review-viewport]').hidden=false;
 const reviews=[...cards.children];
 function arrange(){
  const count=getComputedStyle(cards).gridTemplateColumns.split(' ').length;
  if(cards.children.length===count && cards.firstElementChild?.classList.contains('review-column'))return;
  const columns=Array.from({length:count},()=>Object.assign(document.createElement('div'),{className:'review-column'}));
  cards.replaceChildren(...columns);
  for(const review of reviews){
   const shortest=columns.reduce((best,column)=>column.offsetHeight<best.offsetHeight?column:best);
   shortest.append(review);
  }
  wall.dispatchEvent(new Event('review-layout'));
 }
 arrange();
 new ResizeObserver(arrange).observe(cards);
 await import('./review-scroll.js');
}
const observer=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){observer.disconnect();loadReviews().catch(()=>{});}
},{rootMargin:'180px'});
observer.observe(wall);
