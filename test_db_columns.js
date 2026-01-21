
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

console.log('Checking Supabase connection...');
console.log('URL:', supabaseUrl ? 'Set' : 'Missing');
console.log('Key:', supabaseKey ? 'Set' : 'Missing');

if (!supabaseUrl || !supabaseKey) {
    console.error('ERROR: Supabase URL or Key is missing in .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testInsert() {
    console.log('\nAttempting to insert test student with new columns...');

    // Unique ID to avoid collisions
    const uniqueId = Math.floor(Math.random() * 10000);
    const testPayload = {
        rfid: `TEST_RFID_${uniqueId}`,
        student_id: `TEST-${uniqueId}`,
        name: 'Test Student DB Check',
        student_phone: '09000000000',
        parent_phone: '09000000000',
        parent_name: 'Test Parent Name', // New column
        course: 'BSIT',                   // New column
        section: 'A',                     // New column
        year_level: 1                     // New column
    };

    console.log('Payload:', JSON.stringify(testPayload, null, 2));

    const { data, error } = await supabase
        .from('students')
        .insert([testPayload])
        .select();

    if (error) {
        console.error('\n❌ INSERT FAILED!');
        console.error('Error Code:', error.code);
        console.error('Error Message:', error.message);
        console.error('Error Details:', error.details);
        console.error('Hint:', error.hint);
    } else {
        console.log('\n✅ INSERT SUCCESS!');
        console.log('Inserted Data:', data);

        // Optional: Clean up
        console.log('Cleaning up test record...');
        await supabase.from('students').delete().eq('student_id', testPayload.student_id);
        console.log('Cleanup done.');
    }
}

testInsert();
