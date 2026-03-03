import React, { useState, useEffect } from 'react';
import { Table, Button, Typography, Tag, Card, Row, Col, DatePicker, message, Statistic } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, LogoutOutlined, CalendarOutlined } from '@ant-design/icons';
import api from '../api/axiosConfig';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const Attendance = () => {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({ present: 0, late: 0, absent: 0 });
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    const [selectedDate, setSelectedDate] = useState(null);

    const fetchAttendance = async (page = 1, limit = 10, date = null) => {
        setLoading(true);
        try {
            const dateParam = date ? `&date=${date}` : '';
            const res = await api.get(`/attendance?page=${page}&limit=${limit}${dateParam}`);
            const data = res.data.attendance || (Array.isArray(res.data) ? res.data : []);
            setAttendance(data);
            setPagination(prev => ({
                ...prev,
                current: page,
                pageSize: limit,
                total: res.data.total || data.length || 0
            }));
        } catch (error) {
            message.error('Failed to fetch attendance');
        }
        setLoading(false);
    };

    const fetchStats = async (date = null) => {
        try {
            const dateParam = date ? `?date=${date}` : '';
            const res = await api.get(`/attendance/daily${dateParam}`);
            setStats({ present: res.data.present || 0, late: res.data.late || 0, absent: res.data.absent || 0 });
        } catch (error) {
            console.error('Failed to fetch stats', error);
        }
    };

    useEffect(() => {
        fetchAttendance();
        fetchStats();
    }, []);

    const handleDateChange = (date, dateString) => {
        setSelectedDate(dateString || null);
        fetchAttendance(1, pagination.pageSize, dateString || null);
        fetchStats(dateString || null);
    };

    const columns = [
        {
            title: 'Employee',
            key: 'name',
            ellipsis: true,
            sorter: (a, b) => `${a.Employee?.firstName}`.localeCompare(`${b.Employee?.firstName}`),
            render: (_, record) => {
                const name = record.Employee ? `${record.Employee.firstName} ${record.Employee.lastName}` : `Employee #${record.employeeId}`;
                return <Typography.Text style={{ fontWeight: 600 }} ellipsis={{ tooltip: name }}>{name}</Typography.Text>;
            }
        },
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            sorter: (a, b) => new Date(a.date) - new Date(b.date),
            render: (d) => d || '—'
        },
        {
            title: 'Check In',
            dataIndex: 'checkIn',
            key: 'checkIn',
            render: (t) => t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'
        },
        {
            title: 'Check Out',
            dataIndex: 'checkOut',
            key: 'checkOut',
            render: (t) => t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            filters: [
                { text: 'Present', value: 'Present' },
                { text: 'Late', value: 'Late' },
                { text: 'Absent', value: 'Absent' },
                { text: 'Half Day', value: 'Half Day' },
            ],
            onFilter: (value, record) => record.status === value,
            render: (status) => {
                const color = status === 'Present' ? 'green' : status === 'Late' ? 'orange' : status === 'Half Day' ? 'blue' : 'red';
                return <Tag color={color}>{status?.toUpperCase()}</Tag>;
            }
        },
        {
            title: 'Notes',
            dataIndex: 'notes',
            key: 'notes',
            ellipsis: true,
            render: (n) => <Typography.Text style={{ color: '#64748b' }} ellipsis={{ tooltip: n }}>{n || '—'}</Typography.Text>
        }
    ];

    return (
        <div style={{ color: '#0f172a' }}>
            <div style={{ marginBottom: '32px' }}>
                <Title level={2} style={{ color: '#0f172a', margin: 0 }}>Attendance Tracking</Title>
                <Text style={{ color: '#64748b' }}>Daily logs and attendance management — {pagination.total.toLocaleString()} total records</Text>
            </div>

            <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={8}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>Present</Text>}
                            value={stats.present}
                            prefix={<CheckCircleOutlined style={{ color: '#22c55e' }} />}
                            valueStyle={{ color: '#0f172a', fontWeight: 800 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>Late Arrivals</Text>}
                            value={stats.late}
                            prefix={<ClockCircleOutlined style={{ color: '#f59e0b' }} />}
                            valueStyle={{ color: '#0f172a', fontWeight: 800 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>Absent</Text>}
                            value={stats.absent}
                            prefix={<LogoutOutlined style={{ color: '#ef4444' }} />}
                            valueStyle={{ color: '#0f172a', fontWeight: 800 }}
                        />
                    </Card>
                </Col>
            </Row>

            <Card
                title={<span style={{ color: '#0f172a' }}>Attendance Logs</span>}
                style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px' }}
                extra={
                    <DatePicker
                        style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
                        onChange={handleDateChange}
                        placeholder="Filter by date"
                    />
                }
            >
                <Table
                    columns={columns}
                    dataSource={attendance}
                    rowKey="id"
                    loading={loading}
                    scroll={{ x: 'max-content', y: 480 }}
                    onChange={(p) => fetchAttendance(p.current, p.pageSize, selectedDate)}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        pageSizeOptions: ['10', '20', '50', '100'],
                        showTotal: (total, range) => (
                            <span style={{ position: 'absolute', left: 0, fontWeight: 500, color: '#64748b' }}>
                                <b style={{ color: '#0f172a' }}>{range[0]}-{range[1]}</b> of <b style={{ color: '#0f172a' }}>{total.toLocaleString()}</b> entries
                            </span>
                        ),
                        position: ['bottomRight']
                    }}
                    style={{ background: 'transparent' }}
                />
            </Card>
        </div>
    );
};

export default Attendance;
