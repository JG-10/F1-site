// Sayfa mantığı: body[data-page] değerine göre ilgili fonksiyon çalışır
async function api(url, options) {
  const res = await fetch(url, options && options.body
    ? { ...options, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(options.body) }
    : options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Bir hata oluştu.');
  return data;
}
const $ = id => document.getElementById(id);
const loadError = (id, e) => showAlert(id, 'danger', 'Veriler yüklenemedi: ' + e.message);

const pages = {
  async home() {
    try {
      const [d, t, c] = await Promise.all([api('/api/drivers'), api('/api/teams'), api('/api/circuits')]);
      $('stats').innerHTML = card('Pilot', d.length, ['Sezonun öne çıkan pilotları']) +
        card('Takım', t.length, ['Grid’deki takımlar']) + card('Pist', c.length, ['Efsane pistler']);
    } catch (e) { loadError('stats', e); }
  },

  async drivers() {
    try {
      const list = await api('/api/drivers');
      const render = q => {
        const f = list.filter(d => (d.name + d.team + d.country).toLowerCase().includes(q.toLowerCase()));
        $('list').innerHTML = f.length
          ? f.map(d => card(d.name, '#' + d.number, [d.team, d.country, 'Doğum yılı: ' + d.birth_year])).join('')
          : '<p class="text-secondary">Sonuç bulunamadı.</p>';
      };
      render('');
      $('search').addEventListener('input', e => render(e.target.value));
    } catch (e) { loadError('list', e); }
  },

  async teams() {
    try {
      const list = await api('/api/teams');
      $('list').innerHTML = list.map(t => `<div class="col-12 col-md-6 col-lg-4"><div class="card f1-card p-3" style="border-left-color:${esc(t.color)}">
        <h5><span class="team-dot" style="background:${esc(t.color)}"></span>${esc(t.name)}</h5>
        <div class="text-secondary small">Merkez: ${esc(t.base)}</div>
        <div class="text-secondary small">F1’e giriş: ${esc(t.first_year)}</div></div></div>`).join('');
    } catch (e) { loadError('list', e); }
  },

  async circuits() {
    try {
      const list = await api('/api/circuits');
      $('list').innerHTML = list.map(c => card(c.name, c.length_km + ' km', [c.country, c.laps + ' tur', c.note])).join('');
    } catch (e) { loadError('list', e); }
  },

  async champions() {
    try {
      const list = await api('/api/champions');
      $('body').innerHTML = list.map((c, i) => `<tr><td>${i + 1}</td><td>${esc(c.name)}</td><td>${esc(c.country)}</td>
        <td><span class="badge bg-danger">${esc(c.titles)}</span></td><td>${esc(c.years)}</td></tr>`).join('');
    } catch (e) { loadError('alert', e); }
  },

  async news() {
    const load = async () => {
      try {
        const list = await api('/api/news');
        $('list').innerHTML = list.length ? list.map(n => `<div class="col-12 col-md-6"><div class="card f1-card p-3">
          <span class="badge bg-danger align-self-start mb-2">${esc(n.category)}</span>
          <h5>${esc(n.title)}</h5><p class="mb-1">${esc(n.body)}</p>
          <div class="d-flex justify-content-between"><small class="text-secondary">${esc(n.created_at)}</small>
          <button class="btn btn-sm btn-outline-danger" data-id="${n.id}">Sil</button></div></div></div>`).join('')
          : '<p class="text-secondary">Henüz haber yok.</p>';
      } catch (e) { loadError('list', e); }
    };
    $('list').addEventListener('click', async e => {
      const id = e.target.dataset.id;
      if (!id || !confirm('Bu haber silinsin mi?')) return;
      try { await api('/api/news/' + id, { method: 'DELETE' }); load(); } catch (err) { showAlert('msg', 'danger', err.message); }
    });
    $('form').addEventListener('submit', async e => {
      e.preventDefault();
      try {
        await api('/api/news', { method: 'POST', body: { title: $('title').value, body: $('content').value, category: $('category').value } });
        e.target.reset(); showAlert('msg', 'success', 'Haber eklendi!'); load();
      } catch (err) { showAlert('msg', 'danger', err.message); }
    });
    load();
  },

  async quiz() {
    const Q = [
      ['Formula 1 Dünya Şampiyonası hangi yıl başladı?', ['1950', '1960', '1970', '1980'], 0],
      ['En çok dünya şampiyonluğuna sahip pilotlar (7) kimlerdir?', ['Senna & Prost', 'Schumacher & Hamilton', 'Vettel & Alonso', 'Fangio & Lauda'], 1],
      ['Ferrari’nin merkezi hangi şehirdedir?', ['Milano', 'Roma', 'Maranello', 'Torino'], 2],
      ['İstanbul Park pisti kaç tur sürer?', ['44', '52', '58', '78'], 2],
      ['Monaco GP hangi tür pistte yapılır?', ['Sokak pisti', 'Oval pist', 'Çöl pisti', 'Rally pisti'], 0]
    ];
    let i = 0, score = 0;
    const show = () => {
      if (i >= Q.length) return finish();
      const [q, opts] = Q[i];
      $('quiz').innerHTML = `<h5>Soru ${i + 1}/${Q.length}</h5><p class="fs-5">${esc(q)}</p>
        <div class="d-grid gap-2">${opts.map((o, k) => `<button class="btn btn-outline-light option-btn" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
    };
    const finish = () => {
      $('quiz').innerHTML = `<h4>Skorun: ${score} / ${Q.length}</h4>
        <div class="input-group mb-2"><input id="pname" class="form-control" placeholder="Adın (skor tablosu için)" maxlength="30">
        <button id="save" class="btn btn-f1">Kaydet</button></div><div id="qmsg"></div>`;
      $('save').addEventListener('click', async () => {
        try { await api('/api/scores', { method: 'POST', body: { name: $('pname').value, score } }); showAlert('qmsg', 'success', 'Skor kaydedildi!'); board(); }
        catch (e) { showAlert('qmsg', 'danger', e.message); }
      });
    };
    const board = async () => {
      try {
        const s = await api('/api/scores');
        $('board').innerHTML = s.length ? s.map((x, n) => `<li class="list-group-item bg-transparent text-light d-flex justify-content-between">
          <span>${n + 1}. ${esc(x.name)}</span><span class="badge bg-danger">${esc(x.score)}</span></li>`).join('') : '<li class="list-group-item bg-transparent text-secondary">Henüz skor yok.</li>';
      } catch (e) { $('board').innerHTML = '<li class="list-group-item text-danger">Skorlar yüklenemedi.</li>'; }
    };
    $('quiz').addEventListener('click', e => {
      const k = e.target.dataset.k;
      if (k === undefined) return;
      if (Number(k) === Q[i][2]) score++;
      i++; show();
    });
    show(); board();
  },

  contact() {
    $('form').addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.target;
      if (!f.checkValidity()) { f.classList.add('was-validated'); return; }
      try {
        await api('/api/contact', { method: 'POST', body: { name: $('name').value, email: $('email').value, message: $('message').value } });
        f.reset(); f.classList.remove('was-validated'); showAlert('msg', 'success', 'Mesajınız alındı, teşekkürler!');
      } catch (err) { showAlert('msg', 'danger', err.message); }
    });
  }
};

const run = pages[document.body.dataset.init];
if (run) run();
