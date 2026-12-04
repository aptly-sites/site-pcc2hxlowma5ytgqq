function messages(activity) {
  const notices = [];
  const people = (count, singular, plural) => count === 1 ? singular : plural;
  const leads = activity.inquiries, applied = activity.applications;
  if (Number.isSafeInteger(leads) && leads > 0)
    notices.push(['badge', `${leads} other ${people(leads,'person is','people are')} interested in this property.`]);
  if (Number.isSafeInteger(applied) && applied > 0)
    notices.push(['fire', `${applied} ${people(applied,'person has','people have')} applied to this property. It’s in high demand.`]);
  if (!activity.hasActivity && leads === 0 && applied === 0)
    notices.push(['contact', 'This property usually rents out quickly. Reach out for a tour if you’re interested.']);
  return notices;
}

export function showListingActivity(detail, listingId) {
  if (detail.dataset.activityStarted || detail.dataset.listingId !== listingId) return;
  detail.dataset.activityStarted = 'true';
  const controller = new AbortController();
  let notice, timer, stopped = false;
  const timeout = setTimeout(() => controller.abort(), 9000);
  function cleanup() {
    stopped = true;
    controller.abort();
    clearTimeout(timeout);
    clearTimeout(timer);
    notice?.remove();
    window.removeEventListener('pagehide', cleanup);
  }
  window.addEventListener('pagehide', cleanup, {once:true});
  async function load() {
    try {
      const response = await fetch('/api/listing-activity?listing=' + encodeURIComponent(listingId), {signal:controller.signal, cache:'no-store'});
      if (response.ok) {
        const activity = await response.json();
        if (activity.listingId === listingId) return messages(activity);
      }
    } catch { /* A failed lookup cannot establish activity or inactivity. */ }
    finally { clearTimeout(timeout); }
    return [];
  }
  const pending = load();
  function show(queue) {
    if (stopped || !detail.isConnected || detail.dataset.listingId !== listingId || document.hidden || !queue.length) return cleanup();
    const [icon,text] = queue.shift();
    notice = document.createElement('aside');
    notice.className = 'listing-activity';
    notice.innerHTML = '<img width="44" height="44" alt=""><div><strong>Listing activity</strong><p role="status"></p></div><button type="button" aria-label="Dismiss listing activity">×</button>';
    notice.querySelector('img').src = '/assets/listing-activity/' + icon + '.gif';
    detail.append(notice);
    notice.querySelector('p').textContent = text;
    function next() {
      clearTimeout(timer);
      notice.remove();
      timer = setTimeout(() => show(queue), 900);
    }
    function dismissLater() { clearTimeout(timer); timer = setTimeout(next, 6000); }
    notice.querySelector('button').onclick = next;
    notice.addEventListener('focusin', () => clearTimeout(timer));
    notice.addEventListener('focusout', dismissLater);
    dismissLater();
  }
  timer = setTimeout(async () => show(await pending), 2000);
}
