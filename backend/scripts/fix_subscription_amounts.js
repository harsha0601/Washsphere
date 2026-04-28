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

    const [r1] = await conn.query(
        "UPDATE Subscription SET amount = 300 WHERE plan_type = 'Monthly' AND (amount IS NULL OR amount = 0)"
    );
    const [r2] = await conn.query(
        "UPDATE Subscription SET amount = 4000 WHERE plan_type = 'Yearly' AND (amount IS NULL OR amount = 0)"
    );

    console.log('✅ Monthly subscriptions fixed:', r1.affectedRows, 'rows → ₹300');
    console.log('✅ Yearly subscriptions fixed:', r2.affectedRows, 'rows → ₹4000');
    await conn.end();
    process.exit(0);
})();
