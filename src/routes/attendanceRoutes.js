const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

/**
 * @route   POST /api/attendance/scan
 * @desc    Process an RFID scan and record attendance if student is registered
 * @access  Public
 */
router.post('/scan', async (req, res) => {
    try {
        const { rfid, timestamp } = req.body;

        // Validate request data
        if (!rfid) {
            return res.status(400).json({
                error: 'RFID identifier is required'
            });
        }

        // Check if RFID exists in students table
        const { data: student, error: studentError } = await supabase
            .from('students')
            .select('rfid, student_id')
            .eq('rfid', rfid.trim())
            .single();

        if (studentError || !student) {
            return res.status(200).json({
                status: 'unregistered'
            });
        }

        // If student exists, create attendance record
        const { error: recordError } = await supabase
            .from('attendance_records')
            .insert([
                {
                    rfid: student.rfid,
                    student_id: student.student_id,
                    timestamp: timestamp || new Date().toISOString()
                }
            ]);

        if (recordError) {
            throw recordError;
        }

        return res.status(201).json({
            status: 'registered'
        });

    } catch (error) {
        console.error(`Attendance Scan Error: ${error.message}`);
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to process attendance scan'
        });
    }
});

module.exports = router;
