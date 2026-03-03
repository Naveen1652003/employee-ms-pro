const { Sequelize } = require('sequelize');
const { Department, Role, Employee, User, Attendance } = require('./src/models');
require('dotenv').config();

const TARGET_URL = process.env.TARGET_DATABASE_URL;

if (!TARGET_URL) {
    console.error('Error: TARGET_DATABASE_URL environment variable is not set.');
    process.exit(1);
}

const migrate = async () => {
    try {
        console.log('--- STARTING MIGRATION ---');

        // 1. Initialize Target Sequelize
        const targetSequelize = new Sequelize(TARGET_URL, {
            dialect: 'postgres',
            dialectOptions: {
                ssl: {
                    require: true,
                    rejectUnauthorized: false
                }
            },
            logging: false
        });

        // 2. Sync Schema on Target
        console.log('Syncing schema to target database...');
        await targetSequelize.sync({ force: true });

        // 3. Define Migration Order (to respect Foreign Keys)
        const models = [
            { name: 'Role', model: Role },
            { name: 'Department', model: Department },
            { name: 'Employee', model: Employee },
            { name: 'User', model: User },
            { name: 'Attendance', model: Attendance }
        ];

        for (const item of models) {
            console.log(`Migrating ${item.name} records...`);

            // Get all records from local
            const localRecords = await item.model.findAll();

            if (localRecords.length > 0) {
                // Convert to plain objects and remove createdAt/updatedAt if they cause issues
                // but usually Sequelize handles them fine on create
                const data = localRecords.map(r => r.get({ plain: true }));

                // Use the target sequelize instance for creating
                // We need to use the model class but bind it to the target connection
                // Or just use queryInterface/raw queries for speed and simplicity
                await targetSequelize.getQueryInterface().bulkInsert(
                    item.model.getTableName(),
                    data
                );
                console.log(`  Successfully copied ${localRecords.length} ${item.name}s`);
            } else {
                console.log(`  No ${item.name} records found to migrate.`);
            }
        }

        console.log('--- MIGRATION COMPLETED SUCCESSFULLY ---');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
};

migrate();
