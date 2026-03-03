const { Sequelize } = require('sequelize');
require('dotenv').config();

const connectionString = process.env.TARGET_DATABASE_URL;

if (!connectionString) {
    console.error('ERROR: TARGET_DATABASE_URL is not set in your environment.');
    console.log('Use: $env:TARGET_DATABASE_URL="your_url_here"; node test_cloud_connection.js');
    process.exit(1);
}

const testConnection = async () => {
    console.log('Attempting to connect to Cloud Database...');

    // Initialize Sequelize for Postgres with SSL (required for cloud DBs)
    const sequelize = new Sequelize(connectionString, {
        dialect: 'postgres',
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false
            }
        },
        logging: false
    });

    try {
        // 1. Test Authentication
        await sequelize.authenticate();
        console.log('✅ Connection established successfully.');

        // 2. Check Database Version
        const [results] = await sequelize.query('SELECT version();');
        console.log(`📊 DB Version: ${results[0].version}`);

        // 3. List Existing Tables (if any)
        const [tables] = await sequelize.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log(`📂 Existing Tables: ${tables.length > 0 ? tables.map(t => t.table_name).join(', ') : 'None'}`);

        console.log('\n✨ Cloud Database is READY for deployment.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Unable to connect to the database:');
        console.error(error.message);
        process.exit(1);
    }
};

testConnection();
