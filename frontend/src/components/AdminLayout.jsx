import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, Avatar } from 'antd';
import { DashboardOutlined, ShoppingOutlined, OrderedListOutlined, AppstoreOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import useAuth from '../store/auth';

const { Sider, Content, Header } = Layout;

export default function AdminLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const selectedKey = () => {
    if (location.pathname === '/admin') return 'dashboard';
    if (location.pathname.startsWith('/admin/products')) return 'products';
    if (location.pathname.startsWith('/admin/orders')) return 'orders';
    if (location.pathname.startsWith('/admin/categories')) return 'categories';
    return 'dashboard';
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed} style={{ background: '#111' }}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: collapsed ? 14 : 18, fontWeight: 700, letterSpacing: -1 }}>
          {collapsed ? 'S' : 'ShopNext'}
        </div>
        <Menu theme="dark" mode="inline" selectedKeys={[selectedKey()]}
          style={{ background: '#111' }}
          onClick={({ key }) => {
            const paths = { dashboard: '/admin', products: '/admin/products', orders: '/admin/orders', categories: '/admin/categories' };
            navigate(paths[key]);
          }}
          items={[
            { key: 'dashboard', icon: <DashboardOutlined />, label: '控制台' },
            { key: 'products', icon: <ShoppingOutlined />, label: '商品管理' },
            { key: 'orders', icon: <OrderedListOutlined />, label: '订单管理' },
            { key: 'categories', icon: <AppstoreOutlined />, label: '分类管理' },
          ]}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
          <Button icon={<ArrowLeftOutlined />} type="text" onClick={() => navigate('/')}>返回前台</Button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Avatar style={{ background: '#111' }}>{user?.username?.[0]}</Avatar>
            <span style={{ fontWeight: 500, fontSize: 14 }}>{user?.username}</span>
            <span style={{ color: '#bbb', fontSize: 12 }}>管理员</span>
          </div>
        </Header>
        <Content style={{ margin: 24, padding: 24, background: '#fff', borderRadius: 12, minHeight: 'calc(100vh - 112px)' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
