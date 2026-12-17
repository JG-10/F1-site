// Ortak bileşenler: Navbar ve Footer tüm sayfalarda burada tek yerden üretilir
const PAGES = [
  ['index.html', 'Ana Sayfa'], ['drivers.html', 'Pilotlar'], ['teams.html', 'Takımlar'],
  ['circuits.html', 'Pistler'], ['champions.html', 'Şampiyonlar'], ['news.html', 'Haberler'],
  ['quiz.html', 'Quiz'], ['contact.html', 'İletişim']
];

function renderNavbar() {
  const current = document.body.dataset.page;
  const links = PAGES.map(([href, label]) =>
    `<li class="nav-item"><a class="nav-link ${href === current ? 'active' : ''}" href="${href}">${label}</a></li>`).join('');
  document.getElementById('navbar').innerHTML = `
  <nav class="navbar navbar-expand-lg navbar-dark">
    <div class="container">
      <a class="navbar-brand" href="index.html"><span>F1</span> Dünyası</a>
      <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menu" aria-label="Menü"><span class="navbar-toggler-icon"></span></button>
      <div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto">${links}</ul></div>
    </div>
  </nav>`;
}

function renderFooter() {
  document.getElementById('footer').innerHTML = `
  <footer class="py-3 mt-5 text-center text-secondary small">
    © ${new Date().getFullYear()} F1 Dünyası – Web Tasarımı ve Programlama Final Projesi
  </footer>`;
}

// Yeniden kullanılabilir kart bileşeni
function card(title, bigText, lines) {
  return `<div class="col-12 col-sm-6 col-lg-4"><div class="card f1-card p-3">
    <div class="num">${esc(bigText)}</div><h5 class="mt-2">${esc(title)}</h5>
    ${lines.map(l => `<div class="text-secondary small">${esc(l)}</div>`).join('')}</div></div>`;
}

// XSS koruması: kullanıcıdan gelen metni güvenli hale getirir
function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Alert bileşeni (Bootstrap)
function showAlert(id, type, text) {
  document.getElementById(id).innerHTML = `<div class="alert alert-${type} mt-3">${esc(text)}</div>`;
}

renderNavbar();
renderFooter();
