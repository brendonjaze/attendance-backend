const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

/**
 * @route   POST /api/students
 * @desc    Register a new student mapping an RFID to their identity
 * @access  Public
 */
router.post('/', async (req, res) => {
    try {
        const { rfid, studentId, name, studentPhone, parentPhone, guardianName, course, section, yearLevel } = req.body;

        console.log('Registering student:', req.body); // Debug log

        // Validate required fields
        if (!rfid || !studentId || !name || !studentPhone || !parentPhone || !guardianName) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'All fields are required: rfid, studentId, name, studentPhone, parentPhone, guardianName'
            });
        }

        // Insert new student into Supabase
        const { data: student, error } = await supabase
            .from('students')
            .insert([
                {
                    rfid: rfid.trim(),
                    student_id: studentId.trim(),
                    name: name.trim(),
                    student_phone: studentPhone.trim(),
                    parent_phone: parentPhone.trim(),
                    parent_name: guardianName.trim(),
                    course: course ? course.trim() : null,
                    section: section ? section.trim() : null,
                    year_level: yearLevel ? parseInt(yearLevel) : null
                }
            ])
            .select()
            .single();

        if (error) {
            // Handle unique constraint violations
            if (error.code === '23505') {
                return res.status(409).json({
                    error: 'Conflict',
                    message: 'A student with this RFID or Student ID already exists'
                });
            }
            throw error;
        }

        res.status(201).json({
            message: 'Student registered successfully',
            student
        });

    } catch (error) {
        console.error(`Student Registration Error: ${error.message}`);
        res.status(500).json({
            error: 'Internal Server Error',
            message: `Failed to register student: ${error.message}`
        });
    }
});

/**
 * @route   GET /api/students
 * @desc    Get all registered students
 * @access  Public
 */
router.get('/', async (req, res) => {
    try {
        const { data: students, error } = await supabase
            .from('students')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json(students);
    } catch (error) {
        console.error(`Fetch Students Error: ${error.message}`);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

module.exports = router;
