const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

async function alterDB2() {
    try {
        console.log('Connecting to MySQL for Subscription & Gender Updates...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        // Add gender to Students
        try {
            await connection.query('ALTER TABLE Students ADD COLUMN gender VARCHAR(10) DEFAULT "Male"');
            console.log('Added `gender` to Students.');
        } catch(e) { if(e.code !== 'ER_DUP_FIELDNAME') throw e; }

        // Create Subscription Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS Subscription (
                subscription_id INT AUTO_INCREMENT PRIMARY KEY,
                student_id VARCHAR(20),
                plan_type VARCHAR(20),
                total_washes INT,
                used_washes INT DEFAULT 0,
                start_date DATE,
                end_date DATE,
                status VARCHAR(20) DEFAULT 'Active',
                FOREIGN KEY (student_id) REFERENCES Students(student_id) ON DELETE CASCADE
            )
        `);
        console.log('Created `Subscription` table successfully.');

        console.log('✅ Subscription & Gender Schema Alterations Complete.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Alteration Failed:', error);
        process.exit(1);
    }
}

alterDB2();
