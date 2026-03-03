const { Department, Employee, sequelize } = require('../models');

exports.getAllDepartments = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { count, rows } = await Department.findAndCountAll({
            attributes: [
                'id', 'name', 'description', 'managerId', 'createdAt',
                [sequelize.fn('COUNT', sequelize.col('Employees.id')), 'employeeCount']
            ],
            include: [{ model: Employee, attributes: [] }],
            group: ['Department.id'],
            limit: parseInt(limit),
            offset,
            subQuery: false,
            order: [['id', 'ASC']]
        });

        res.json({ total: count.length, page: parseInt(page), limit: parseInt(limit), departments: rows });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createDepartment = async (req, res) => {
    try {
        const department = await Department.create(req.body);
        res.status(201).json(department);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.updateDepartment = async (req, res) => {
    try {
        const [updated] = await Department.update(req.body, {
            where: { id: req.params.id }
        });
        if (!updated) return res.status(404).json({ message: 'Department not found' });
        const updatedDept = await Department.findByPk(req.params.id);
        res.json(updatedDept);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteDepartment = async (req, res) => {
    try {
        const deleted = await Department.destroy({
            where: { id: req.params.id }
        });
        if (!deleted) return res.status(404).json({ message: 'Department not found' });
        res.json({ message: 'Department deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
