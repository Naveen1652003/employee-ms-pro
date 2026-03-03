const { sequelize, Department, Role, Employee, User } = require('./src/models');
const bcrypt = require('bcryptjs');

const seed = async () => {
    try {
        await sequelize.sync({ force: true });
        console.log('Database cleared and synced');

        // Create Departments
        const depts = await Department.bulkCreate([
            { name: 'Information Technology', description: 'Tech and Infrastructure' },
            { name: 'Human Resources', description: 'People and Culture' },
            { name: 'Sales', description: 'Revenue and Growth' },
            { name: 'Marketing', description: 'Branding and Outreach' }
        ]);

        // Create Roles
        const roles = await Role.bulkCreate([
            { name: 'Admin', baseSalary: 120000, permissions: ['all'] },
            { name: 'Manager', baseSalary: 90000, permissions: ['view_dept', 'manage_employees'] },
            { name: 'Lead Developer', baseSalary: 110000, permissions: ['code_review'] },
            { name: 'Staff', baseSalary: 60000, permissions: ['view_tasks'] }
        ]);

        // Create an Admin Employee
        const adminEmp = await Employee.create({
            firstName: 'System',
            lastName: 'Admin',
            email: 'admin@platinumems.com',
            phone: '1234567890',
            position: 'Chief Administrator',
            departmentId: depts[0].id,
            roleId: roles[0].id,
            status: 'Active'
        });

        // Create an Admin User
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({
            username: 'admin',
            email: 'admin@platinumems.com',
            password: hashedPassword,
            role: 'Admin',
            employeeId: adminEmp.id
        });

        // Create some sample employees
        await Employee.bulkCreate([
            { firstName: 'Alice', lastName: 'Johnson', email: 'alice@ems.com', departmentId: depts[1].id, roleId: roles[1].id, position: 'HR Manager' },
            { firstName: 'Bob', lastName: 'Smith', email: 'bob@ems.com', departmentId: depts[0].id, roleId: roles[2].id, position: 'Fullstack Dev' },
            { firstName: 'Charlie', lastName: 'Brown', email: 'charlie@ems.com', departmentId: depts[2].id, roleId: roles[3].id, position: 'Sales Associate' }
        ]);

        console.log('Seeding completed successfully');
        process.exit();
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seed();
