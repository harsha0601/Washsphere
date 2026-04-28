const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

async function fixSubscription() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        // Add missing payment_method column to Subscription table
        await conn.query("ALTER TABLE Subscription ADD COLUMN payment_method VARCHAR(20) DEFAULT 'Cash'");
        console.log('✅ payment_method column added to Subscription table');
    } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') {
            console.log('ℹ️  payment_method column already exists — no changes needed');
        } else {
            console.error('❌ Error:', e.message);
        }
    }

    await conn.end();
    console.log('✅ Fix complete. Subscription purchase should now work.');
    process.exit(0);
}

fixSubscription();
