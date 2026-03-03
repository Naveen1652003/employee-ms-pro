const { sequelize } = require('./src/models');

async function ensure() {
    try {
        const queryInterface = sequelize.getQueryInterface();
        await queryInterface.addIndex('Attendances', ['date']);
        console.log('Index on Attendances(date) added.');
        await queryInterface.addIndex('Employees', ['status']);
        console.log('Index on Employees(status) added.');
        process.exit(0);
    } catch (err) {
        console.error('Index might already exist or failed:', err.message);
        process.exit(0);
    }
}

ensure();
