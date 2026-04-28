const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

(async () => {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
    try {
        await conn.query('ALTER TABLE Subscription ADD COLUMN amount DECIMAL(10,2) DEFAULT 0');
        console.log('✅ amount column added to Subscription table');
    } catch(e) {
        console.log(e.code === 'ER_DUP_FIELDNAME' ? 'ℹ️  amount column already exists' : '❌ ' + e.message);
    }
    await conn.end();
    process.exit(0);
})();
