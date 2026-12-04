// Render live property details from Aptly listing data and the shared page template.
import {esc as e,title,photos,money,amount,tour,apply,coords,availability,safe,path} from '../../assets/rental-data.mjs';
export function virtualTourSection(x){
 const url=safe(x.virtualTourUrl);if(!url)return '';
 const host=new URL(url).hostname;
 const embed=['www.insidemaps.com','insidemaps.com','my.matterport.com'].includes(host);
 const frameUrl=new URL(url);
 if(['www.insidemaps.com','insidemaps.com'].includes(host)){
  let projectId=frameUrl.searchParams.get('projectId');
  if(frameUrl.pathname==='/app/walkthrough-tour/'&&frameUrl.searchParams.has('p')){
   projectId=frameUrl.searchParams.get('p');
  }
  // InsideMaps reads the project identifier from its query string.
  if(projectId){frameUrl.pathname='/app/walkthrough-v2/';frameUrl.searchParams.set('projectId',projectId);frameUrl.searchParams.delete('p')}
  frameUrl.searchParams.set('embedded','true');frameUrl.searchParams.set('openInNewTab','false');
 }
 return `<section class="detail-section listing-cell virtual-tour-section" id="virtual-tour"><span class="eyebrow">STEP INSIDE</span><h2>Explore the Virtual Tour</h2><p>Select Play to explore the home here. Drag to look around, use the tour controls to move through rooms, or expand to full screen.</p>${embed?`<div class="virtual-tour-shell"><div class="virtual-tour-loader" role="status"><span class="virtual-tour-spinner"><img src="/assets/brand/b-mark-navy.png" width="42" height="42" alt="Blue Crown"></span><strong>Loading virtual tour…</strong><span>Please wait while the tour opens.</span></div><iframe class="virtual-tour-frame" onload="this.previousElementSibling?.remove()" src="${e(frameUrl.href)}" title="Virtual tour of ${e(title(x))}" loading="eager" allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`:''}<p class="virtual-tour-fallback">If the viewer does not start, <a class="textlink" href="${e(frameUrl.href)}" target="_blank" rel="noopener noreferrer">open the virtual tour<span class="sr-only"> (opens in a new tab)</span></a></p></section>`;
}
function listingCosts(x){
 const base=x.marketRent?.amount, fees=x.aptlyListings?.representativeFees||[];
 const charges=type=>fees.filter(f=>f.type===type).map(f=>[f.title,f.amount?.amount]);
 const monthly=[['Base rent',base],...charges('monthly')];
 const once=[['Move-in deposit',x.deposit?.amount],['Application fee',x.applicationFeeValue]];
 if(x.holdingFeeValue>0)once.push(['Holding fee',x.holdingFeeValue]);
 once.push(...charges('moveIn'));
 const format=value=>Number.isFinite(value)?(value/100).toLocaleString('en-US',{style:'currency',currency:'USD'}):'Amount pending';
 const rows=items=>`<dl class="listing-costs">${items.map(([label,value])=>`<div><dt>${e(label)}</dt><dd>${format(value)}</dd></div>`).join('')}</dl>`;
 const total=items=>x.pricingLoaded&&Number.isFinite(base)?items.reduce((sum,[,v])=>sum+(Number.isFinite(v)?v:0),0):null;
 return `<h3>Estimated monthly cost</h3><strong>${format(total(monthly))}${Number.isFinite(total(monthly))?' / month':''}</strong>${rows(monthly)}<h3>One-time move-in costs</h3>${rows(once)}${rows([['Estimated move-in costs',total([...monthly,...once])]])}<p>Estimates include the first month and listed charges with published amounts. Final charges are confirmed upon approval.</p>`;
}
export function renderListing(template,x){
 const name=title(x), images=photos(x), city=x.address?.city||'North Texas', address=x.address?.formattedAddress||x.address?.address||name, point=coords(x);
 const pets=typeof x.petsAllowed==='boolean'?(x.petsAllowed?'Pets allowed; confirm restrictions.':'Contact us about the pet policy.'):(x.petsAllowed||'Contact us for the pet policy.');
 const icons={rent:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/>',beds:'<path d="M3 18v-7h18v7M3 15h18M5 11V6h14v5M8 11V8h8v3"/>',baths:'<path d="M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4ZM5 12V5a2 2 0 0 1 4 0M6 19v2M18 19v2"/>',area:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 17 17 7M7 12v5h5M12 7h5v5"/>'};
 const icon=k=>k?`<svg class="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`:'';
 const fact=(label,value,symbol)=>`<div><dt>${e(label)}</dt><dd>${icon(symbol)}${e(value??'Contact for details')}</dd></div>`;
 const gallery=images.slice(0,5).map((u,i)=>`<button class="gallery-photo" data-photo-index="${i}" aria-label="Open photo ${i+1} of ${images.length}" type="button"><img src="${e(u)}" alt="${e(name)} — property photo ${i+1}" ${i?'loading="lazy"':'fetchpriority="high"'}></button>`).join('');
 const galleryAll=images.length>=5?`<button class="gallery-all-overlay" data-photo-index="0" type="button">View all ${images.length} photos</button>`:'';
 const body=`<main id="main" class="rental-detail" data-listing-id="${e(x._id)}"><div class="wrap"><nav class="listing-pagination" aria-label="Rental listing navigation"><a class="button outline" data-adjacent="prev" hidden><span aria-hidden="true">←</span> Previous</a><a class="button outline" href="/properties/">All listings</a><a class="button outline" data-adjacent="next" hidden>Next <span aria-hidden="true">→</span></a></nav><div class="rental-gallery ${images.length<5?'few-photos':''}">${gallery||'<p>Property photos coming soon.</p>'}${galleryAll}</div>${images.length?`<button class="gallery-all button outline neutral" data-photo-index="0" type="button">View all ${images.length} photos</button>`:''}<div data-all-photos hidden>${images.map(u=>`<a href="${e(u)}">Photo</a>`).join('')}</div><p class="results-status" data-detail-status role="status"></p>
<div class="rental-detail-columns"><article><span class="eyebrow">AVAILABLE RENTAL IN ${e(city.toUpperCase())}, TX</span><h1>${e(x.marketingName||`${x.beds===0?'Studio':x.beds?x.beds+'-Bedroom Home':'Home'} for Rent in ${city}`)}</h1><p class="property-address">${e(address)}</p><dl class="rental-stats">${fact('Monthly rent',money(x),'rent')}${fact('Bedrooms',x.beds,'beds')}${fact('Bathrooms',x.baths,'baths')}${fact('Square feet',x.totalArea?.toLocaleString('en-US'),'area')}</dl>

<section class="detail-section listing-cell"><span class="eyebrow">PROPERTY DETAILS</span><h2>Rental Features</h2><dl class="rental-features">${fact('Property type',x.unitType)}${fact('Availability',availability(x))}${fact('Address',address)}${fact('Pets',pets)}${fact('Security deposit',amount(x.deposit?.amount))}${Array.isArray(x.petRestrictions)&&x.petRestrictions.length?fact('Pet details',x.petRestrictions.join(' · ')):''}</dl>${Array.isArray(x.unitAmenities)&&x.unitAmenities.length?`<ul class="amenities">${x.unitAmenities.filter(v=>typeof v==='string').map(v=>`<li>${e(v)}</li>`).join('')}</ul>`:''}<h2>About This ${e(city)} Rental</h2><p class="description">${e(x.marketingDescription||'Contact Blue Crown for more information about this home.')}</p></section>
${virtualTourSection(x)}
<section class="detail-section listing-cell"><span class="eyebrow">QUICK ANSWERS</span><h2>Rental Questions Answered</h2><details open><summary>How much is the monthly rent?</summary><p>${money(x)} is the advertised base rent. Final lease terms and applicable fees control.</p></details><details><summary>How many bedrooms and bathrooms does this home have?</summary><p>${e(x.beds??'Contact for')} bedrooms and ${e(x.baths??'contact for')} bathrooms${x.totalArea?`, with approximately ${e(x.totalArea.toLocaleString('en-US'))} square feet`:''}.</p></details><details><summary>How do I schedule a tour?</summary><p><a class="textlink" href="${e(tour(x))}" target="_blank" rel="noopener noreferrer">View live tour availability and schedule a visit<span class="sr-only"> (opens in a new tab)</span></a></p></details><details><summary>Are pets allowed?</summary><p>${e(pets)} ${e((x.petRestrictions||[]).join?.(' · ')||'')} Confirm pet requirements and any fees before applying.</p></details></section>
</article>
<aside class="rental-cta"><button class="listing-share" type="button" aria-label="Share listing" title="Share listing"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2"/></svg></button><span class="sr-only" data-share-status role="status"></span><h2>${money(x)}</h2><p>Monthly base rent, plus fees</p>${listingCosts(x)}<div class="actions" data-listing-actions>${safe(x.virtualTourUrl)?'<a class="button outline" href="#virtual-tour">Virtual Tour</a>':''}<a class="button outline" data-requirements href="/residents/#selection-criteria" aria-haspopup="dialog">Rental Requirements</a><a class="button" href="${e(tour(x))}" target="_blank" rel="noopener noreferrer">Schedule Tour<span class="sr-only"> (opens in a new tab)</span></a><a class="button" href="${e(apply(x))}" target="_blank" rel="noopener noreferrer">Apply Now<span class="sr-only"> (opens in a new tab)</span></a></div><p class="listing-contact"><a data-renter-lead-link href="/properties/#renter-inquiry" aria-haspopup="dialog">Contact us</a> or call <a href="tel:+12144324115">214.432.4115</a></p></aside></div>
<section class="detail-section nearby-schools" data-nearby-schools="${e(x._id)}"><span class="eyebrow">LEARN ABOUT THE AREA</span><h2>Nearby Schools</h2><p>Explore schools near this home, from elementary through high school.</p><p data-school-status role="status">School information loads as you explore this section.</p><div data-school-results></div><button class="button outline neutral" data-school-retry hidden type="button">Try again</button><div class="schools-footer"><div class="schools-credit"><a href="https://www.greatschools.org/" rel="nofollow noopener noreferrer" target="_blank"><img src="/assets/affiliations/greatschools.png" alt="GreatSchools.org" width="95" loading="lazy"><span class="sr-only"> (opens in a new tab)</span></a><span>School data provided by <a href="https://www.greatschools.org/" rel="nofollow noopener noreferrer" target="_blank">GreatSchools.org<span class="sr-only"> (opens in a new tab)</span></a> © ${new Date().getFullYear()}. All rights reserved.</span></div></div><noscript><p><a href="https://www.greatschools.org/texas/${e(city.toLowerCase().replace(/[^a-z]+/g,'-'))}/" rel="nofollow noopener noreferrer" target="_blank">Explore schools in ${e(city)} on GreatSchools.org<span class="sr-only"> (opens in a new tab)</span></a></p></noscript></section><section class="detail-section" data-related-section hidden><span class="eyebrow">KEEP EXPLORING</span><h2>More Homes You May Like</h2><div class="rental-cards related-homes" data-related></div></section></div></main>`;
 const origin='https://www.bluecrownproperties.com';
 const url=origin+path(x);
 const seoTitle=`${name} for Rent | Blue Crown Properties`;
 const seoDescription=`${name} in ${city}, Texas — ${money(x)} per month. View photos, details, tours, and application information from Blue Crown.`;
 const socialImage=images[0]||origin+'/assets/story/desktop-poster.webp';
 const schema={
  '@context':'https://schema.org',
  '@graph':[
   {'@type':'Organization','@id':origin+'/#organization',name:'Blue Crown Properties',url:origin+'/'},
   {'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Blue Crown Properties',publisher:{'@id':origin+'/#organization'}},
   {'@type':'WebPage','@id':url+'#webpage',url,name:seoTitle,description:seoDescription,isPartOf:{'@id':origin+'/#website'},about:{'@id':origin+'/#organization'},primaryImageOfPage:{'@type':'ImageObject',url:socialImage},breadcrumb:{'@id':url+'#breadcrumb'}},
   {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:origin+'/'},
    {'@type':'ListItem',position:2,name:'Available homes',item:origin+'/properties/'},
    {'@type':'ListItem',position:3,name:name,item:url}
   ]}
  ]
 };
 const jsonLd=JSON.stringify(schema).replaceAll('<','\\u003c');
 let html=template.replace(/<main\b[\s\S]*?<\/main>/,body)
  .replace(/<title>.*?<\/title>/,`<title>${e(seoTitle)}</title>`)
  .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${e(seoDescription)}">`)
  .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${e(url)}">`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,`<script type="application/ld+json">${jsonLd}</script>`);
 for(const [key,content] of Object.entries({'og:title':seoTitle,'og:description':seoDescription,'og:url':url,'og:image':socialImage,'og:image:alt':`Photo of ${name}`,'twitter:title':seoTitle,'twitter:description':seoDescription,'twitter:image':socialImage})){
  const attr=key.startsWith('og:')?'property':'name';
  const tag=`<meta ${attr}="${e(key)}" content="${e(content)}">`;
  const pattern=new RegExp(`<meta ${attr}="${key}" content="[^"]*">`);
  html=pattern.test(html)?html.replace(pattern,tag):html.replace('</head>',tag+'</head>');
 }
 return html.replace('</body>','<link rel="stylesheet" href="/assets/vendor/leaflet.css"><script type="module" src="/assets/listing-sidebar.mjs"></script><script type="module" src="/assets/schools.mjs?v=5"></script></body>');
}
