const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'OBE_system'
});

console.log("DB file loaded");

db.connect((err) => {
    if (err) {
        console.log("❌ DB ERROR:", err.message);
    } else {
        console.log("✅ Database Connected");
    }
});

module.exports = db;