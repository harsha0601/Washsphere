const db = require('../config/db');

// Admin Login
exports.adminLogin = async (req, res) => {
    const { username, password } = req.body;
    try {
        const [rows] = await db.query('SELECT * FROM Admin WHERE username = ? AND password = ?', [username, password]);
        if (rows.length > 0) {
            res.json({ success: true, message: 'Admin login successful', admin: rows[0] });
        } else {
            res.status(401).json({ success: false, message: 'Invalid Admin Credentials' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

// Student Login (Using DOB as password)
exports.studentLogin = async (req, res) => {
    const { student_id, dob } = req.body;
    
    // Debug Logs
    console.log("=== Student Login Attempt ===");
    console.log("Student ID:", student_id);
    console.log("Raw DOB received:", dob);

    // 1. Handle empty inputs
    if (!student_id || !dob) {
        console.log("Failed: Missing fields");
        return res.status(400).json({ success: false, message: 'Please provide both Student ID and DOB' });
    }

    try {
        // 2. Normalize DOB to YYYY-MM-DD string directly (avoid timezone shift)
        let formattedDOB;
        if (/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
            // Already in correct format from date input
            formattedDOB = dob;
        } else {
            const dateObj = new Date(dob);
            if (isNaN(dateObj.getTime())) {
                console.log("Failed: Invalid date format");
                return res.status(400).json({ success: false, message: 'Invalid Date format' });
            }
            formattedDOB = dateObj.toISOString().split("T")[0];
        }
        console.log("Formatted DOB used for query:", formattedDOB);

        // 3. Use DATE() cast to avoid MySQL UTC timezone mismatch
        const [rows] = await db.query(
            'SELECT * FROM Students WHERE student_id = ? AND DATE(dob) = ?', 
            [student_id, formattedDOB]
        );
        
        console.log("Query Results count:", rows.length);

        // 4. Handle Response
        if (rows.length > 0) {
            console.log("Success: Student logged in -", rows[0].name);
            res.json({ success: true, message: 'Student login successful', student: rows[0] });
        } else {
            console.log("Failed: Credentials don't match database");
            res.status(401).json({ success: false, message: 'Invalid Student ID or Date of Birth' });
        }
    } catch (error) {
        console.error("SQL Error in studentLogin:", error.message);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};

// Change Admin Password
exports.changeAdminPassword = async (req, res) => {
    const { admin_id, old_password, new_password } = req.body;
    
    console.log("=== Admin Password Change ===");
    console.log("Target Admin ID:", admin_id);

    try {
        // 1. Verify old password
        const [rows] = await db.query('SELECT * FROM Admin WHERE admin_id = ? AND password = ?', [admin_id, old_password]);
        
        if (rows.length === 0) {
            console.log("Validation Failed: Incorrect old password");
            return res.status(401).json({ success: false, message: 'Incorrect old password' });
        }

        // 2. Perform Update
        const [updateResult] = await db.query('UPDATE Admin SET password = ? WHERE admin_id = ?', [new_password, admin_id]);
        
        if (updateResult.affectedRows > 0) {
            console.log("Password updated successfully");
            res.json({ success: true, message: 'Password updated successfully' });
        } else {
            console.log("Update failed: No rows affected");
            res.status(500).json({ success: false, message: 'Update failed' });
        }

    } catch (error) {
        console.error("SQL Error in changeAdminPassword:", error.message);
        res.status(500).json({ success: false, message: 'Server Error', error: error.message });
    }
};
