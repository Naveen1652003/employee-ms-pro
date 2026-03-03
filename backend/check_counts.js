const { sequelize } = require('./src/models');

async function check() {
    try {
        const queryInterface = sequelize.getQueryInterface();
        const tables = await queryInterface.showAllTables();
        console.log('Tables:', tables);

        for (const table of tables) {
            const [results] = await sequelize.query(`SELECT COUNT(*) as count FROM ${table}`);
            console.log(`${table}: ${results[0].count} records`);
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
