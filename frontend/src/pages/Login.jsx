import React, { useState } from 'react';
import { Form, Input, Button, Typography, Space, message, Tabs } from 'antd';
import { UserOutlined, LockOutlined, ArrowRightOutlined, ShoppingCartOutlined, ShopOutlined, PieChartOutlined, ClockCircleOutlined, SafetyCertificateOutlined, AppstoreOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/authSlice';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { KeyOutlined, AuditOutlined } from '@ant-design/icons';
import Modal from 'antd/es/modal/Modal';

const { Title, Text } = Typography;

const Login = () => {
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState('Admin');
    const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
    const { primaryColor: themeColor } = useSelector((state) => state.theme);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [forgotForm] = Form.useForm();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            // Include role in login request
            const response = await api.post('/auth/login', { ...values, role });
            dispatch(setCredentials(response.data));
            message.success(`Logged in as ${role}`);

            if (role === 'Admin' || role === 'Employee') {
                navigate('/dashboard');
            }
        } catch (error) {
            message.error(error.response?.data?.message || 'Authentication failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container" style={{ background: '#f8fafc' }}>
            {/* Left Side: Login Form Area */}
            <div className="login-form-side" style={{
                flex: '0 0 500px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '40px',
                zIndex: 10,
                backgroundColor: '#fff',
                borderRight: '1px solid #e2e8f0',
            }}>
                <div style={{ width: '100%', maxWidth: '360px', animation: 'fadeIn 0.8s ease-out' }}>

                    {/* Brand */}
                    <Space style={{ marginBottom: '40px' }} align="center">
                        <div style={{
                            width: '44px',
                            height: '44px',
                            background: themeColor,
                            borderRadius: '12px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            boxShadow: `0 4px 12px ${themeColor}33`,
                        }}>
                            <UserOutlined style={{ fontSize: '22px', color: '#fff' }} />
                        </div>
                        <Title level={3} style={{ margin: 0, color: '#0f172a', fontFamily: "'Outfit', sans-serif" }}>
                            PLATINUM<span style={{ color: themeColor }}>EMS</span>
                        </Title>
                    </Space>

                    <Tabs
                        defaultActiveKey="Admin"
                        centered
                        onChange={setRole}
                        items={[
                            { label: 'ADMIN ACCESS', key: 'Admin', icon: <LockOutlined /> },
                            { label: 'EMPLOYEE LOGIN', key: 'Employee', icon: <UserOutlined /> },
                        ]}
                        style={{ marginBottom: '32px' }}
                    />

                    <div style={{ marginBottom: '32px' }}>
                        <Title level={2} style={{ color: '#0f172a', margin: '0 0 8px 0', fontWeight: 800 }}>
                            {role === 'Admin' ? 'Admin Portal' : 'Staff Account'}
                        </Title>
                        <Text style={{ color: '#64748b', fontSize: '15px' }}>
                            {role === 'Admin' ? 'Secure portal for workforce management.' : 'Access your profile and attendance.'}
                        </Text>
                    </div>

                    <Form
                        name="login"
                        layout="vertical"
                        onFinish={onFinish}
                        requiredMark={false}
                        size="large"
                    >
                        <Form.Item
                            name="email"
                            label={<Text style={{ color: '#64748b', fontWeight: 600, fontSize: '12px', letterSpacing: '1px' }}>EMAIL ADDRESS</Text>}
                            rules={[{ required: true, message: 'Required' }]}
                        >
                            <Input
                                prefix={<UserOutlined style={{ color: '#0284c7' }} />}
                                placeholder="name@domain.com"
                                style={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            label={<Text style={{ color: '#64748b', fontWeight: 600, fontSize: '12px', letterSpacing: '1px' }}>PASSWORD</Text>}
                            rules={[{ required: true, message: 'Required' }]}
                        >
                            <Input.Password
                                prefix={<LockOutlined style={{ color: '#0284c7' }} />}
                                placeholder="••••••••"
                                style={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                            />
                        </Form.Item>

                        <Form.Item>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
                                <Button type="link" onClick={() => setIsForgotModalOpen(true)} style={{ padding: 0, color: themeColor, fontWeight: 600 }}>
                                    Forgot Password?
                                </Button>
                            </div>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                block
                                className="btn-animated"
                                style={{
                                    height: '52px',
                                    color: '#fff',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    fontWeight: 700,
                                    boxShadow: `0 10px 20px ${themeColor}33`,
                                }}
                            >
                                {role === 'Admin' ? 'GO TO DASHBOARD' : 'SIGN IN'} <ArrowRightOutlined />
                            </Button>
                        </Form.Item>
                    </Form>
                </div>
            </div>

            {/* Right Side: Visual Section */}
            <div className="login-hero" style={{
                flex: 1,
                backgroundColor: '#ffffff',
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                overflow: 'hidden'
            }}>
                {/* Floating Abstract Icons */}
                <PieChartOutlined className="floating-icon" style={{ fontSize: '60px', top: '15%', left: '15%' }} />
                <ClockCircleOutlined className="floating-icon-2" style={{ fontSize: '90px', bottom: '15%', right: '15%' }} />
                <SafetyCertificateOutlined className="floating-icon" style={{ fontSize: '70px', top: '25%', right: '25%' }} />
                <AppstoreOutlined className="floating-icon-2" style={{ fontSize: '50px', bottom: '25%', left: '20%' }} />

                {/* Modern Abstract Design */}
                <div style={{
                    position: 'absolute',
                    width: '600px',
                    height: '600px',
                    background: 'radial-gradient(circle, rgba(2, 132, 199, 0.05) 0%, transparent 70%)',
                    filter: 'blur(80px)',
                    zIndex: 1
                }}></div>

                <div style={{ zIndex: 2, textAlign: 'center' }}>
                    <div style={{
                        display: 'inline-flex',
                        padding: '12px 24px',
                        background: 'rgba(2, 132, 199, 0.05)',
                        border: '1px solid rgba(2, 132, 199, 0.1)',
                        borderRadius: '100px',
                        marginBottom: '32px',
                        animation: 'fadeIn 0.6s'
                    }} className="badge-pulse">
                        <Text style={{ color: '#0284c7', fontWeight: 700, letterSpacing: '2px', fontSize: '12px' }}>
                            <UserOutlined /> 2026 PREMIUM WORKFORCE ENGINE
                        </Text>
                    </div>
                    <Title level={1} className="title-animated-gradient" style={{
                        color: '#0f172a',
                        fontSize: '84px',
                        fontWeight: 900,
                        lineHeight: 0.9,
                        margin: 0,
                        letterSpacing: '-4px'
                    }}>
                        PEOPLE <br />
                        <span style={{ color: '#0284c7' }}>IS ASSET.</span>
                    </Title>
                    <Text style={{
                        color: '#64748b',
                        fontSize: '20px',
                        display: 'block',
                        marginTop: '24px',
                        fontWeight: 500
                    }}>
                        Efficiency without limits. Management without complexity.
                    </Text>
                </div>
            </div>

            {/* Forgot Password Modal on Login Page */}
            <Modal
                title={<span><KeyOutlined /> Forgot Password Recovery</span>}
                open={isForgotModalOpen}
                onCancel={() => setIsForgotModalOpen(false)}
                footer={[
                    <div key="footer" style={{ display: 'flex', gap: '12px' }}>
                        <Button style={{ flex: 1 }} onClick={() => setIsForgotModalOpen(false)}>Cancel</Button>
                        <Button type="primary" style={{ flex: 2 }} onClick={() => setIsForgotModalOpen(false)}>Reset Password</Button>
                    </div>
                ]}
                borderRadius={16}
            >
                <div style={{ marginBottom: '20px', marginTop: '10px' }}>
                    <Text type="secondary">Recover your account by providing your email and choosing a new password.</Text>
                </div>
                <Form form={forgotForm} layout="vertical">
                    <Form.Item name="email" label="Registered Email Address" rules={[{ required: true, type: 'email' }]}>
                        <Input prefix={<AuditOutlined style={{ color: themeColor }} />} placeholder="e.g. admin@ems.com" />
                    </Form.Item>
                    <Form.Item name="oldPassword" label="Old Password (If remembered)" rules={[{ required: true }]}>
                        <Input.Password prefix={<LockOutlined style={{ color: themeColor }} />} />
                    </Form.Item>
                    <Form.Item name="newPassword" label="Create New Secure Password" rules={[{ required: true, min: 8 }]}>
                        <Input.Password prefix={<KeyOutlined style={{ color: themeColor }} />} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );

};

export default Login;
