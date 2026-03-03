import React, { useState, useEffect } from 'react';
import { Table, Button, Typography, Tag, Card, Row, Col, Modal, Form, Input, message, Statistic } from 'antd';
import { PlusOutlined, ApartmentOutlined, UserOutlined, EditOutlined, DeleteOutlined, MoreOutlined, TeamOutlined } from '@ant-design/icons';
import { Dropdown } from 'antd';
import api from '../api/axiosConfig';
import { useSelector } from 'react-redux';

const { Title, Text } = Typography;

const DEPT_COLORS = [
    '#6366f1', '#0284c7', '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316'
];

const Departments = () => {
    const { user } = useSelector((state) => state.auth);
    const isAdmin = user?.role === 'Admin';
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    const [form] = Form.useForm();

    const fetchDepartments = async (page = 1, limit = 10) => {
        setLoading(true);
        try {
            const res = await api.get(`/departments?page=${page}&limit=${limit}`);
            const data = res.data.departments || (Array.isArray(res.data) ? res.data : []);
            setDepartments(data);
            setPagination(prev => ({
                ...prev,
                current: page,
                pageSize: limit,
                total: res.data.total || data.length || 0
            }));
        } catch (error) {
            message.error('Failed to fetch departments');
        }
        setLoading(false);
    };

    useEffect(() => { fetchDepartments(); }, []);

    const handleCreate = async () => {
        try {
            const values = await form.validateFields();
            await api.post('/departments', values);
            message.success('Department created!');
            setIsModalVisible(false);
            form.resetFields();
            fetchDepartments(pagination.current, pagination.pageSize);
        } catch (err) {
            message.error('Failed to create department');
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/departments/${id}`);
            message.success('Department deleted');
            fetchDepartments(pagination.current, pagination.pageSize);
        } catch (err) {
            message.error('Failed to delete department');
        }
    };

    const columns = [
        {
            title: 'Department Name',
            dataIndex: 'name',
            key: 'name',
            ellipsis: true,
            sorter: (a, b) => a.name.localeCompare(b.name),
            render: (text) => (
                <Typography.Text style={{ fontWeight: 600 }} ellipsis={{ tooltip: text }}>{text}</Typography.Text>
            )
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            ellipsis: true,
            render: (text) => (
                <Typography.Text style={{ color: '#64748b' }} ellipsis={{ tooltip: text }}>{text || '—'}</Typography.Text>
            )
        },
        {
            title: 'Employees',
            dataIndex: 'employeeCount',
            key: 'employeeCount',
            sorter: (a, b) => (a.employeeCount || 0) - (b.employeeCount || 0),
            render: (count) => <Tag color="blue">{count || 0} Members</Tag>
        },
        {
            title: 'Action',
            key: 'action',
            fixed: 'right',
            width: 80,
            render: (_, record) => (
                <Dropdown
                    menu={{
                        items: [
                            { key: 'edit', label: 'Edit', icon: <EditOutlined /> },
                            { key: 'delete', label: 'Delete', icon: <DeleteOutlined />, danger: true, onClick: () => handleDelete(record.id) },
                        ],
                    }}
                    trigger={['click']}
                    placement="bottomRight"
                >
                    <Button type="text" icon={<MoreOutlined style={{ fontSize: '18px' }} />} />
                </Dropdown>
            ),
        },
    ];

    const finalColumns = isAdmin ? columns : columns.filter(col => col.key !== 'action');

    // Show top 8 dept cards
    const cardDepts = departments.slice(0, 8);

    return (
        <div style={{ color: '#0f172a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
                <div>
                    <Title level={2} style={{ color: '#0f172a', margin: 0 }}>Departmental Structure</Title>
                    <Text style={{ color: '#64748b' }}>Organize and manage company departments</Text>
                </div>
                {isAdmin && (
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)} style={{ height: '45px' }}>
                        New Department
                    </Button>
                )}
            </div>

            {/* Stats */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={8}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>Total Departments</Text>}
                            value={pagination.total}
                            prefix={<ApartmentOutlined style={{ color: 'var(--primary)' }} />}
                            valueStyle={{ color: '#0f172a', fontWeight: 800 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>Showing Page</Text>}
                            value={`${pagination.current} / ${Math.ceil(pagination.total / pagination.pageSize)}`}
                            prefix={<TeamOutlined style={{ color: '#10b981' }} />}
                            valueStyle={{ color: '#0f172a', fontWeight: 800 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <Statistic
                            title={<Text style={{ color: '#64748b' }}>Records Per Page</Text>}
                            value={pagination.pageSize}
                            prefix={<UserOutlined style={{ color: '#f59e0b' }} />}
                            valueStyle={{ color: '#0f172a', fontWeight: 800 }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Department Cards (current page sample) */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                {cardDepts.map((dept, idx) => (
                    <Col xs={24} sm={12} lg={6} key={dept.id}>
                        <Card
                            style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
                            hoverable
                        >
                            <div style={{ textAlign: 'center' }}>
                                <div style={{
                                    width: '48px', height: '48px',
                                    background: `${DEPT_COLORS[idx % DEPT_COLORS.length]}20`,
                                    borderRadius: '12px', display: 'flex',
                                    justifyContent: 'center', alignItems: 'center', margin: '0 auto 12px'
                                }}>
                                    <ApartmentOutlined style={{ fontSize: '22px', color: DEPT_COLORS[idx % DEPT_COLORS.length] }} />
                                </div>
                                <Text strong style={{ color: '#0f172a', fontSize: '14px', display: 'block', marginBottom: '4px' }} ellipsis={{ tooltip: dept.name }}>{dept.name}</Text>
                                <Tag color="blue">{dept.employeeCount || 0} Members</Tag>
                            </div>
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Table */}
            <Table
                columns={finalColumns}
                dataSource={departments}
                rowKey="id"
                loading={loading}
                style={{ background: 'transparent' }}
                scroll={{ x: 'max-content', y: 480 }}
                onChange={(p) => fetchDepartments(p.current, p.pageSize)}
                className="custom-table"
                pagination={{
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                    total: pagination.total,
                    showSizeChanger: true,
                    pageSizeOptions: ['10', '20', '50'],
                    showTotal: (total, range) => (
                        <span style={{ position: 'absolute', left: 0, fontWeight: 500, color: '#64748b' }}>
                            <b style={{ color: '#0f172a' }}>{range[0]}-{range[1]}</b> of <b style={{ color: '#0f172a' }}>{total}</b> departments
                        </span>
                    ),
                    position: ['bottomRight']
                }}
            />

            <Modal
                title="Create New Department"
                open={isModalVisible}
                onOk={handleCreate}
                onCancel={() => { setIsModalVisible(false); form.resetFields(); }}
                okText="Create"
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="name" label="Department Name" rules={[{ required: true }]}>
                        <Input placeholder="e.g. Engineering" />
                    </Form.Item>
                    <Form.Item name="description" label="Description">
                        <Input.TextArea rows={3} placeholder="Brief description..." />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Departments;
