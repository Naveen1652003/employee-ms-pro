/**
 * fix_fk.js
 * Assigns existing departments and roles to all employees that currently have null FKs.
 * Does NOT drop or recreate any tables.
 */
const { sequelize, Employee, Department, Role } = require('./src/models');

async function fixForeignKeys() {
    try {
        console.log('Fetching departments and roles...');
        const depts = await Department.findAll({ attributes: ['id'], raw: true });
        const roles = await Role.findAll({ attributes: ['id'], raw: true });

        if (!depts.length || !roles.length) {
            console.error('No departments or roles found. Run mega_seed.js first.');
            process.exit(1);
        }

        console.log(`Found ${depts.length} departments, ${roles.length} roles.`);
        console.log('Fetching all employees with null FKs...');

        const employees = await Employee.findAll({
            where: { departmentId: null },
            attributes: ['id'],
            raw: true
        });

        console.log(`Found ${employees.length} employees needing FK assignment. Updating in batches...`);

        const BATCH = 500;
        let updated = 0;

        for (let i = 0; i < employees.length; i += BATCH) {
            const batch = employees.slice(i, i + BATCH);
            await Promise.all(batch.map(emp => {
                const dept = depts[Math.floor(Math.random() * depts.length)];
                const role = roles[Math.floor(Math.random() * roles.length)];
                return Employee.update(
                    { departmentId: dept.id, roleId: role.id },
                    { where: { id: emp.id } }
                );
            }));
            updated += batch.length;
            if (updated % 2000 === 0 || updated === employees.length) {
                console.log(`  Updated ${updated}/${employees.length}...`);
            }
        }

        console.log('\n✅ All employees now have department and role assigned!');
        console.log(`Total updated: ${updated}`);
        process.exit(0);
    } catch (err) {
        console.error('Fix failed:', err.message);
        process.exit(1);
    }
}

fixForeignKeys();
