const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

async function alterDB() {
    try {
        console.log('Connecting to MySQL for schema updates...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        // Add updated_at to Students
        try {
            await connection.query('ALTER TABLE Students ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
            console.log('Added `updated_at` to Students.');
        } catch(e) { if(e.code !== 'ER_DUP_FIELDNAME') throw e; }

        // Make Laundry_Request status larger to ensure 30 chars
        try {
            await connection.query('ALTER TABLE Laundry_Request MODIFY status VARCHAR(30) DEFAULT "Order Accepted"');
            console.log('Modified `status` in Laundry_Request (VARCHAR 30).');
        } catch(e) { throw e; }

        // Fix payment schema
        try {
            await connection.query('ALTER TABLE Payment ADD COLUMN transaction_id VARCHAR(50)');
            console.log('Added `transaction_id` to Payment.');
        } catch(e) { if(e.code !== 'ER_DUP_FIELDNAME') throw e; }

        try {
            await connection.query('ALTER TABLE Payment ADD COLUMN payment_date DATETIME');
            console.log('Added `payment_date` to Payment.');
        } catch(e) { if(e.code !== 'ER_DUP_FIELDNAME') throw e; }

        console.log('✅ Database Alterations Complete.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Alteration Failed:', error);
        process.exit(1);
    }
}

alterDB();
