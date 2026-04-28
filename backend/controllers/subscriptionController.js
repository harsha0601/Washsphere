const db = require('../config/db');

// Buy or Renew Subscription Pass
exports.purchasePass = async (req, res) => {
    const { student_id, plan_type, payment_method } = req.body;
    if (!payment_method || !['Cash', 'Card', 'UPI'].includes(payment_method)) {
        return res.status(400).json({ success: false, message: 'Invalid or missing payment method' });
    }
    
    if (!['Monthly', 'Yearly'].includes(plan_type)) {
        return res.status(400).json({ success: false, message: 'Invalid plan type' });
    }

    try {
        await db.query('START TRANSACTION');

        console.log("=== Buying Pass ===");
        console.log("Student ID:", student_id, "Plan:", plan_type);

        const total_washes = plan_type === 'Yearly' ? 50 : 4;
        const amount = plan_type === 'Yearly' ? 4000 : 300;
        const startDate = new Date();
        const endDate = new Date();
        if (plan_type === 'Yearly') {
            endDate.setFullYear(endDate.getFullYear() + 1);
        } else {
            endDate.setMonth(endDate.getMonth() + 1);
        }

        // Deactivate existing subscriptions safely
        await db.query(`UPDATE Subscription SET status = 'Expired' WHERE student_id = ? AND status = 'Active'`, [student_id]);

        // Insert new subscription with amount
        await db.query(`
            INSERT INTO Subscription (student_id, plan_type, total_washes, used_washes, start_date, end_date, status, payment_method, amount)
            VALUES (?, ?, ?, 0, ?, ?, 'Active', ?, ?)
        `, [student_id, plan_type, total_washes, startDate, endDate, payment_method, amount]);

        await db.query('COMMIT');
        console.log("Pass successfully recorded in DB");
        res.json({ success: true, message: `${plan_type} pass purchased successfully` });
    } catch (error) {
        await db.query('ROLLBACK');
        console.error("SQL Error in purchasePass:", error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Check active pass
exports.checkPass = async (req, res) => {
    const { student_id } = req.params;
    try {
        // Auto-expire past dates
        await db.query(`UPDATE Subscription SET status = 'Expired' WHERE end_date < CURDATE() AND status = 'Active'`);
        
        // Auto-expire when remaining_washes <= 0
        await db.query(`UPDATE Subscription SET status = 'Expired' WHERE (total_washes - used_washes) <= 0 AND status = 'Active'`);

        const [rows] = await db.query(`SELECT *, (total_washes - used_washes) AS remaining_washes FROM Subscription WHERE student_id = ? AND status = 'Active' LIMIT 1`, [student_id]);
        
        if (rows.length > 0) {
            res.json({ success: true, hasPass: true, pass: rows[0] });
        } else {
            res.json({ success: true, hasPass: false });
        }
    } catch (error) {
        console.error("SQL Error in checkPass:", error.message);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get All subscriptions for Admin
exports.getAllSubscriptions = async (req, res) => {
    try {
        const query = `
            SELECT sub.*, s.name, s.hostel_name, s.room_no,
                   (sub.total_washes - sub.used_washes) AS remaining_washes
            FROM Subscription sub
            JOIN Students s ON sub.student_id = s.student_id
            ORDER BY sub.status ASC, sub.start_date DESC
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
