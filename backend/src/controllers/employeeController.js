const { Employee, Department, Role, Attendance, sequelize } = require('../models');
const { Op } = require('sequelize');

exports.getAllEmployees = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', sortBy = 'id', sortOrder = 'DESC' } = req.query;
        const offset = (page - 1) * limit;

        const searchWords = search.split(' ').filter(w => w.trim() !== '');
        const whereClause = searchWords.length > 0 ? {
            [Op.and]: searchWords.map(word => ({
                [Op.or]: [
                    { firstName: { [Op.like]: `%${word}%` } },
                    { lastName: { [Op.like]: `%${word}%` } },
                    { email: { [Op.like]: `%${word}%` } },
                    { position: { [Op.like]: `%${word}%` } }
                ]
            }))
        } : {};

        let order = [[sortBy, sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC']];
        if (sortBy === 'department') {
            order = [[Department, 'name', sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC']];
        } else if (sortBy === 'role') {
            order = [[Role, 'name', sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC']];
        }

        const { count, rows } = await Employee.findAndCountAll({
            where: whereClause,
            include: [Department, Role],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: order
        });

        res.json({
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            employees: rows
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id, {
            include: [Department, Role, Attendance]
        });
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        res.json(employee);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createEmployee = async (req, res) => {
    try {
        const employee = await Employee.create(req.body);
        res.status(201).json(employee);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.updateEmployee = async (req, res) => {
    try {
        const [updated] = await Employee.update(req.body, {
            where: { id: req.params.id }
        });
        if (!updated) return res.status(404).json({ message: 'Employee not found' });
        const updatedEmployee = await Employee.findByPk(req.params.id);
        res.json(updatedEmployee);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteEmployee = async (req, res) => {
    try {
        const deleted = await Employee.destroy({
            where: { id: req.params.id }
        });
        if (!deleted) return res.status(404).json({ message: 'Employee not found' });
        res.json({ message: 'Employee deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const totalEmployees = await Employee.count();
        const activeEmployees = await Employee.count({ where: { status: 'Active' } });
        const departmentStats = await Department.findAll({
            attributes: ['name', [sequelize.fn('COUNT', sequelize.col('Employees.id')), 'employeeCount']],
            include: [{ model: Employee, attributes: [] }],
            group: ['Department.id']
        });

        res.json({
            totalEmployees,
            activeEmployees,
            departmentStats
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
