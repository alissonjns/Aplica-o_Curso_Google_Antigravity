const db = require('./database');
const bcrypt = require('bcrypt');

async function seedAdmin() {
    db.run("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'", (err) => {
        if (err) console.log('Column role might exist already:', err.message);
        
        bcrypt.hash('admin123', 10, (err, hash) => {
            db.run("INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)", ['admin@admin.com', hash, 'admin'], (err) => {
                if(err) console.log('Admin may exist:', err.message);
                else console.log('Admin user created: admin@admin.com / admin123');
                process.exit(0);
            });
        });
    });
}

seedAdmin();
