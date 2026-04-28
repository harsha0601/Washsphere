const db = require('../config/db');

// Get all payments (laundry + subscription)
exports.getAllPayments = async (req, res) => {
    try {
        const query = `
            SELECT 
                p.payment_id,
                p.amount,
                p.payment_status,
                p.payment_method,
                s.name as student_name,
                s.room_no,
                r.request_date,
                'Laundry' as payment_type
            FROM Payment p
            JOIN Laundry_Request r ON p.request_id = r.request_id
            JOIN Students s ON r.student_id = s.student_id

            UNION ALL

            SELECT
                sub.subscription_id as payment_id,
                sub.amount,
                'Paid' as payment_status,
                sub.payment_method,
                s.name as student_name,
                s.room_no,
                sub.start_date as request_date,
                CONCAT(sub.plan_type, ' Pass') as payment_type
            FROM Subscription sub
            JOIN Students s ON sub.student_id = s.student_id

            ORDER BY request_date DESC
        `;
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update Payment status
exports.updatePaymentStatus = async (req, res) => {
    const { payment_status, payment_method } = req.body;
    try {
        await db.query(
            'UPDATE Payment SET payment_status = ?, payment_method = ? WHERE payment_id = ?',
            [payment_status, payment_method, req.params.id]
        );
        res.json({ success: true, message: 'Payment status updated' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Interactive Checkout
exports.checkout = async (req, res) => {
    const { request_id, payment_method } = req.body;
    try {
        await db.query('START TRANSACTION');
        
        const fakeTxnId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
        
        // Update payment
        await db.query(`
            UPDATE Payment 
            SET payment_status = 'Paid', payment_method = ?, transaction_id = ?, payment_date = NOW() 
            WHERE request_id = ?
        `, [payment_method || 'Online', fakeTxnId, request_id]);

        // Automatically move request status to Order Accepted
        await db.query(`
            UPDATE Laundry_Request
            SET status = 'Order Accepted'
            WHERE request_id = ?
        `, [request_id]);

        await db.query('COMMIT');
        
        res.json({ success: true, message: 'Payment successful', transaction_id: fakeTxnId });
    } catch (error) {
        await db.query('ROLLBACK');
        console.error("SQL Error in checkout:", error.message);
        res.status(500).json({ success: false, message: 'Payment failed' });
    }
};
