import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { login } from '../api/auth';
import useAuth from '../store/auth';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await login(values);
      if (res.code === 200) {
        setAuth(res.data.user, res.data.token);
        message.success('登录成功');
        navigate('/');
      }
    } catch (err) { message.error(err.message || '登录失败'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#f5f5f5', padding: 24
    }}>
      <Card style={{ width: 400, borderRadius: 20, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 24px rgba(0,0,0,0.08)' }} bodyStyle={{ padding: '40px 36px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: -1 }}>欢迎回来</h1>
          <p style={{ color: '#999', marginTop: 8, fontSize: 14 }}>登录你的 ShopNext 账号</p>
        </div>
        <Form onFinish={onFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined style={{ color: '#bbb' }} />} placeholder="用户名" autoComplete="username" style={{ borderRadius: 10, height: 48 }} />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined style={{ color: '#bbb' }} />} placeholder="密码" autoComplete="current-password" style={{ borderRadius: 10, height: 48 }} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 8 }}>
            <Button type="primary" htmlType="submit" loading={loading} block
              style={{ height: 48, borderRadius: 24, fontSize: 15, fontWeight: 600, background: '#111', border: 'none' }}>
              登 录
            </Button>
          </Form.Item>
          <div style={{ textAlign: 'center', color: '#999', fontSize: 13 }}>
            还没有账号？<Link to="/register" style={{ fontWeight: 600, color: '#111' }}>立即注册</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}
