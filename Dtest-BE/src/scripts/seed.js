const { createDbInstance } = require('../config/conn');
const { hashPassword } = require('../middleware/index');
const moment = require('moment');

async function seedDatabase() {
    try {
        console.log('Starting database seeding...');

        const db = await createDbInstance();
        const userCollection = db.collection('user');

        // Check if admin user already exists
        const existingAdmin = await userCollection.findOne({
            email: 'admin@dtest.com',
            userType: 'admin'
        });

        if (existingAdmin) {
            console.log('Admin user already exists. Skipping seed.');
            return;
        }

        // Create default admin user
        const adminPassword = 'admin123';
        const hashedPassword = await hashPassword(adminPassword);

        const adminUser = {
            firstName: 'System',
            lastName: 'Administrator',
            email: 'admin@dtest.com',
            userType: 'admin',
            status: 'enabled',
            passwordHash: hashedPassword,
            createdAt: moment().format('DD.MM.YYYY HH:mm'),
            // Admin users don't have login expiry
        };

        await userCollection.insertOne(adminUser);

        console.log('Database seeded successfully!');
        console.log('Default admin credentials:');
        console.log('Email: admin@dtest.com');
        console.log('Password: admin123');
        console.log('Please change the default password after first login.');

    } catch (error) {
        console.error('Error seeding database:', error);
        throw error;
    }
}

// Run seed if called directly
if (require.main === module) {
    seedDatabase()
        .then(() => {
            console.log('Seeding completed.');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Seeding failed:', error);
            process.exit(1);
        });
}

module.exports = { seedDatabase };