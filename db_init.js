const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data.db');
db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS channels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS claims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    upi TEXT,
    channels_joined TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  // insert sample channels
  const stmt = db.prepare("INSERT INTO channels(title,url) VALUES(?,?)");
  const samples = [
    ['Channel 1','https://t.me/example1'],
    ['Channel 2','https://t.me/example2'],
    ['Channel 3','https://t.me/example3'],
    ['FREE UPI CLAIM','https://t.me/example4'],
    ['Channel 4','https://t.me/example5'],
    ['Channel 5','https://t.me/example6'],
    ['Channel 6','https://t.me/example7'],
    ['Channel 7','https://t.me/example8'],
    ['Channel 8','https://t.me/example9'],
    ['FREE UPI 3K','https://t.me/example10']
  ];
  for(const s of samples) stmt.run(s[0], s[1]);
  stmt.finalize();
  console.log('DB initialized with sample channels.');
});
db.close();