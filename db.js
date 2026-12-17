// SQLite veritabanı: tabloları oluşturur ve ilk verileri ekler
const { DatabaseSync } = require('node:sqlite'); // Node.js'in yerleşik SQLite modülü (ek kurulum gerektirmez)
const path = require('path');
const db = new DatabaseSync(process.env.DB_PATH || path.join(__dirname, 'f1.db'));

db.exec(`
CREATE TABLE IF NOT EXISTS drivers   (id INTEGER PRIMARY KEY, name TEXT, number INTEGER, team TEXT, country TEXT, birth_year INTEGER);
CREATE TABLE IF NOT EXISTS teams     (id INTEGER PRIMARY KEY, name TEXT, base TEXT, first_year INTEGER, color TEXT);
CREATE TABLE IF NOT EXISTS circuits  (id INTEGER PRIMARY KEY, name TEXT, country TEXT, length_km REAL, laps INTEGER, note TEXT);
CREATE TABLE IF NOT EXISTS champions (id INTEGER PRIMARY KEY, name TEXT, country TEXT, titles INTEGER, years TEXT);
CREATE TABLE IF NOT EXISTS news      (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL, category TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS messages  (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS scores    (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, score INTEGER NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
`);

function seed(table, cols, rows) {
  if (db.prepare(`SELECT COUNT(*) c FROM ${table}`).get().c > 0) return;
  const ins = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  db.exec('BEGIN');
  rows.forEach(r => ins.run(...r));
  db.exec('COMMIT');
}

seed('drivers', ['name','number','team','country','birth_year'], [
  ['Max Verstappen', 1, 'Red Bull Racing', 'Hollanda', 1997],
  ['Lewis Hamilton', 44, 'Ferrari', 'Birleşik Krallık', 1985],
  ['Charles Leclerc', 16, 'Ferrari', 'Monako', 1997],
  ['Lando Norris', 4, 'McLaren', 'Birleşik Krallık', 1999],
  ['Oscar Piastri', 81, 'McLaren', 'Avustralya', 2001],
  ['George Russell', 63, 'Mercedes', 'Birleşik Krallık', 1998],
  ['Fernando Alonso', 14, 'Aston Martin', 'İspanya', 1981],
  ['Carlos Sainz', 55, 'Williams', 'İspanya', 1994],
  ['Kimi Antonelli', 12, 'Mercedes', 'İtalya', 2006]
]);
seed('teams', ['name','base','first_year','color'], [
  ['Ferrari', 'Maranello, İtalya', 1950, '#dc0000'],
  ['McLaren', 'Woking, Birleşik Krallık', 1966, '#ff8000'],
  ['Williams', 'Grove, Birleşik Krallık', 1977, '#005aff'],
  ['Sauber', 'Hinwil, İsviçre', 1993, '#52e252'],
  ['Red Bull Racing', 'Milton Keynes, Birleşik Krallık', 2005, '#3671c6'],
  ['Mercedes', 'Brackley, Birleşik Krallık', 2010, '#27f4d2'],
  ['Haas', 'Kannapolis, ABD', 2016, '#b6babd'],
  ['Aston Martin', 'Silverstone, Birleşik Krallık', 2021, '#229971'],
  ['Alpine', 'Enstone, Birleşik Krallık', 2021, '#ff87bc']
]);
seed('circuits', ['name','country','length_km','laps','note'], [
  ['Istanbul Park', 'Türkiye', 5.338, 58, '2005-2011 ve 2020-2021 yıllarında Türkiye GP’ye ev sahipliği yaptı. 8. viraj (Turn 8) ile ünlü.'],
  ['Monza', 'İtalya', 5.793, 53, '“Hız Tapınağı”. Ferrari’nin evi sayılır.'],
  ['Monaco', 'Monako', 3.337, 78, 'Sokak pisti; pole pozisyonu yarışın yarısı demek.'],
  ['Silverstone', 'Birleşik Krallık', 5.891, 52, '1950’deki ilk F1 dünya şampiyonası yarışının yapıldığı pist.'],
  ['Spa-Francorchamps', 'Belçika', 7.004, 44, 'Takvimin en uzun pisti, Eau Rouge virajı efsanedir.'],
  ['Suzuka', 'Japonya', 5.807, 53, 'Sekiz (8) şeklindeki nadir pistlerden biri.']
]);
seed('champions', ['name','country','titles','years'], [
  ['Michael Schumacher', 'Almanya', 7, '1994, 1995, 2000-2004'],
  ['Lewis Hamilton', 'Birleşik Krallık', 7, '2008, 2014, 2015, 2017-2020'],
  ['Juan Manuel Fangio', 'Arjantin', 5, '1951, 1954-1957'],
  ['Alain Prost', 'Fransa', 4, '1985, 1986, 1989, 1993'],
  ['Sebastian Vettel', 'Almanya', 4, '2010-2013'],
  ['Max Verstappen', 'Hollanda', 4, '2021-2024'],
  ['Ayrton Senna', 'Brezilya', 3, '1988, 1990, 1991'],
  ['Niki Lauda', 'Avusturya', 3, '1975, 1977, 1984']
]);
seed('news', ['title','body','category'], [
  ['Hoş geldiniz!', 'Bu site Web Programlama dersi final projesi olarak hazırlanmıştır. Haber ekleyebilir ve silebilirsiniz.', 'Duyuru'],
  ['İstanbul Park geri dönebilir mi?', 'Türkiye GP hayranları İstanbul Park’ın takvime dönmesini bekliyor.', 'Pist']
]);

module.exports = db;
