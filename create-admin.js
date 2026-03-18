require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./config/db');

async function createAdmin() {
    try {
        const username = 'admin';
        const password = 'password123'; // Ubah sesuai kebutuhan
        const fullName = 'Super Admin';
        const role = 'superadmin';

        console.log(`Creating admin: ${username}...`);

        // Cek apakah admin sudah ada
        const [existing] = await db.query('SELECT * FROM admins WHERE username = ?', [username]);
        if (existing.length > 0) {
            console.log('Admin already exists!');
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            'INSERT INTO admins (username, password, full_name, role) VALUES (?, ?, ?, ?)',
            [username, hashedPassword, fullName, role]
        );

        console.log('Admin created successfully!');
        console.log(`Username: ${username}`);
        console.log(`Password: ${password}`);
        process.exit(0);

    } catch (error) {
        console.error('Error creating admin:', error.message);
        process.exit(1);
    }
}

createAdmin();
