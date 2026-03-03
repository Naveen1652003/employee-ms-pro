const { Role, Employee, sequelize } = require('../models');

exports.getAllRoles = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { count, rows } = await Role.findAndCountAll({
            attributes: [
                'id', 'name', 'baseSalary', 'permissions', 'createdAt',
                [sequelize.fn('COUNT', sequelize.col('Employees.id')), 'employeeCount']
            ],
            include: [{ model: Employee, attributes: [] }],
            group: ['Role.id'],
            limit: parseInt(limit),
            offset,
            subQuery: false,
            order: [['id', 'ASC']]
        });

        res.json({ total: count.length, page: parseInt(page), limit: parseInt(limit), roles: rows });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createRole = async (req, res) => {
    try {
        const role = await Role.create(req.body);
        res.status(201).json(role);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.updateRole = async (req, res) => {
    try {
        const [updated] = await Role.update(req.body, { where: { id: req.params.id } });
        if (!updated) return res.status(404).json({ message: 'Role not found' });
        const updatedRole = await Role.findByPk(req.params.id);
        res.json(updatedRole);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteRole = async (req, res) => {
    try {
        const deleted = await Role.destroy({ where: { id: req.params.id } });
        if (!deleted) return res.status(404).json({ message: 'Role not found' });
        res.json({ message: 'Role deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
