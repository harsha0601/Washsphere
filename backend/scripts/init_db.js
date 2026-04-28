const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

async function initializeDB() {
    try {
        console.log('Connecting to MySQL...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });

        // 1. Create DB if not exists
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
        await connection.query(`USE \`${process.env.DB_NAME}\``);
        console.log(`Database '${process.env.DB_NAME}' selected.`);

        // Drop existing tables to ensure clean schema constraints
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('DROP TABLE IF EXISTS Payment, Clothes, Laundry_Request, Subscription, Admin, Students');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        // 1. Students Table
        await connection.query(`
            CREATE TABLE Students (
                student_id VARCHAR(20) PRIMARY KEY,
                name VARCHAR(50) NOT NULL,
                hostel_name VARCHAR(50) NOT NULL,
                room_no VARCHAR(10) NOT NULL,
                phone VARCHAR(15) UNIQUE,
                email VARCHAR(50) UNIQUE,
                dob DATE NOT NULL,
                gender VARCHAR(10)
            )
        `);
        console.log('Table `Students` created.');

        // 2. Laundry_Request Table
        await connection.query(`
            CREATE TABLE Laundry_Request (
                request_id INT AUTO_INCREMENT PRIMARY KEY,
                student_id VARCHAR(20),
                request_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(20) DEFAULT 'Pending',
                total_weight DECIMAL(5,2),
                FOREIGN KEY (student_id) REFERENCES Students(student_id) ON DELETE CASCADE
            )
        `);
        console.log('Table `Laundry_Request` created.');

        // 2.5. Subscription Table
        await connection.query(`
            CREATE TABLE Subscription (
                subscription_id INT AUTO_INCREMENT PRIMARY KEY,
                student_id VARCHAR(20),
                plan_type VARCHAR(20),
                total_washes INT,
                used_washes INT DEFAULT 0,
                start_date DATE,
                end_date DATE,
                status VARCHAR(20),
                FOREIGN KEY (student_id) REFERENCES Students(student_id) ON DELETE CASCADE
            )
        `);
        console.log('Table `Subscription` created.');

        // 3. Clothes Table
        await connection.query(`
            CREATE TABLE Clothes (
                cloth_id INT AUTO_INCREMENT PRIMARY KEY,
                request_id INT,
                cloth_type VARCHAR(50),
                quantity INT,
                FOREIGN KEY (request_id) REFERENCES Laundry_Request(request_id) ON DELETE CASCADE
            )
        `);
        console.log('Table `Clothes` created.');

        // 4. Payment Table
        await connection.query(`
            CREATE TABLE Payment (
                payment_id INT AUTO_INCREMENT PRIMARY KEY,
                request_id INT,
                amount DECIMAL(10,2),
                payment_status VARCHAR(20) DEFAULT 'Unpaid',
                payment_method VARCHAR(20) DEFAULT 'None',
                transaction_id VARCHAR(50),
                payment_date DATETIME,
                FOREIGN KEY (request_id) REFERENCES Laundry_Request(request_id) ON DELETE CASCADE
            )
        `);
        console.log('Table `Payment` created.');

        // 5. Admin Table
        await connection.query(`
            CREATE TABLE Admin (
                admin_id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE,
                password VARCHAR(50)
            )
        `);
        
        await connection.query(`
            INSERT IGNORE INTO Admin (username, password) 
            VALUES ('admin', 'admin123')
        `);
        console.log('Table `Admin` created and seeded.');

        console.log('✅ Database Initialization Complete! All schemas applied with CASCADE.');
        process.exit(0);

    } catch (error) {
        console.error('❌ Database Initialization Failed:', error);
        process.exit(1);
    }
}

initializeDB();
