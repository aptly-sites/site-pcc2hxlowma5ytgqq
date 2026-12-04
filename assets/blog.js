const cards = [...document.querySelectorAll('.blog-card')];
const search = document.querySelector('[data-blog-search]');

if (cards.length && search) {
  const input = search.querySelector('input');
  const status = document.querySelector('[data-blog-count]');
  const empty = document.querySelector('[data-blog-empty]');
  const entries = cards.map(card => ({
    card,
    text: card.querySelector('.blog-card-copy').textContent.toLowerCase()
  }));

  function filterArticles() {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const { card, text } of entries) {
      card.hidden = !words.every(word => text.includes(word));
      if (!card.hidden) count++;
    }
    empty.hidden = count > 0;
    status.textContent = count === 1 ? '1 article found' : `${count} articles found`;
  }

  input.addEventListener('input', filterArticles);
  document.querySelector('[data-blog-reset]').addEventListener('click', () => {
    input.value = '';
    filterArticles();
    input.focus();
  });
  search.hidden = false;
}
