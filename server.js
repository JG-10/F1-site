// Express sunucusu: statik dosyalar + SQLite tabanlı REST API
const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const wrap = fn => (req, res) => {
  try { fn(req, res); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Sunucu hatası, lütfen tekrar deneyin.' }); }
};
const clean = v => (typeof v === 'string' ? v.trim() : '');

// Liste endpointleri
const lists = {
  drivers: 'SELECT * FROM drivers ORDER BY number',
  teams: 'SELECT * FROM teams ORDER BY first_year',
  circuits: 'SELECT * FROM circuits',
  champions: 'SELECT * FROM champions ORDER BY titles DESC, id',
  news: 'SELECT * FROM news ORDER BY id DESC',
  scores: 'SELECT name, score, created_at FROM scores ORDER BY score DESC, id DESC LIMIT 10'
};
Object.entries(lists).forEach(([k, sql]) =>
  app.get('/api/' + k, wrap((req, res) => res.json(db.prepare(sql).all()))));

// Haber ekle / sil
app.post('/api/news', wrap((req, res) => {
  const title = clean(req.body.title), body = clean(req.body.body), category = clean(req.body.category) || 'Genel';
  if (title.length < 3 || title.length > 100) return res.status(400).json({ error: 'Başlık 3-100 karakter olmalı.' });
  if (body.length < 10 || body.length > 500) return res.status(400).json({ error: 'İçerik 10-500 karakter olmalı.' });
  const r = db.prepare('INSERT INTO news (title, body, category) VALUES (?,?,?)').run(title, body, category);
  res.status(201).json({ id: r.lastInsertRowid });
}));
app.delete('/api/news/:id', wrap((req, res) => {
  const r = db.prepare('DELETE FROM news WHERE id = ?').run(Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: 'Haber bulunamadı.' });
  res.json({ ok: true });
}));

// İletişim formu
app.post('/api/contact', wrap((req, res) => {
  const name = clean(req.body.name), email = clean(req.body.email), message = clean(req.body.message);
  if (name.length < 2) return res.status(400).json({ error: 'Ad en az 2 karakter olmalı.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Geçerli bir e-posta girin.' });
  if (message.length < 10) return res.status(400).json({ error: 'Mesaj en az 10 karakter olmalı.' });
  db.prepare('INSERT INTO messages (name, email, message) VALUES (?,?,?)').run(name, email, message);
  res.status(201).json({ ok: true });
}));

// Quiz skoru
app.post('/api/scores', wrap((req, res) => {
  const name = clean(req.body.name), score = Number(req.body.score);
  if (name.length < 2 || name.length > 30) return res.status(400).json({ error: 'İsim 2-30 karakter olmalı.' });
  if (!Number.isInteger(score) || score < 0 || score > 5) return res.status(400).json({ error: 'Geçersiz skor.' });
  db.prepare('INSERT INTO scores (name, score) VALUES (?,?)').run(name, score);
  res.status(201).json({ ok: true });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Böyle bir API yok.' }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('F1 sitesi çalışıyor: http://localhost:' + PORT));
