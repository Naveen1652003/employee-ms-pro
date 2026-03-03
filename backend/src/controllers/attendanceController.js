const { Attendance, Employee } = require('../models');
const { Op } = require('sequelize');

exports.getAllAttendance = async (req, res) => {
    try {
        const { page = 1, limit = 10, date } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        const where = {};
        if (date) where.date = date;

        const { count, rows } = await Attendance.findAndCountAll({
            where,
            include: [{
                model: Employee,
                attributes: ['firstName', 'lastName', 'departmentId'],
                required: false
            }],
            limit: parseInt(limit),
            offset,
            order: [['date', 'DESC'], ['id', 'DESC']]
        });

        res.json({ total: count, page: parseInt(page), limit: parseInt(limit), attendance: rows });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAttendanceByEmployee = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const { count, rows } = await Attendance.findAndCountAll({
            where: { employeeId: req.params.employeeId },
            limit: parseInt(limit),
            offset,
            order: [['date', 'DESC']]
        });
        res.json({ total: count, page: parseInt(page), limit: parseInt(limit), attendance: rows });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.markAttendance = async (req, res) => {
    const { employeeId, date, type, time } = req.body;
    try {
        let record = await Attendance.findOne({ where: { employeeId, date } });

        if (!record) {
            if (type === 'checkIn') {
                record = await Attendance.create({ employeeId, date, checkIn: time, status: 'Present' });
            } else {
                return res.status(400).json({ message: 'Must check in first' });
            }
        } else {
            if (type === 'checkOut') {
                record.checkOut = time;
                await record.save();
            } else {
                return res.status(400).json({ message: 'Already checked in for today' });
            }
        }
        res.json(record);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getDailyStatus = async (req, res) => {
    const { date } = req.query;
    try {
        const today = date || new Date().toISOString().split('T')[0];
        const present = await Attendance.count({ where: { date: today, status: 'Present' } });
        const late = await Attendance.count({ where: { date: today, status: 'Late' } });
        const absent = await Attendance.count({ where: { date: today, status: 'Absent' } });
        res.json({ present, late, absent, date: today });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

