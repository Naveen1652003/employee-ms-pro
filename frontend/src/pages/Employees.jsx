import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Typography, Tag, Input, Modal, Form, Select, DatePicker, message, Avatar, Tooltip } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined, MoreOutlined, SearchOutlined } from '@ant-design/icons';
import { Dropdown } from 'antd';
import api from '../api/axiosConfig';
import { useSelector } from 'react-redux';


const { Title, Text } = Typography;
const { Option } = Select;

const Employees = () => {
    const { user } = useSelector((state) => state.auth);
    const isAdmin = user?.role === 'Admin';
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 8 });
    const [form] = Form.useForm();

    const [searchText, setSearchText] = useState('');
    const [sortBy, setSortBy] = useState('id');
    const [sortOrder, setSortOrder] = useState('DESC');

    const fetchEmployees = async (page = 1, limit = 8, search = searchText, sort = sortBy, order = sortOrder) => {
        setLoading(true);
        try {
            const response = await api.get(`/employees?page=${page}&limit=${limit}&search=${search}&sortBy=${sort}&sortOrder=${order}`);
            const data = response.data.employees || (Array.isArray(response.data) ? response.data : []);
            setEmployees(data);
            setPagination({
                ...pagination,
                current: page,
                pageSize: limit,
                total: response.data.total || data.length || 0
            });
        } catch (error) {
            message.error('Failed to fetch employees');
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleAdd = () => {
        setEditingEmployee(null);
        form.resetFields();
        setIsModalVisible(true);
    };

    const handleEdit = (record) => {
        setEditingEmployee(record);
        form.setFieldsValue(record);
        setIsModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/employees/${id}`);
            message.success('Employee deleted successfully');
            fetchEmployees();
        } catch (error) {
            message.error('Failed to delete employee');
        }
    };

    const handleModalOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingEmployee) {
                await api.put(`/employees/${editingEmployee.id}`, values);
                message.success('Employee updated successfully');
            } else {
                await api.post('/employees', values);
                message.success('Employee added successfully');
            }
            setIsModalVisible(false);
            fetchEmployees();
        } catch (error) {
            message.error('Operation failed');
        }
    };

    const columns = [
        {
            title: 'EMPLOYEE',
            key: 'name',
            filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
                <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
                    <Input
                        placeholder="Search employee..."
                        value={selectedKeys[0]}
                        onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                        onPressEnter={() => confirm()}
                        style={{ marginBottom: 8, display: 'block' }}
                    />
                    <Space>
                        <Button
                            type="primary"
                            onClick={() => confirm()}
                            icon={<SearchOutlined />}
                            size="small"
                            style={{ width: 90 }}
                        >
                            Search
                        </Button>
                        <Button
                            onClick={() => {
                                clearFilters({ confirm: true });
                            }}
                            size="small"
                            style={{ width: 90 }}
                        >
                            Reset
                        </Button>
                    </Space>
                </div>
            ),
            filterIcon: (filtered) => (
                <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />
            ),
            render: (_, record) => (
                <Space>
                    <Avatar src={record.avatar} icon={<UserOutlined />} />
                    <div style={{ maxWidth: '180px' }}>
                        <Typography.Text
                            style={{ fontWeight: 600, display: 'block' }}
                            ellipsis={{ tooltip: `${record.firstName} ${record.lastName}` }}
                        >
                            {`${record.firstName} ${record.lastName}`}
                        </Typography.Text>
                        <Typography.Text
                            style={{ fontSize: '12px', color: '#666', display: 'block' }}
                            ellipsis={{ tooltip: record.email }}
                        >
                            {record.email}
                        </Typography.Text>
                    </div>
                </Space>
            ),
        },
        {
            title: 'Department',
            dataIndex: ['Department', 'name'],
            key: 'department',
            ellipsis: true,
            sorter: true,
        },
        {
            title: 'Role',
            dataIndex: 'position',
            key: 'position',
            ellipsis: true,
            sorter: true,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            filters: [
                { text: 'Active', value: 'Active' },
                { text: 'Inactive', value: 'Inactive' },
                { text: 'On Leave', value: 'On Leave' },
            ],
            onFilter: (value, record) => record.status === value,
            render: (status) => {
                let color = 'green';
                if (status === 'Inactive') color = 'red';
                if (status === 'On Leave') color = 'orange';
                return <Tag color={color}>{status.toUpperCase()}</Tag>;
            },
        },
        {
            title: 'Join Date',
            dataIndex: 'joinDate',
            key: 'joinDate',
            sorter: true,
            render: (date) => new Date(date).toLocaleDateString(),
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
                            { key: 'edit', label: 'Edit Profile', icon: <EditOutlined />, onClick: () => handleEdit(record) },
                            { key: 'delete', label: 'Remove Record', icon: <DeleteOutlined />, danger: true, onClick: () => handleDelete(record.id) },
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
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <Title level={2} style={{ color: '#0f172a', margin: 0 }}>Employee Directory</Title>
                    <Text style={{ color: '#64748b' }}>Manage and monitor company workforce</Text>
                </div>
                {isAdmin && (
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAdd}
                        style={{ height: '45px', fontWeight: 600 }}
                    >
                        Add Employee
                    </Button>
                )}
            </div>

            <Table
                columns={finalColumns}
                dataSource={employees}
                rowKey="id"
                loading={loading}
                style={{ background: 'transparent' }}
                scroll={{ x: 'max-content', y: 480 }}
                onChange={(p, filters, sorter) => {
                    const search = filters.name && filters.name[0] ? filters.name[0] : '';
                    let sortField = sortBy;
                    let newSortOrder = sortOrder;

                    if (sorter.order) {
                        sortField = Array.isArray(sorter.field) ? sorter.field[0] : sorter.field;
                        if (sortField === 'Department') sortField = 'department';
                        newSortOrder = sorter.order === 'ascend' ? 'ASC' : 'DESC';
                    } else {
                        sortField = 'id';
                        newSortOrder = 'DESC';
                    }

                    setSearchText(search);
                    setSortBy(sortField);
                    setSortOrder(newSortOrder);

                    fetchEmployees(p.current, p.pageSize, search, sortField, newSortOrder);
                }}
                className="custom-table"
                pagination={{
                    ...pagination,
                    showSizeChanger: true,
                    showTotal: (total, range) => (
                        <span style={{ position: 'absolute', left: 0, fontWeight: 500, color: '#64748b' }}>
                            <b style={{ color: '#0f172a' }}>{range[0]}-{range[1]}</b> of <b style={{ color: '#0f172a' }}>{total}</b> employees
                        </span>
                    ),
                    position: ['bottomRight']
                }}
            />

            <Modal
                title={editingEmployee ? 'Edit Employee' : 'Add Employee'}
                open={isModalVisible}
                onOk={handleModalOk}
                onCancel={() => setIsModalVisible(false)}
                okText={editingEmployee ? 'Update' : 'Create'}
                style={{ top: 20 }}
            >
                <Form form={form} layout="vertical">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Form.Item name="firstName" label="First Name" rules={[{ required: true }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item name="lastName" label="Last Name" rules={[{ required: true }]}>
                            <Input />
                        </Form.Item>
                    </div>
                    <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item name="position" label="Position">
                        <Input />
                    </Form.Item>
                    <Form.Item name="status" label="Status" initialValue="Active">
                        <Select>
                            <Option value="Active">Active</Option>
                            <Option value="Inactive">Inactive</Option>
                            <Option value="On Leave">On Leave</Option>
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Employees;
