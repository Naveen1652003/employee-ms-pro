const { sequelize, Department, Role, Employee, User, Attendance } = require('./src/models');
const bcrypt = require('bcryptjs');

const megaSeed = async () => {
    try {
        // Sync database (force: true will drop tables and recreate them)
        await sequelize.sync({ force: true });
        console.log('Database cleared and synced for mega seeding');

        const COUNT = 10500; // Ensuring 10,000+ records for each

        // 1. Create Departments
        console.log(`Generating ${COUNT} departments...`);
        const deptData = [];
        for (let i = 1; i <= COUNT; i++) {
            deptData.push({
                name: `Department ${i}`,
                description: `Description for department ${i}`,
                managerId: null
            });
        }
        const createdDepts = await Department.bulkCreate(deptData);
        console.log(`Created ${createdDepts.length} Departments`);

        // 2. Create Roles
        console.log(`Generating ${COUNT} roles...`);
        const roleData = [];
        const basePermissions = ['view_tasks', 'manage_employees', 'view_reports'];
        for (let i = 1; i <= COUNT; i++) {
            roleData.push({
                name: `Role ${i}`,
                baseSalary: Math.floor(Math.random() * (150000 - 30000) + 30000),
                permissions: basePermissions
            });
        }
        const createdRoles = await Role.bulkCreate(roleData);
        console.log(`Created ${createdRoles.length} Roles`);

        // 3. Create Employees
        console.log(`Generating ${COUNT} employees...`);
        const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Christopher', 'Karen'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

        const employeeData = [];
        for (let i = 1; i <= COUNT; i++) {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const dept = createdDepts[Math.floor(Math.random() * createdDepts.length)];
            const role = createdRoles[Math.floor(Math.random() * createdRoles.length)];
            const statuses = ['Active', 'Inactive', 'On Leave'];

            employeeData.push({
                firstName,
                lastName,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${i}@platinumems.com`,
                phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
                position: role.name,
                departmentId: dept.id,
                roleId: role.id,
                status: statuses[Math.floor(Math.random() * statuses.length)],
                joinDate: new Date(Date.now() - Math.floor(Math.random() * 365 * 3 * 24 * 60 * 60 * 1000)), // up to 3 years ago
                avatar: `https://i.pravatar.cc/150?u=emp${i}`
            });
        }
        const createdEmployees = await Employee.bulkCreate(employeeData);
        console.log(`Successfully created ${createdEmployees.length} Employees`);

        // 4. Create Users (one for each employee)
        console.log(`Generating ${COUNT} users...`);
        const userData = [];
        const hashedPassword = await bcrypt.hash('password123', 10);
        for (let i = 0; i < createdEmployees.length; i++) {
            const emp = createdEmployees[i];
            const roles = ['Admin', 'Manager', 'Employee'];
            userData.push({
                username: `user_${i + 1}`,
                email: emp.email,
                password: hashedPassword,
                role: roles[Math.floor(Math.random() * roles.length)],
                employeeId: emp.id
            });
        }
        // Admin user at the end
        const adminHashed = await bcrypt.hash('admin123', 10);
        userData.push({
            username: 'admin',
            email: 'admin@system.com',
            password: adminHashed,
            role: 'Admin',
            employeeId: null
        });

        await User.bulkCreate(userData);
        console.log(`Created ${userData.length} Users`);

        // 5. Create Attendance Logs (approx 3000)
        console.log('Generating attendance logs...');
        const attendanceData = [];
        const daysToSeed = 10;
        const today = new Date();

        for (let d = 0; d < daysToSeed; d++) {
            const currentDate = new Date(today);
            currentDate.setDate(currentDate.getDate() - d);
            const dateStr = currentDate.toISOString().split('T')[0];

            // For each day, seed attendance for a random subset of employees (approx 80%)
            createdEmployees.forEach(emp => {
                if (Math.random() > 0.3) {
                    const checkInTime = new Date(currentDate);
                    checkInTime.setHours(8 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 60));

                    const checkOutTime = new Date(currentDate);
                    checkOutTime.setHours(17 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 60));

                    const status = checkInTime.getHours() > 9 ? 'Late' : 'Present';

                    attendanceData.push({
                        employeeId: emp.id,
                        date: dateStr,
                        checkIn: checkInTime,
                        checkOut: checkOutTime,
                        status: status,
                        notes: status === 'Late' ? 'Delayed' : ''
                    });
                }
            });
        }
        await Attendance.bulkCreate(attendanceData);
        console.log(`Successfully created ${attendanceData.length} Attendance logs`);

        console.log('\n--- MEGA SEEDING COMPLETE ---');
        console.log(`Departments: ${createdDepts.length}`);
        console.log(`Roles: ${createdRoles.length}`);
        console.log(`Employees: ${createdEmployees.length}`);
        console.log(`Users: ${userData.length}`);
        console.log(`Attendance: ${attendanceData.length}`);

        process.exit(0);
    } catch (error) {
        console.error('Mega seeding failed:', error);
        process.exit(1);
    }
};

megaSeed();
