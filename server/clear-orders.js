const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.db');

db.serialize(() => {
  db.run('DELETE FROM order_status_history', (err) => {
    if (err) console.log('order_status_history:', err.message);
    else console.log('История статусов очищена');
  });

  db.run('DELETE FROM orders', (err) => {
    if (err) console.log('orders:', err.message);
    else console.log('Заказы очищены');
  });

  db.run("DELETE FROM sqlite_sequence WHERE name='order_status_history'");
  db.run("DELETE FROM sqlite_sequence WHERE name='orders'");
});

db.close(() => {
  console.log('Готово. База очищена.');
});