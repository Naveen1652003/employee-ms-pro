const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');
require('dotenv').config();

const isLocalStorage = !process.env.DB_HOST || process.env.DB_TYPE === 'sqlite';

const sequelize = process.env.DATABASE_URL
    ? new Sequelize(process.env.DATABASE_URL, {
        dialect: 'postgres',
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false // Required for some providers like Neon/Render/Supabase
            }
        },
        logging: false,
    })
    : (isLocalStorage
        ? new Sequelize({
            dialect: 'sqlite',
            storage: path.join(__dirname, '../../database.sqlite'),
            logging: false,
        })
        : new Sequelize(
            process.env.DB_NAME || 'postgres',
            process.env.DB_USER || 'postgres',
            process.env.DB_PASSWORD || 'postgres',
            {
                host: process.env.DB_HOST || 'localhost',
                port: process.env.DB_PORT || 5432,
                dialect: 'postgres',
                logging: false,
            }
        ));

const User = sequelize.define('User', {
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('Admin', 'Manager', 'Employee'), defaultValue: 'Employee' }
});

const Department = sequelize.define('Department', {
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    managerId: { type: DataTypes.INTEGER, allowNull: true }
});

const Role = sequelize.define('Role', {
    name: { type: DataTypes.STRING, allowNull: false },
    baseSalary: { type: DataTypes.DECIMAL(10, 2) },
    permissions: { type: DataTypes.JSON } // Storing array of permission strings
});

const Employee = sequelize.define('Employee', {
    firstName: { type: DataTypes.STRING, allowNull: false },
    lastName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    phone: { type: DataTypes.STRING },
    joinDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    status: { type: DataTypes.ENUM('Active', 'Inactive', 'On Leave'), defaultValue: 'Active' },
    avatar: { type: DataTypes.STRING }, // URL to image
    position: { type: DataTypes.STRING }
}, {
    indexes: [
        { unique: true, fields: ['email'] },
        { fields: ['status'] }
    ]
});

const Attendance = sequelize.define('Attendance', {
    date: { type: DataTypes.DATEONLY, allowNull: false },
    checkIn: { type: DataTypes.DATE },
    checkOut: { type: DataTypes.DATE },
    status: { type: DataTypes.ENUM('Present', 'Absent', 'Late', 'Half Day'), defaultValue: 'Present' },
    notes: { type: DataTypes.TEXT }
}, {
    indexes: [
        { fields: ['date'] }
    ]
});

// Associations
Department.hasMany(Employee, { foreignKey: 'departmentId' });
Employee.belongsTo(Department, { foreignKey: 'departmentId' });

Role.hasMany(Employee, { foreignKey: 'roleId' });
Employee.belongsTo(Role, { foreignKey: 'roleId' });

Employee.hasOne(User, { foreignKey: 'employeeId' });
User.belongsTo(Employee, { foreignKey: 'employeeId' });

Employee.hasMany(Attendance, { foreignKey: 'employeeId' });
Attendance.belongsTo(Employee, { foreignKey: 'employeeId' });

module.exports = {
    sequelize,
    User,
    Department,
    Role,
    Employee,
    Attendance
};

