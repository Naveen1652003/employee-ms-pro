import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Typography, Table, Tag, Space, Progress, notification } from 'antd';
import {
    UserOutlined,
    TeamOutlined,
    CalendarOutlined,
    RiseOutlined,
    DotChartOutlined,
    CheckCircleOutlined
} from '@ant-design/icons';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import api from '../api/axiosConfig';
import { useSelector } from 'react-redux';

const { Title, Text } = Typography;

const data = [
    { name: 'Mon', attendance: 85, predicted: 90 },
    { name: 'Tue', attendance: 88, predicted: 90 },
    { name: 'Wed', attendance: 92, predicted: 90 },
    { name: 'Thu', attendance: 80, predicted: 90 },
    { name: 'Fri', attendance: 87, predicted: 90 },
];

const Dashboard = () => {
    const { user } = useSelector((state) => state.auth);
    const [stats, setStats] = useState({
        totalEmployees: 0,
        activeEmployees: 0,
        onLeave: 0,
        todayAttendance: 0
    });

    const fetchStats = async () => {
        try {
            const response = await api.get('/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    useEffect(() => {
        fetchStats();

        // Show welcome notification if it hasn't been shown during this session
        const hasShownWelcome = sessionStorage.getItem('welcomeNotificationShown');
        if (!hasShownWelcome && user) {
            notification.success({
                message: `Welcome back, ${user.username}!`,
                description: `Successfully authenticated with ${user.role} privileges.`,
                placement: 'topRight',
                duration: 4.5,
            });
            sessionStorage.setItem('welcomeNotificationShown', 'true');
        }
    }, [user]);

    const recentActivities = [
        { id: 1, type: 'hiring', content: 'New employee John Doe joined IT Department', time: '2 hours ago' },
        { id: 2, type: 'leave', content: 'Sarah Smith applied for Annual Leave', time: '4 hours ago' },
        { id: 3, type: 'attendance', content: 'Attendance report for February generated', time: '1 day ago' },
    ];

    return (
        <div className="dashboard-container" style={{ color: '#0f172a' }}>
            <div style={{ marginBottom: '32px' }}>
                <Title level={2} style={{ color: '#0f172a', margin: 0 }}>Workforce Overview</Title>
                <Text style={{ color: '#64748b' }}>Real-time analytics and system monitoring</Text>
            </div>

            <Row gutter={[24, 24]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>Total Employees</Text>}
                            value={stats.totalEmployees}
                            prefix={<TeamOutlined style={{ color: 'var(--primary)' }} />}
                            valueStyle={{ color: '#0f172a', fontSize: '28px', fontWeight: 800 }}
                        />
                        <div style={{ marginTop: '8px' }}>
                            <Text style={{ color: '#22c55e', fontSize: '12px' }}><RiseOutlined /> +4% from last month</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>Today's Attendance</Text>}
                            value={stats.todayAttendance}
                            suffix="%"
                            prefix={<CheckCircleOutlined style={{ color: '#22c55e' }} />}
                            valueStyle={{ color: '#0f172a', fontSize: '28px', fontWeight: 800 }}
                        />
                        <Progress percent={stats.todayAttendance} size="small" strokeColor="#22c55e" showInfo={false} />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>On Leave</Text>}
                            value={stats.onLeave}
                            prefix={<CalendarOutlined style={{ color: '#f59e0b' }} />}
                            valueStyle={{ color: '#0f172a', fontSize: '28px', fontWeight: 800 }}
                        />
                        <div style={{ marginTop: '8px' }}>
                            <Text style={{ color: '#64748b', fontSize: '12px' }}>Awaiting Approval: 2</Text>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>New Requests</Text>}
                            value={12}
                            prefix={<DotChartOutlined style={{ color: 'var(--primary)' }} />}
                            valueStyle={{ color: '#0f172a', fontSize: '28px', fontWeight: 800 }}
                        />
                        <div style={{ marginTop: '8px' }}>
                            <Text style={{ color: 'var(--primary)', fontSize: '12px' }}>Review Pending</Text>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]} style={{ marginTop: '24px' }}>
                <Col xs={24} lg={16}>
                    <Card title={<span style={{ color: '#0f172a' }}>Attendance Trends</span>} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px' }} headStyle={{ borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data}>
                                    <defs>
                                        <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} />
                                    <YAxis stroke="#64748b" axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                    <Area type="monotone" dataKey="attendance" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorAttendance)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title={<span style={{ color: '#0f172a' }}>Recent Activity</span>} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', height: '100%' }} headStyle={{ borderBottom: '1px solid #f1f5f9' }}>
                        <Space direction="vertical" style={{ width: '100%' }} size="large">
                            {recentActivities.map(activity => (
                                <div key={activity.id} style={{ display: 'flex', gap: '16px' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', marginTop: '6px' }}></div>
                                    <div>
                                        <div style={{ color: '#0f172a', fontSize: '14px', fontWeight: 500 }}>{activity.content}</div>
                                        <div style={{ color: '#64748b', fontSize: '12px' }}>{activity.time}</div>
                                    </div>
                                </div>
                            ))}
                        </Space>
                    </Card>
                </Col>
            </Row>

        </div>
    );

};

export default Dashboard;
