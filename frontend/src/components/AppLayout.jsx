import React, { useState } from 'react';
import { Layout, Menu, Button, Avatar, Space, Typography, Badge, Input, Dropdown, Modal, Tag, Popconfirm, Form, Row, Col } from 'antd';




import {
    DashboardOutlined,
    TeamOutlined,
    UserOutlined,
    LogoutOutlined,
    CalendarOutlined,
    BellOutlined,
    SearchOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    SettingOutlined,
    AppstoreOutlined,
    AuditOutlined,
    SafetyCertificateOutlined,
    KeyOutlined,
    BgColorsOutlined,
    DownOutlined,
    EditOutlined,
    LockOutlined,
    CrownOutlined
} from '@ant-design/icons';



import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { setPrimaryColor } from '../store/themeSlice';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const AppLayout = ({ children }) => {
    const [collapsed, setCollapsed] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isPassModalOpen, setIsPassModalOpen] = useState(false);

    const { primaryColor: themeColor } = useSelector((state) => state.theme);

    const [profileForm] = Form.useForm();
    const [passwordForm] = Form.useForm();
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);


    const handleLogout = () => {
        sessionStorage.removeItem('welcomeNotificationShown');
        dispatch(logout());
        navigate('/login');
    };

    const handleThemeChange = (color) => {
        dispatch(setPrimaryColor(color));
        document.documentElement.style.setProperty('--primary', color);
    };

    const handleMenuClick = ({ key }) => {
        if (key === 'profile') setIsProfileOpen(true);
        else if (key === 'settings') setIsSettingsOpen(true);
        else if (key === 'password') setIsPassModalOpen(true);
        else if (key === 'logout') {
            Modal.confirm({
                title: 'Sign Out',
                content: 'Are you sure you want to sign out from the system?',
                okText: 'Sign Out',
                okType: 'danger',
                cancelText: 'Cancel',
                borderRadius: '16px',
                onOk() {
                    handleLogout();
                },
            });
        }
    };




    const profileMenuItems = [
        {
            key: 'user-info',
            label: (
                <div style={{ padding: '4px 0' }}>
                    <Text strong style={{ display: 'block' }}>{user?.username || 'Admin User'}</Text>
                    <Text type="secondary" style={{ fontSize: '12px' }}>{user?.email || 'admin@ems.com'}</Text>
                </div>
            ),
            disabled: true,
        },
        { type: 'divider' },
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: 'Profile',
        },
        {
            key: 'settings',
            icon: <SettingOutlined />,
            label: 'Settings',
        },
        {
            key: 'password',
            icon: <LockOutlined />,
            label: 'Change Password',
        },

        { type: 'divider' },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Sign out',
            danger: true,
        },
    ];




    const menuItems = [
        { key: '/dashboard', icon: <DashboardOutlined />, label: <Link to="/dashboard">DASHBOARD</Link> },
        { key: '/employees', icon: <TeamOutlined />, label: <Link to="/employees">EMPLOYEES</Link> },
        { key: '/departments', icon: <AppstoreOutlined />, label: <Link to="/departments">DEPARTMENTS</Link> },
        { key: '/roles', icon: <SafetyCertificateOutlined />, label: <Link to="/roles">ROLES</Link> },
        { key: '/attendance', icon: <CalendarOutlined />, label: <Link to="/attendance">ATTENDANCE</Link> },
        { key: '/analytics', icon: <AuditOutlined />, label: <Link to="/analytics">ANALYSIS</Link> },
    ];


    return (
        <Layout style={{ minHeight: '100vh', background: '#f8fafc' }}>
            {/* Sidebar */}
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                width={260}
                style={{
                    backgroundColor: '#f0f9ff',
                    borderRight: '1px solid #e2e8f0',
                    zIndex: 1000,
                    overflow: 'auto',
                    height: '100vh',
                    position: 'fixed',
                    left: 0,
                    top: 0,
                    bottom: 0
                }}
            >
                {/* Sidebar Logo Area */}
                <div style={{
                    height: 80,
                    display: 'flex',
                    alignItems: 'center',
                    padding: collapsed ? '0' : '0 24px',
                    justifyContent: 'space-between',
                    gap: '12px',
                    transition: 'all 0.3s'
                }}>
                    <Space align="center" style={{ gap: '12px' }}>
                        <div style={{
                            width: '36px',
                            height: '36px',
                            background: themeColor,
                            borderRadius: '50%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexShrink: 0,
                            boxShadow: `0 4px 12px ${themeColor}40`
                        }}>
                            <CrownOutlined style={{ fontSize: '18px', color: '#fff' }} />
                        </div>
                        {!collapsed && (
                            <Title level={4} style={{
                                margin: 0,
                                color: '#0f172a',
                                fontSize: '18px',
                                fontWeight: 800,
                                letterSpacing: '-1.5px',
                                fontFamily: "'Outfit', sans-serif"
                            }}>
                                PLATINUM<span style={{ color: themeColor }}>EMS</span>
                            </Title>
                        )}
                    </Space>
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        style={{
                            fontSize: '16px',
                            color: themeColor,
                            padding: 0,
                            width: 32,
                            height: 32,
                            marginRight: collapsed ? 0 : 4,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center'
                        }}
                    />
                </div>

                <Sider
                    theme="light"
                    width="100%"
                    style={{ background: 'transparent' }}
                >
                    <Menu
                        theme="light"
                        mode="inline"
                        selectedKeys={[location.pathname]}
                        items={menuItems.map(item => ({
                            ...item,
                            icon: React.cloneElement(item.icon, { style: { color: themeColor } })
                        }))}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            marginTop: '12px',
                            fontSize: '13px',
                            fontWeight: 700,
                            letterSpacing: '1px'
                        }}
                    />
                </Sider>
            </Sider>

            <Layout style={{ background: '#f8fafc', marginLeft: collapsed ? 80 : 260, transition: 'all 0.2s' }}>
                {/* Topbar/Header */}
                <Header style={{
                    background: '#fff',
                    padding: '0 32px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    borderBottom: '1px solid #e2e8f0',
                    height: 80
                }}>

                    <Space size="middle" align="center">
                        <Badge count={0} color={themeColor} size="small" offset={[-2, 6]}>
                            <Button shape="circle" icon={<BellOutlined />} style={{ color: themeColor, background: 'transparent', border: 'none' }} />
                        </Badge>

                        <div style={{ width: '1px', height: '24px', background: '#e2e8f0', margin: '0 8px' }}></div>

                        <Dropdown menu={{ items: profileMenuItems, onClick: handleMenuClick }} placement="bottomRight" trigger={['click']}>

                            <Space align="center" style={{
                                marginLeft: '12px',
                                cursor: 'pointer',
                                padding: '4px 8px',
                                borderRadius: '12px',
                                transition: 'all 0.3s',
                                background: 'transparent'
                            }}
                                className="profile-trigger"
                                onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <div style={{ textAlign: 'right', marginRight: '8px' }}>
                                    <Text style={{ color: '#0f172a', fontWeight: 600, display: 'block', lineHeight: 1 }}>{user?.username || 'Admin User'}</Text>
                                    <Text style={{ color: '#64748b', fontSize: '12px' }}>System Admin</Text>
                                </div>
                                <Avatar
                                    size={44}
                                    style={{
                                        backgroundColor: '#f1f5f9',
                                        border: `2px solid ${themeColor}`,
                                        padding: '2px'
                                    }}
                                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'Admin'}`}
                                />
                                <DownOutlined style={{ fontSize: '12px', color: '#64748b', marginLeft: '4px' }} />
                            </Space>
                        </Dropdown>

                    </Space>
                </Header>

                {/* Dashboard Main Content */}
                <Content style={{
                    margin: '32px',
                    minHeight: 280,
                }}>
                    <div style={{
                        background: '#fff',
                        padding: 40,
                        borderRadius: '24px',
                        border: '1px solid #e2e8f0',
                        minHeight: '80vh',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                    }}>
                        {children}
                    </div>
                </Content>
            </Layout>

            {/* Settings Modal - Dynamic Theme Color */}
            <Modal
                title={<span><SettingOutlined /> System Settings</span>}
                open={isSettingsOpen}
                onCancel={() => setIsSettingsOpen(false)}
                footer={null}
                borderRadius={16}
            >
                <div style={{ padding: '8px 0' }}>
                    <div style={{ marginBottom: '24px' }}>
                        <Text strong style={{ display: 'block', marginBottom: '8px' }}>
                            <BgColorsOutlined /> Brand Identity Color
                        </Text>
                        <Text type="secondary" style={{ fontSize: '13px', display: 'block', marginBottom: '16px' }}>
                            Choose a quick palette or enter a custom hex code to refresh the platform's visual identity.
                        </Text>

                        <Space wrap style={{ marginBottom: '20px' }}>
                            {['#0284c7', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'].map(color => (
                                <div
                                    key={color}
                                    onClick={() => handleThemeChange(color)}
                                    style={{
                                        width: '32px',
                                        height: '32px',
                                        background: color,
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        border: themeColor === color ? '3px solid #000' : '2px solid transparent',
                                        transition: 'all 0.2s'
                                    }}
                                />
                            ))}
                        </Space>

                        <Input
                            placeholder="e.g. #0284c7"
                            value={themeColor}
                            onChange={(e) => handleThemeChange(e.target.value)}
                            prefix={<div style={{ width: 16, height: 16, background: themeColor, borderRadius: 4, border: '1px solid #ddd' }} />}
                            style={{ height: '45px', borderRadius: '8px', marginBottom: '24px' }}
                        />
                    </div>
                    <Button type="primary" block style={{ height: '45px' }} onClick={() => setIsSettingsOpen(false)}>
                        Save Application Theme
                    </Button>
                </div>
            </Modal>


            {/* Profile Modal - Comprehensive Bio Data & Edit */}
            <Modal
                title={<span><UserOutlined /> {isEditing ? 'Update Profile Information' : 'User Bio Data'}</span>}
                open={isProfileOpen}
                onCancel={() => { setIsProfileOpen(false); setIsEditing(false); }}
                footer={[
                    <div style={{ display: 'flex', gap: '12px' }}>
                        {isEditing ? (
                            <>
                                <Button style={{ flex: 1 }} onClick={() => setIsEditing(false)}>Discard</Button>
                                <Button type="primary" style={{ flex: 1 }} onClick={() => setIsEditing(false)}>Save Profile</Button>
                            </>
                        ) : (
                            <>
                                <Button type="primary" style={{ flex: 2 }} icon={<EditOutlined />} onClick={() => setIsEditing(true)}>Modify Profile</Button>
                                <Button style={{ flex: 1 }} onClick={() => { setIsProfileOpen(false); setIsEditing(false); }}>Close</Button>
                            </>
                        )}
                    </div>
                ]}
                width={700}

            >
                <div style={{ padding: '10px' }}>
                    <div style={{
                        textAlign: 'center',
                        marginBottom: '32px',
                        padding: '30px',
                        background: `linear-gradient(135deg, ${themeColor}15 0%, ${themeColor}25 100%)`,
                        borderRadius: '24px',
                        position: 'relative',
                        border: `1px solid ${themeColor}33`
                    }}>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                            <Avatar
                                size={110}
                                style={{
                                    border: `4px solid #fff`,
                                    boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                                }}
                                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'Admin'}`}
                            />
                            {isEditing && (
                                <div style={{
                                    position: 'absolute',
                                    bottom: 4,
                                    right: 4,
                                    background: '#fff',
                                    borderRadius: '50%',
                                    width: '36px',
                                    height: '36px',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                                    cursor: 'pointer'
                                }}>
                                    <EditOutlined style={{ fontSize: '16px', color: themeColor }} />
                                </div>
                            )}
                        </div>
                        <Title level={2} style={{ margin: '20px 0 4px', color: '#0f172a', fontWeight: 800 }}>{user?.username?.toUpperCase() || 'ADMIN USER'}</Title>
                        <Space>
                            <Tag color={themeColor} style={{ borderRadius: '12px', padding: '2px 16px', fontSize: '12px', fontWeight: 700 }}>SYSTEM ADMINISTRATOR</Tag>
                            <Tag style={{ borderRadius: '12px', padding: '2px 16px', fontSize: '12px', fontWeight: 700 }}>FULL-TIME</Tag>
                        </Space>
                    </div>


                    {!isEditing ? (
                        <div style={{ padding: '0 20px' }}>
                            <Row gutter={[32, 32]}>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '4px' }}>Employee ID</Text>
                                    <Text strong style={{ fontSize: '16px', color: '#1e293b' }}>EMS-2024-001</Text>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '4px' }}>Official Email</Text>
                                    <Text strong style={{ fontSize: '16px', color: '#1e293b' }}>{user?.email || 'admin@ems.com'}</Text>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '4px' }}>Contact Phone</Text>
                                    <Text strong style={{ fontSize: '16px', color: '#1e293b' }}>+1 (555) 0123-456</Text>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '4px' }}>Date of Birth</Text>
                                    <Text strong style={{ fontSize: '16px', color: '#1e293b' }}>June 15, 1990</Text>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '4px' }}>Joined Date</Text>
                                    <Text strong style={{ fontSize: '16px', color: '#1e293b' }}>Jan 12, 2024</Text>
                                </Col>
                                <Col span={12}>
                                    <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '4px' }}>Work Location</Text>
                                    <Text strong style={{ fontSize: '16px', color: '#1e293b' }}>Headquarters, Block A</Text>
                                </Col>
                            </Row>

                            <div style={{ marginTop: '32px', padding: '24px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                                <Text type="secondary" style={{ fontSize: '11px', display: 'block', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px' }}>Core Expertise & Bio</Text>
                                <Text style={{ color: '#475569', lineHeight: '1.8' }}>
                                    Senior workforce administrator specialized in enterprise resource planning and human capital management.
                                    Overseeing platform security, user accessibility, and organizational hierarchy within the PLATINUM EMS ecosystem.
                                </Text>
                            </div>
                        </div>
                    ) : (

                        <Form form={profileForm} layout="vertical" initialValues={{
                            username: user?.username || 'Admin User',
                            email: user?.email || 'admin@ems.com',
                            phone: '+1 (555) 0123-456',
                            dob: '1990-06-15',
                            address: '123 Platinum Street, Tech City, 90210',
                            bio: 'Senior workforce administrator specialized in enterprise resource planning and human capital management.'
                        }}>
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item name="username" label="Full Name">
                                        <Input prefix={<UserOutlined style={{ color: '#ccc' }} />} />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="email" label="Email Address">
                                        <Input prefix={<AuditOutlined style={{ color: '#ccc' }} />} />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item name="phone" label="Phone Number">
                                        <Input />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item name="dob" label="Date of Birth">
                                        <Input type="date" />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Form.Item name="address" label="Permanent Address">
                                <Input />
                            </Form.Item>
                            <Form.Item name="bio" label="Professional Biography">
                                <Input.TextArea rows={4} />
                            </Form.Item>
                        </Form>


                    )}
                </div>
            </Modal>



            {/* Password Update Modal */}
            <Modal
                title={<span><LockOutlined /> Identity Security Management</span>}
                open={isPassModalOpen}
                onCancel={() => setIsPassModalOpen(false)}
                footer={[
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Button style={{ flex: 1 }} onClick={() => setIsPassModalOpen(false)}>Back</Button>
                        <Button type="primary" style={{ flex: 2 }} onClick={() => setIsPassModalOpen(false)}>Confirm New Password</Button>
                    </div>
                ]}
                borderRadius={16}
            >
                <div style={{ marginBottom: '20px' }}>
                    <Text type="secondary">Ensure your account remains secure by updating your credentials periodically.</Text>
                </div>
                <Form form={passwordForm} layout="vertical">
                    <Form.Item name="currentPassword" label="Current Password" rules={[{ required: true }]}>
                        <Input.Password prefix={<LockOutlined style={{ color: themeColor }} />} />
                    </Form.Item>
                    <Form.Item name="newPassword" label="Secure New Password" rules={[{ required: true, min: 8 }]}>
                        <Input.Password prefix={<KeyOutlined style={{ color: themeColor }} />} />
                    </Form.Item>
                    <Form.Item name="confirmPassword" label="Confirm Identity"
                        dependencies={['newPassword']}
                        rules={[
                            { required: true },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('newPassword') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('Input validation failed: Passwords do not match.'));
                                },
                            }),
                        ]}
                    >
                        <Input.Password prefix={<KeyOutlined style={{ color: themeColor }} />} />
                    </Form.Item>
                </Form>
            </Modal>

        </Layout >
    );
};




export default AppLayout;

