# F1 Dünyası – Web Tasarımı ve Programlama Final Projesi
Teknolojiler: HTML, CSS, JavaScript, Bootstrap 5, Node.js (Express), SQLite (better-sqlite3)

## Çalıştırma
    npm install
    npm start        # http://localhost:3000

## Dosya yapısı
- server.js  -> Express sunucusu ve REST API (doğrulama + hata kontrolü)
- db.js      -> SQLite tabloları ve ilk veriler
- public/    -> 8 sayfa (index, drivers, teams, circuits, champions, news, quiz, contact) + 404.html
- public/js/components.js -> ortak Navbar, Footer, Card bileşenleri
- public/js/app.js        -> sayfa mantığı (fetch, form, quiz)

## Render.com'a yükleme (ücretsiz)
1. Klasörü GitHub'a yükle
2. Render -> New -> Web Service -> repo'yu seç
3. Build Command: npm install   Start Command: npm start
