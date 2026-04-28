const db = require('../config/db');

// Create a new laundry request with clothes and payment
exports.createRequest = async (req, res) => {
    const { student_id, clothes, total_weight } = req.body;
    try {
        await db.query('START TRANSACTION');

        console.log("=== Creating Request ===");
        console.log("Student ID:", student_id, "Weight:", total_weight);

        // Check for active pass (even if washes are 0 to block it)
        const [passResult] = await db.query(`SELECT *, (total_washes - used_washes) AS remaining_washes FROM Subscription WHERE student_id = ? AND status = 'Active' LIMIT 1`, [student_id]);

        if (passResult.length > 0 && passResult[0].remaining_washes <= 0) {
            await db.query('ROLLBACK');
            return res.status(400).json({ 
                success: false, 
                message: 'Your subscription washes are completed. Please renew your plan.' 
            });
        }

        let status = 'Pending';
        let amount = 90; // Fixed flat rate
        let payment_status = 'Unpaid';
        let payment_method = 'None';
        let isSubscriptionUsed = false;
        let payment_date = null;

        if (passResult.length > 0 && passResult[0].remaining_washes > 0) {
            console.log("Valid pass found. Skipping payment.");
            status = 'Order Accepted';
            amount = 0;
            payment_status = 'Paid';
            payment_method = 'Pass';
            isSubscriptionUsed = true;
            payment_date = new Date();
        } else {
            console.log("No valid pass remaining. Applying flat rate:", amount);
        }

        const [requestResult] = await db.query(
            'INSERT INTO Laundry_Request (student_id, total_weight, status) VALUES (?, ?, ?)',
            [student_id, total_weight, status]
        );
        const request_id = requestResult.insertId;

        for (let cloth of clothes) {
            await db.query(
                'INSERT INTO Clothes (request_id, cloth_type, quantity) VALUES (?, ?, ?)',
                [request_id, cloth.type, cloth.quantity]
            );
        }

        await db.query(
            'INSERT INTO Payment (request_id, amount, payment_status, payment_method, payment_date) VALUES (?, ?, ?, ?, ?)',
            [request_id, amount, payment_status, payment_method, payment_date]
        );

        if (isSubscriptionUsed) {
            await db.query('UPDATE Subscription SET used_washes = used_washes + 1 WHERE subscription_id = ?', [passResult[0].subscription_id]);
            await db.query(`UPDATE Subscription SET status = 'Expired' WHERE (total_washes - used_washes) <= 0 AND subscription_id = ?`, [passResult[0].subscription_id]);
        }

        await db.query('COMMIT');
        res.status(201).json({ success: true, message: 'Request created successfully', request_id });

    } catch (error) {
        await db.query('ROLLBACK');
        console.error("SQL Error in createRequest:", error.message);
        res.status(500).json({ error: error.message });
    }
};

// Get all requests for Admin
exports.getAllRequests = async (req, res) => {
    try {
        const query = `
            SELECT r.request_id, r.status, r.total_weight, r.request_date, 
                   s.name, s.room_no,
                   p.amount, p.payment_status
            FROM Laundry_Request r
            JOIN Students s ON r.student_id = s.student_id
            JOIN Payment p ON r.request_id = p.request_id
            ORDER BY r.request_date DESC
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (error) {
        console.error("SQL Error in getAllRequests:", error.message);
        res.status(500).json({ error: error.message });
    }
};

// Update request status
exports.updateRequestStatus = async (req, res) => {
    const { status } = req.body;
    try {
        await db.query('UPDATE Laundry_Request SET status = ? WHERE request_id = ?', [status, req.params.id]);
        res.json({ success: true, message: 'Status updated' });
    } catch (error) {
        console.error("SQL Error in updateRequestStatus:", error.message);
        res.status(500).json({ error: error.message });
    }
};

// Get requests by specific student
exports.getStudentRequests = async (req, res) => {
    try {
        const query = `
            SELECT r.request_id, r.status, r.total_weight, r.request_date,
                   p.amount, p.payment_status,
                   (
                       SELECT GROUP_CONCAT(CONCAT(c.quantity, 'x ', c.cloth_type) SEPARATOR ', ')
                       FROM Clothes c
                       WHERE c.request_id = r.request_id
                   ) as items_summary
            FROM Laundry_Request r
            LEFT JOIN Payment p ON r.request_id = p.request_id
            WHERE r.student_id = ?
            ORDER BY r.request_date DESC
        `;
        const [rows] = await db.query(query, [req.params.id]);
        res.json(rows);
    } catch (error) {
        console.error("SQL Error in getStudentRequests:", error.message);
        res.status(500).json({ error: error.message });
    }
};

// Get frequently used clothes for a student
exports.getFrequentClothes = async (req, res) => {
    try {
        const query = `
            SELECT c.cloth_type, SUM(c.quantity) as total_qty
            FROM Clothes c
            JOIN Laundry_Request r ON c.request_id = r.request_id
            WHERE r.student_id = ?
            GROUP BY c.cloth_type
            ORDER BY total_qty DESC
            LIMIT 3
        `;
        const [rows] = await db.query(query, [req.params.id]);
        res.json(rows);
    } catch (error) {
        console.error("SQL Error in getFrequentClothes:", error.message);
        res.status(500).json({ error: error.message });
    }
};
