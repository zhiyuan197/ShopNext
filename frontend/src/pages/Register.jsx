import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { register } from '../api/auth';

export default function Register() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    if (values.password !== values.confirmPassword) return message.error('两次输入的密码不一致');
    setLoading(true);
    try {
      const res = await register(values);
      if (res.code === 200) { message.success('注册成功，请登录'); navigate('/login'); }
    } catch (err) { message.error(err.message || '注册失败'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', padding: 24 }}>
      <Card style={{ width: 420, borderRadius: 20, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 24px rgba(0,0,0,0.08)' }} bodyStyle={{ padding: '40px 36px' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: -1 }}>创建账号</h1>
          <p style={{ color: '#999', marginTop: 8, fontSize: 14 }}>加入 ShopNext，品质购物</p>
        </div>
        <Form onFinish={onFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }, { min: 3, message: '至少3位' }]}>
            <Input prefix={<UserOutlined style={{ color: '#bbb' }} />} placeholder="用户名" autoComplete="username" style={{ borderRadius: 10, height: 48 }} />
          </Form.Item>
          <Form.Item name="email" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}>
            <Input prefix={<MailOutlined style={{ color: '#bbb' }} />} placeholder="邮箱" autoComplete="email" style={{ borderRadius: 10, height: 48 }} />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '至少6位' }]}>
            <Input.Password prefix={<LockOutlined style={{ color: '#bbb' }} />} placeholder="密码" autoComplete="new-password" style={{ borderRadius: 10, height: 48 }} />
          </Form.Item>
          <Form.Item name="confirmPassword" rules={[{ required: true, message: '请确认密码' }]}>
            <Input.Password prefix={<LockOutlined style={{ color: '#bbb' }} />} placeholder="确认密码" autoComplete="new-password" style={{ borderRadius: 10, height: 48 }} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 8 }}>
            <Button type="primary" htmlType="submit" loading={loading} block
              style={{ height: 48, borderRadius: 24, fontSize: 15, fontWeight: 600, background: '#111', border: 'none' }}>
              注 册
            </Button>
          </Form.Item>
          <div style={{ textAlign: 'center', color: '#999', fontSize: 13 }}>
            已有账号？<Link to="/login" style={{ fontWeight: 600, color: '#111' }}>去登录</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}
