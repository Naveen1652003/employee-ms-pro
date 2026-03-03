const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
const { sequelize } = require('./src/models');
const authRoutes = require('./src/routes/authRoutes');
const employeeRoutes = require('./src/routes/employeeRoutes');
const departmentRoutes = require('./src/routes/departmentRoutes');
const attendanceRoutes = require('./src/routes/attendanceRoutes');
const roleRoutes = require('./src/routes/roleRoutes');

app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the EMS API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/roles', roleRoutes);

const { Employee, Department, Role, User, Attendance } = require('./src/models');
app.get('/api/stats', async (req, res) => {
    try {
        const totalEmployees = await Employee.count();
        const activeEmployees = await Employee.count({ where: { status: 'Active' } });
        const onLeave = await Employee.count({ where: { status: 'On Leave' } });
        const totalDepts = await Department.count();
        const totalRoles = await Role.count();

        // Today's attendance percentage
        const todayAtte = await Attendance.count({ where: { date: new Date().toISOString().split('T')[0] } });
        const attendancePercentage = totalEmployees > 0 ? Math.round((todayAtte / totalEmployees) * 100) : 0;

        res.json({
            totalEmployees,
            activeEmployees,
            onLeave,
            totalDepts,
            totalRoles,
            todayAttendance: attendancePercentage
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/analytics/departments', async (req, res) => {
    try {
        // Use a raw query for performance - get top 10 departments by employee count
        const results = await sequelize.query(`
            SELECT d.id, d.name, COUNT(e.id) as value
            FROM Departments d
            LEFT JOIN Employees e ON e.departmentId = d.id
            GROUP BY d.id, d.name
            ORDER BY value DESC
            LIMIT 10
        `, { type: sequelize.constructor.QueryTypes.SELECT });

        const colors = ['var(--primary)', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];
        const formatted = results.map((r, i) => ({
            name: r.name || 'Unassigned',
            value: parseInt(r.value),
            color: colors[i % colors.length]
        }));

        res.json(formatted);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Sync Database & Start Server
// Sync Database & Start Server (conditional for local dev)
if (process.env.NODE_ENV !== 'production' && require.main === module) {
    sequelize.sync().then(() => {
        console.log('Database synced');
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    }).catch(err => {
        console.error('Failed to sync database:', err);
    });
}

// Export for Vercel Serverless Functions
module.exports = app;
