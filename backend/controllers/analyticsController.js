const db = require('../config/db');

exports.getDashboardAnalytics = async (req, res) => {
    try {
        // 1. Total Requests
        const [[{ total_requests }]] = await db.query('SELECT COUNT(*) as total_requests FROM Laundry_Request');

        // 2. Revenue Generate (Only Paid)
        const [[{ total_revenue }]] = await db.query('SELECT SUM(amount) as total_revenue FROM Payment WHERE payment_status = "Paid"');

        // 3. Status Distribution
        const [status_counts] = await db.query('SELECT status, COUNT(*) as count FROM Laundry_Request GROUP BY status');

        // 4. Most active Hostel
        const [active_hostels] = await db.query(`
            SELECT s.hostel_name, COUNT(l.request_id) as count 
            FROM Students s 
            LEFT JOIN Laundry_Request l ON s.student_id = l.student_id 
            GROUP BY s.hostel_name 
            ORDER BY count DESC 
            LIMIT 5
        `);

        // 5. Requests per day (Last 7 Days)
        const [requests_per_day] = await db.query(`
            SELECT DATE(request_date) as date, COUNT(*) as count 
            FROM Laundry_Request 
            GROUP BY DATE(request_date) 
            ORDER BY date DESC 
            LIMIT 7
        `);

        res.json({
            success: true,
            total_requests,
            total_revenue: total_revenue || 0,
            status_distribution: status_counts,
            active_hostels,
            requests_per_day: requests_per_day.reverse() // Sort chronologically for charting
        });

    } catch (error) {
        console.error("SQL Error in analytics:", error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch analytics', error: error.message });
    }
};
