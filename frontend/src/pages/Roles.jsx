import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Typography, Tag, Card, Modal, Form, Input, InputNumber, message, Statistic } from 'antd';
import { SafetyCertificateOutlined, EditOutlined, DeleteOutlined, LockOutlined, MoreOutlined, TeamOutlined, DollarOutlined } from '@ant-design/icons';
import { Dropdown } from 'antd';
import api from '../api/axiosConfig';
import { useSelector } from 'react-redux';

const { Title, Text } = Typography;

const Roles = () => {
    const { user } = useSelector((state) => state.auth);
    const isAdmin = user?.role === 'Admin';
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingRole, setEditingRole] = useState(null);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
    const [form] = Form.useForm();

    const fetchRoles = async (page = 1, limit = 10) => {
        setLoading(true);
        try {
            const res = await api.get(`/roles?page=${page}&limit=${limit}`);
            const data = res.data.roles || (Array.isArray(res.data) ? res.data : []);
            setRoles(data);
            setPagination(prev => ({
                ...prev,
                current: page,
                pageSize: limit,
                total: res.data.total || data.length || 0
            }));
        } catch (error) {
            message.error('Failed to fetch roles');
        }
        setLoading(false);
    };

    useEffect(() => { fetchRoles(); }, []);

    const handleCreate = async () => {
        try {
            const values = await form.validateFields();
            values.permissions = ['view_tasks', 'manage_employees'];
            if (editingRole) {
                await api.put(`/roles/${editingRole.id}`, values);
                message.success('Role updated!');
            } else {
                await api.post('/roles', values);
                message.success('Role created!');
            }
            setIsModalVisible(false);
            form.resetFields();
            setEditingRole(null);
            fetchRoles(pagination.current, pagination.pageSize);
        } catch (err) {
            message.error('Failed to save role');
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/roles/${id}`);
            message.success('Role deleted');
            fetchRoles(pagination.current, pagination.pageSize);
        } catch (err) {
            message.error('Failed to delete role');
        }
    };

    const handleEdit = (record) => {
        setEditingRole(record);
        form.setFieldsValue({ name: record.name, baseSalary: record.baseSalary });
        setIsModalVisible(true);
    };

    const columns = [
        {
            title: 'Role Name',
            dataIndex: 'name',
            key: 'name',
            ellipsis: true,
            render: (text) => (
                <Space>
                    <SafetyCertificateOutlined style={{ color: 'var(--primary)' }} />
                    <Typography.Text style={{ fontWeight: 600 }} ellipsis={{ tooltip: text }}>{text}</Typography.Text>
                </Space>
            )
        },
        {
            title: 'Base Salary',
            dataIndex: 'baseSalary',
            key: 'baseSalary',
            sorter: (a, b) => (a.baseSalary || 0) - (b.baseSalary || 0),
            render: (salary) => salary ? `$${Number(salary).toLocaleString()}` : '—'
        },
        {
            title: 'Employees',
            dataIndex: 'employeeCount',
            key: 'employeeCount',
            sorter: (a, b) => (a.employeeCount || 0) - (b.employeeCount || 0),
            render: (count) => <Tag color="geekblue">{count || 0} Users</Tag>
        },
        {
            title: 'Permissions',
            dataIndex: 'permissions',
            key: 'permissions',
            render: (perms) => {
                const list = Array.isArray(perms) ? perms : (typeof perms === 'string' ? JSON.parse(perms) : []);
                return (
                    <Space size={[0, 4]} wrap>
                        {list.slice(0, 3).map(p => <Tag key={p} color="green">{p}</Tag>)}
                        {list.length > 3 && <Tag color="default">+{list.length - 3}</Tag>}
                    </Space>
                );
            }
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
                            { key: 'edit', label: 'Edit Role', icon: <EditOutlined />, onClick: () => handleEdit(record) },
                            { key: 'delete', label: 'Delete Role', icon: <DeleteOutlined />, danger: true, onClick: () => handleDelete(record.id) },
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

    return (
        <div style={{ color: '#0f172a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
                <div>
                    <Title level={2} style={{ color: '#0f172a', margin: 0 }}>Roles & Accessibility</Title>
                    <Text style={{ color: '#64748b' }}>Define system access and salary levels</Text>
                </div>
                {isAdmin && (
                    <Button type="primary" icon={<LockOutlined />} onClick={() => { setEditingRole(null); form.resetFields(); setIsModalVisible(true); }} style={{ height: '45px' }}>
                        Create Custom Role
                    </Button>
                )}
            </div>

            {/* Stats */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                <Card style={{ flex: 1, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                    <Statistic title={<Text style={{ color: '#64748b' }}>Total Roles</Text>} value={pagination.total}
                        prefix={<SafetyCertificateOutlined style={{ color: 'var(--primary)' }} />}
                        valueStyle={{ color: '#0f172a', fontWeight: 800 }} />
                </Card>
                <Card style={{ flex: 1, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                    <Statistic title={<Text style={{ color: '#64748b' }}>Avg Salary (sample)</Text>}
                        value={roles.length ? `$${Math.round(roles.reduce((a, r) => a + Number(r.baseSalary || 0), 0) / roles.length).toLocaleString()}` : '—'}
                        prefix={<DollarOutlined style={{ color: '#10b981' }} />}
                        valueStyle={{ color: '#0f172a', fontWeight: 800 }} />
                </Card>
                <Card style={{ flex: 1, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                    <Statistic title={<Text style={{ color: '#64748b' }}>Total Members</Text>}
                        value={roles.reduce((a, r) => a + Number(r.employeeCount || 0), 0)}
                        prefix={<TeamOutlined style={{ color: '#f59e0b' }} />}
                        valueStyle={{ color: '#0f172a', fontWeight: 800 }} />
                </Card>
            </div>

            <Card style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px' }}>
                <Table
                    columns={finalColumns}
                    dataSource={roles}
                    rowKey="id"
                    loading={loading}
                    style={{ background: 'transparent' }}
                    scroll={{ x: 'max-content', y: 480 }}
                    onChange={(p) => fetchRoles(p.current, p.pageSize)}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: true,
                        pageSizeOptions: ['10', '20', '50'],
                        showTotal: (total, range) => (
                            <span style={{ position: 'absolute', left: 0, fontWeight: 500, color: '#64748b' }}>
                                <b style={{ color: '#0f172a' }}>{range[0]}-{range[1]}</b> of <b style={{ color: '#0f172a' }}>{total}</b> roles
                            </span>
                        ),
                        position: ['bottomRight']
                    }}
                />
            </Card>

            <Modal
                title={editingRole ? 'Edit Role' : 'Create Role'}
                open={isModalVisible}
                onOk={handleCreate}
                onCancel={() => { setIsModalVisible(false); form.resetFields(); setEditingRole(null); }}
                okText={editingRole ? 'Update' : 'Create'}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="name" label="Role Name" rules={[{ required: true }]}>
                        <Input placeholder="e.g. Senior Developer" />
                    </Form.Item>
                    <Form.Item name="baseSalary" label="Base Salary ($)">
                        <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g. 75000" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Roles;
