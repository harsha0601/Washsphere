const db = require('../config/db');

// Get all students (With advanced filter/sort/search)
exports.getAllStudents = async (req, res) => {
    try {
        const { search, hostel, sortBy, order } = req.query;
        let query = 'SELECT * FROM Students WHERE 1=1';
        let params = [];
        
        if (search) {
            query += ' AND (name LIKE ? OR student_id LIKE ? OR room_no LIKE ?)';
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }
        if (hostel && hostel !== 'All') {
            query += ' AND hostel_name = ?';
            params.push(hostel);
        }
        
        const validSortCols = ['student_id', 'name', 'hostel_name', 'room_no', 'dob'];
        const sortCol = validSortCols.includes(sortBy) ? sortBy : 'student_id';
        const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';
        
        query += ` ORDER BY ${sortCol} ${sortOrder}`;

        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error("SQL Error in getAllStudents:", error.message);
        res.status(500).json({ error: error.message });
    }
};

// Update a single student
exports.updateStudent = async (req, res) => {
    const { id } = req.params;
    const { name, hostel_name, room_no, phone, email, dob, gender } = req.body;
    
    const validHostels = ['Vedavathi', 'Ganga A', 'Ganga B', 'Narmada', 'Yamuna', 'Kaveri', 'Krishna', 'Godavari'];
    if (!validHostels.includes(hostel_name)) {
        return res.status(400).json({ success: false, message: 'Invalid hostel name' });
    }

    try {
        await db.query(
            'UPDATE Students SET name=?, hostel_name=?, room_no=?, phone=?, email=?, dob=?, gender=? WHERE student_id=?',
            [name, hostel_name, room_no, phone, email, dob, gender, id]
        );
        res.json({ success: true, message: 'Student updated successfully' });
    } catch (error) {
        console.error("SQL Error in updateStudent:", error.message);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: 'Phone or Email already exists' });
        }
        res.status(500).json({ error: error.message });
    }
};

// Add a single student
exports.addStudent = async (req, res) => {
    const { student_id, name, hostel_name, room_no, phone, email, dob, gender } = req.body;
    
    // Validation
    if (!student_id || !name || !hostel_name || !room_no || !dob) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const validHostels = ['Vedavathi', 'Ganga A', 'Ganga B', 'Narmada', 'Yamuna', 'Kaveri', 'Krishna', 'Godavari'];
    if (!validHostels.includes(hostel_name)) {
        return res.status(400).json({ success: false, message: 'Invalid hostel name' });
    }

    try {
        // Check duplicate
        const [existing] = await db.query('SELECT student_id FROM Students WHERE student_id = ?', [student_id]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Student already exists' });
        }

        await db.query(
            'INSERT INTO Students (student_id, name, hostel_name, room_no, phone, email, dob, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [student_id, name, hostel_name, room_no, phone, email, dob, gender]
        );
        res.status(201).json({ success: true, message: 'Student added successfully' });
    } catch (error) {
        console.error("SQL Error in addStudent:", error.message);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: 'Student already exists' });
        }
        res.status(500).json({ error: error.message });
    }
};

// Bulk Add Students
exports.bulkAddStudents = async (req, res) => {
    const { students } = req.body;
    if (!Array.isArray(students) || students.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid payload' });
    }

    let inserted = 0;
    try {
        for (let student of students) {
            try {
                // Check duplicate before insert (safely skipping)
                const [existing] = await db.query('SELECT student_id FROM Students WHERE student_id = ?', [student.student_id]);
                if (existing.length === 0) {
                    await db.query(
                        'INSERT INTO Students (student_id, name, hostel_name, room_no, phone, email, dob, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                        [student.student_id, student.name, student.hostel_name, student.room_no, student.phone, student.email, student.dob, student.gender]
                    );
                    inserted++;
                }
            } catch (err) {
                console.error("SQL Error skipping bulk insert row:", err.message);
            }
        }
        res.status(201).json({ success: true, message: `Bulk add complete. Inserted ${inserted} new students.` });
    } catch (error) {
        console.error("SQL Error in bulkAddStudents:", error.message);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.deleteStudent = async (req, res) => {
    const { id } = req.params;
    try {
        // Check if student exists
        const [existing] = await db.query('SELECT student_id FROM Students WHERE student_id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        await db.query('DELETE FROM Students WHERE student_id = ?', [id]);
        res.json({ success: true, message: 'Student deleted successfully' });
    } catch (error) {
        console.error("SQL Error in deleteStudent:", error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.bulkDeleteStudents = async (req, res) => {
    const { student_ids } = req.body;
    if (!Array.isArray(student_ids) || student_ids.length === 0) {
        return res.status(400).json({ success: false, message: 'No students provided' });
    }

    try {
        const placeholders = student_ids.map(() => '?').join(',');
        await db.query(`DELETE FROM Students WHERE student_id IN (${placeholders})`, student_ids);
        res.json({ success: true, message: 'Student deleted successfully' });
    } catch (error) {
        console.error("SQL Error in bulkDeleteStudents:", error.message);
        res.status(500).json({ error: error.message });
    }
};
