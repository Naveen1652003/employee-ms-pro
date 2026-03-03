import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { Row, Col, Card, Typography, Progress, Statistic } from 'antd';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line, CartesianGrid, Area, AreaChart } from 'recharts';
import { TeamOutlined, RiseOutlined, CheckCircleOutlined, BarChartOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const Analytics = () => {
    const [deptData, setDeptData] = useState([]);
    const [statsData, setStatsData] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [deptRes, statsRes] = await Promise.all([
                    api.get('/analytics/departments'),
                    api.get('/stats')
                ]);
                setDeptData(deptRes.data);
                setStatsData(statsRes.data);
            } catch (error) {
                console.error('Failed to fetch analytics:', error);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const salaryData = [
        { role: 'Engineering', avg: 115000 },
        { role: 'Finance', avg: 98000 },
        { role: 'Marketing', avg: 78000 },
        { role: 'HR', avg: 72000 },
        { role: 'Operations', avg: 68000 },
        { role: 'Sales', avg: 85000 },
    ];

    const hiringTrend = [
        { month: 'Oct', hires: 68, exits: 12 },
        { month: 'Nov', hires: 82, exits: 9 },
        { month: 'Dec', hires: 55, exits: 15 },
        { month: 'Jan', hires: 120, exits: 7 },
        { month: 'Feb', hires: 95, exits: 11 },
        { month: 'Mar', hires: 140, exits: 8 },
    ];

    const retentionRate = statsData.totalEmployees
        ? Math.round((statsData.activeEmployees / statsData.totalEmployees) * 100)
        : 92;

    return (
        <div style={{ color: '#0f172a' }}>
            <div style={{ marginBottom: '32px' }}>
                <Title level={2} style={{ color: '#0f172a', margin: 0 }}>Advanced Employee Analysis</Title>
                <Text style={{ color: '#64748b' }}>
                    Comprehensive breakdown of {(statsData.totalEmployees || 0).toLocaleString()} workforce records
                </Text>
            </div>

            {/* Top Stats */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                {[
                    { title: 'Total Workforce', value: statsData.totalEmployees || 0, icon: <TeamOutlined />, color: 'var(--primary)' },
                    { title: 'Active Employees', value: statsData.activeEmployees || 0, icon: <CheckCircleOutlined />, color: '#22c55e' },
                    { title: 'Total Departments', value: statsData.totalDepts || 0, icon: <BarChartOutlined />, color: '#f59e0b' },
                    { title: 'Retention Rate', value: `${retentionRate}%`, icon: <RiseOutlined />, color: '#8b5cf6' },
                ].map((s, i) => (
                    <Col xs={12} lg={6} key={i}>
                        <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px' }}>
                            <Statistic
                                title={<Text style={{ color: '#64748b' }}>{s.title}</Text>}
                                value={s.value}
                                prefix={React.cloneElement(s.icon, { style: { color: s.color } })}
                                valueStyle={{ color: '#0f172a', fontSize: '22px', fontWeight: 800 }}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row gutter={[24, 24]}>
                {/* Department Distribution Pie */}
                <Col xs={24} lg={12}>
                    <Card
                        title={<span style={{ color: '#0f172a' }}>Top 10 Departments by Headcount</span>}
                        style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px' }}
                    >
                        <div style={{ height: 300 }}>
                            {deptData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={deptData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={90}
                                            paddingAngle={3}
                                            dataKey="value"
                                        >
                                            {deptData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                            formatter={(value, name) => [`${value} employees`, name]}
                                        />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b' }}>
                                    Loading chart data...
                                </div>
                            )}
                        </div>
                    </Card>
                </Col>

                {/* Hiring Trend */}
                <Col xs={24} lg={12}>
                    <Card
                        title={<span style={{ color: '#0f172a' }}>Hiring vs Exit Trend</span>}
                        style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px' }}
                    >
                        <div style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={hiringTrend}>
                                    <defs>
                                        <linearGradient id="hiresGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.15} />
                                            <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="exitsGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis dataKey="month" stroke="#64748b" axisLine={false} tickLine={false} />
                                    <YAxis stroke="#64748b" axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                                    <Legend />
                                    <Area type="monotone" dataKey="hires" name="New Hires" stroke="var(--primary)" strokeWidth={2} fill="url(#hiresGrad)" />
                                    <Area type="monotone" dataKey="exits" name="Exits" stroke="#ef4444" strokeWidth={2} fill="url(#exitsGrad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]} style={{ marginTop: '24px' }}>
                {/* Salary by Role */}
                <Col xs={24} lg={14}>
                    <Card
                        title={<span style={{ color: '#0f172a' }}>Average Salary by Department</span>}
                        style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px' }}
                    >
                        <div style={{ height: 280 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={salaryData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                                    <XAxis type="number" stroke="#64748b" axisLine={false} tickLine={false}
                                        tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                                    <YAxis dataKey="role" type="category" stroke="#64748b" axisLine={false} tickLine={false} width={80} />
                                    <Tooltip
                                        contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                        formatter={(v) => [`$${v.toLocaleString()}`, 'Avg Salary']}
                                    />
                                    <Bar dataKey="avg" name="Avg Salary" fill="var(--primary)" radius={[0, 6, 6, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </Col>

                {/* Workforce Health Score */}
                <Col xs={24} lg={10}>
                    <Card
                        title={<span style={{ color: '#0f172a' }}>Workforce Health Score</span>}
                        style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', height: '100%' }}
                    >
                        <Row gutter={[16, 32]} style={{ marginTop: '12px' }}>
                            <Col span={8} style={{ textAlign: 'center' }}>
                                <Progress type="dashboard" percent={retentionRate} strokeColor="#10b981" trailColor="#f1f5f9" width={80} />
                                <div style={{ marginTop: '8px' }}>
                                    <Text strong style={{ color: '#0f172a', fontSize: '12px' }}>Retention Rate</Text>
                                </div>
                            </Col>
                            <Col span={8} style={{ textAlign: 'center' }}>
                                <Progress type="dashboard" percent={statsData.todayAttendance || 0} strokeColor="var(--primary)" trailColor="#f1f5f9" width={80} />
                                <div style={{ marginTop: '8px' }}>
                                    <Text strong style={{ color: '#0f172a', fontSize: '12px' }}>Today's Attendance</Text>
                                </div>
                            </Col>
                            <Col span={8} style={{ textAlign: 'center' }}>
                                <Progress type="dashboard" percent={78} strokeColor="#f59e0b" trailColor="#f1f5f9" width={80} />
                                <div style={{ marginTop: '8px' }}>
                                    <Text strong style={{ color: '#0f172a', fontSize: '12px' }}>Efficiency Goal</Text>
                                </div>
                            </Col>
                        </Row>

                        <div style={{ marginTop: '24px' }}>
                            {[
                                { label: 'Active Headcount', val: statsData.activeEmployees || 0, total: statsData.totalEmployees || 1, color: '#22c55e' },
                                { label: 'On Leave', val: statsData.onLeave || 0, total: statsData.totalEmployees || 1, color: '#f59e0b' },
                                { label: 'Dept Coverage', val: statsData.totalDepts || 0, total: 10500, color: 'var(--primary)' },
                            ].map((item, i) => (
                                <div key={i} style={{ marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <Text style={{ color: '#64748b', fontSize: '13px' }}>{item.label}</Text>
                                        <Text strong style={{ color: '#0f172a', fontSize: '13px' }}>{item.val.toLocaleString()}</Text>
                                    </div>
                                    <Progress
                                        percent={Math.round((item.val / item.total) * 100)}
                                        strokeColor={item.color}
                                        trailColor="#f1f5f9"
                                        showInfo={false}
                                        size="small"
                                    />
                                </div>
                            ))}
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Analytics;
