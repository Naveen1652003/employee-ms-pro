const { sequelize, Department, Role, Employee, User, Attendance } = require('./src/models');
const bcrypt = require('bcryptjs');

const bulkSeed = async () => {
    try {
        await sequelize.sync({ force: true });
        console.log('Database cleared and synced for bulk seeding');

        // 1. Bulk Create Departments (10)
        const deptNames = [
            'Information Technology', 'Human Resources', 'Sales', 'Marketing',
            'Engineering', 'Operations', 'Finance', 'Legal', 'Product Management', 'Customer Support'
        ];
        const depts = await Department.bulkCreate(
            deptNames.map(name => ({ name, description: `${name} description` }))
        );
        console.log('Created 10 Departments');

        // 2. Bulk Create Roles (20)
        const roleNames = [
            'Admin', 'Manager', 'Lead Developer', 'Staff', 'Team Lead', 'Senior Developer',
            'Junior Developer', 'Quality Analyst', 'Product Designer', 'Recruiter',
            'Sales Manager', 'Accountant', 'Analyst', 'Director', 'VP Engineering', 'Executive',
            'Intern', 'Contractor', 'Security Specialist', 'UX Researcher'
        ];
        const roles = await Role.bulkCreate(
            roleNames.map(name => ({
                name,
                baseSalary: Math.floor(Math.random() * (150000 - 45000) + 45000),
                permissions: ['view_tasks', 'manage_employees']
            }))
        );
        console.log('Created 20 Roles');

        // 3. Create Admin User
        const hashedPassword = await bcrypt.hash('admin123', 10);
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
        await User.create({
            username: 'admin',
            email: 'admin@platinumems.com',
            password: hashedPassword,
            role: 'Admin',
            employeeId: adminEmp.id
        });
        console.log('Created Admin account');

        // 4. Bulk Create Employees (1000)
        console.log('Generating 1000 employees...');
        const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Christopher', 'Karen'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

        const employeeData = [];
        for (let i = 1; i <= 1000; i++) {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const dept = depts[Math.floor(Math.random() * depts.length)];
            const role = roles[Math.floor(Math.random() * roles.length)];
            const statuses = ['Active', 'Inactive', 'On Leave'];

            employeeData.push({
                firstName,
                lastName,
                email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${i}@ems.com`,
                phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
                position: role.name,
                departmentId: dept.id,
                roleId: role.id,
                status: statuses[Math.floor(Math.random() * statuses.length)],
                joinDate: new Date(Date.now() - Math.floor(Math.random() * 365 * 2 * 24 * 60 * 60 * 1000)), // up to 2 years ago
                avatar: `https://i.pravatar.cc/150?u=${i}`
            });
        }
        const createdEmployees = await Employee.bulkCreate(employeeData);
        console.log('Successfully created 1000 Employees');

        // 5. Bulk Create Attendance Logs (approx 5000)
        console.log('Generating attendance logs...');
        const attendanceData = [];
        const daysToSeed = 5; // seed for the last 5 days
        const today = new Date();

        for (let d = 0; d < daysToSeed; d++) {
            const currentDate = new Date(today);
            currentDate.setDate(currentDate.getDate() - d);
            const dateStr = currentDate.toISOString().split('T')[0];

            // For each day, seed attendance for a random subset of employees (approx 80%)
            createdEmployees.forEach(emp => {
                if (Math.random() > 0.2) {
                    const checkInTime = new Date(currentDate);
                    checkInTime.setHours(8 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 60)); // Between 8 and 11

                    const checkOutTime = new Date(currentDate);
                    checkOutTime.setHours(17 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 60)); // Between 5 and 8 PM

                    const status = checkInTime.getHours() > 9 ? 'Late' : 'Present';

                    attendanceData.push({
                        employeeId: emp.id,
                        date: dateStr,
                        checkIn: checkInTime,
                        checkOut: checkOutTime,
                        status: status,
                        notes: status === 'Late' ? 'Heavy traffic' : ''
                    });
                }
            });
        }
        await Attendance.bulkCreate(attendanceData);
        console.log(`Successfully created ${attendanceData.length} Attendance logs`);

        console.log('--- BULK SEEDING COMPLETE ---');
        process.exit(0);
    } catch (error) {
        console.error('Bulk seeding failed:', error);
        process.exit(1);
    }
};

bulkSeed();
