import { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Layout, Input, Badge, Button, Space, Dropdown, message, FloatButton, Collapse } from 'antd';
import {
  ShoppingCartOutlined, UserOutlined, LogoutOutlined,
  HomeOutlined, PhoneOutlined, LaptopOutlined, SkinOutlined,
  BookOutlined, CoffeeOutlined, ThunderboltOutlined, UpOutlined,
  WechatOutlined, MailOutlined,
  SafetyCertificateOutlined, CarOutlined, ReloadOutlined
} from '@ant-design/icons';
import useAuth from '../store/auth';
import useCartStore from '../store/cart';
import { getCart } from '../api/cart';

const { Header, Content, Footer } = Layout;

const footerLinkStyle = { color: '#a7a29a', fontSize: 13 };
const footerBodyStyle = { color: '#7e7970', fontSize: 12, lineHeight: 1.8, margin: 0 };

export default function MainLayout() {
  const { user, logout } = useAuth();
  const { count, setCount } = useCartStore();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (user) {
      getCart().then((res) => {
        if (res.code === 200) setCount(res.data.items.reduce((s, i) => s + i.quantity, 0));
      }).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearch = () => {
    if (keyword.trim()) navigate(`/?keyword=${encodeURIComponent(keyword.trim())}`);
  };

  const handleLogout = () => {
    logout();
    message.success('已退出登录');
    navigate('/');
  };

  const userMenu = [
    { key: 'profile', label: '个人中心', icon: <UserOutlined />, onClick: () => navigate('/profile') },
    { key: 'orders', label: '我的订单', icon: <ShoppingCartOutlined />, onClick: () => navigate('/orders') },
    ...(user?.role === 'admin' ? [{ key: 'admin', label: '后台管理', icon: <ThunderboltOutlined />, onClick: () => navigate('/admin') }] : []),
    { type: 'divider' },
    { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, onClick: handleLogout, danger: true },
  ];

  return (
    <Layout className="shop-shell">
      <Header style={{
        display: 'flex', alignItems: 'center',
        padding: '0 48px', height: 68,
        borderBottom: scrolled ? '1px solid rgba(23,33,31,0.16)' : '1px solid transparent',
        boxShadow: scrolled ? '0 10px 28px rgba(23,33,31,0.08)' : 'none',
        position: 'sticky', top: 0, zIndex: 100,
        transition: 'box-shadow 0.3s, border-color 0.3s'
      }} className="shop-header">
        <Link to="/" className="shop-brand" style={{ marginRight: 40, textDecoration: 'none' }}>
          ShopNext
        </Link>

        <Input.Search
          className="shop-search"
          placeholder="搜索商品..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onSearch={handleSearch}
          size="large"
          style={{ maxWidth: 440, flex: 1 }}
          enterButton
        />

        <div className="shop-actions" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 20 }}>
          <Badge count={count} size="small" offset={[-2, 2]}>
            <Button size="large" icon={<ShoppingCartOutlined style={{ fontSize: 18 }} />} shape="circle" type="text"
              style={{ touchAction: 'manipulation' }}
              onClick={() => {
                if (!user) { message.warning('请先登录'); navigate('/login'); return; }
                navigate('/cart');
              }} />
          </Badge>

          {user ? (
            <Dropdown menu={{ items: userMenu }} placement="bottomRight">
              <Space style={{ cursor: 'pointer', padding: '4px 14px', borderRadius: 24, background: 'rgba(255,255,255,0.74)', border: '1px solid var(--line)' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: 13 }}>
                  {user.username[0].toUpperCase()}
                </div>
                <span style={{ fontWeight: 500, fontSize: 14 }}>{user.username}</span>
              </Space>
            </Dropdown>
          ) : (
            <Space>
              <Button type="text" onClick={() => navigate('/login')} style={{ fontWeight: 500 }}>登录</Button>
              <Button type="primary" onClick={() => navigate('/register')} style={{ borderRadius: 20, fontWeight: 500, background: '#111', border: 'none' }}>注册</Button>
            </Space>
          )}
        </div>
      </Header>

      <div className="shop-category-bar" style={{ padding: '0 48px', overflow: 'auto', whiteSpace: 'nowrap' }}>
        <Space size={0}>
          {[
            { label: '首页', icon: <HomeOutlined />, path: '/' },
            { label: '手机通讯', icon: <PhoneOutlined />, path: '/?categoryId=2' },
            { label: '电脑办公', icon: <LaptopOutlined />, path: '/?categoryId=3' },
            { label: '服装鞋帽', icon: <SkinOutlined />, path: '/?categoryId=4' },
            { label: '图书音像', icon: <BookOutlined />, path: '/?categoryId=7' },
            { label: '食品生鲜', icon: <CoffeeOutlined />, path: '/?categoryId=8' },
            { label: '家用电器', icon: <ThunderboltOutlined />, path: '/?categoryId=9' },
          ].map((item) => (
            <Button key={item.label} type="text" icon={item.icon}
              onClick={() => navigate(item.path)}
              style={{ padding: '8px 16px', height: 42, borderRadius: 0, fontWeight: 600, fontSize: 13, touchAction: 'manipulation' }}>
              {item.label}
            </Button>
          ))}
        </Space>
      </div>

      <div className="shop-promise-strip">
        <span>48小时快速发货</span>
        <span>全站正品保障</span>
        <span>7天无理由退换</span>
      </div>

      <Content className="shop-content">
        <Outlet />
      </Content>

      <Footer className="shop-footer" style={{ color: '#999', padding: '56px 48px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.25fr repeat(3, minmax(180px, 1fr))', gap: 48, marginBottom: 48 }}>
            <div>
              <h3 style={{ color: '#fff', fontSize: 20, fontWeight: 700, marginBottom: 12, letterSpacing: -1 }}>ShopNext</h3>
              <p style={{ lineHeight: 1.8, fontSize: 13, maxWidth: 240 }}>
                极简商品陈列、真实库存与稳定下单流程，让日常采购更明确。
              </p>
              <Space size={16} style={{ marginTop: 12 }}>
                <WechatOutlined style={{ fontSize: 20, color: '#666', cursor: 'pointer' }} />
                <MailOutlined style={{ fontSize: 20, color: '#666', cursor: 'pointer' }} />
              </Space>
            </div>

            <div>
              <h4 style={{ color: '#fff', fontSize: 15, fontWeight: 600, marginBottom: 16 }}>购物指南</h4>
              <Collapse ghost expandIconPosition="end" style={{ background: 'transparent' }}
                items={[
                  { key: '1', label: <span style={footerLinkStyle}>购物流程</span>, children: <p style={footerBodyStyle}>选择商品、加入购物车、确认订单、填写收货信息并提交。</p> },
                  { key: '2', label: <span style={footerLinkStyle}>会员服务</span>, children: <p style={footerBodyStyle}>注册后可查看订单、管理地址，并持续获得更完整的售后服务。</p> },
                  { key: '3', label: <span style={footerLinkStyle}>常见问题</span>, children: <p style={footerBodyStyle}>订单、配送和退换问题可通过客服热线或邮箱联系处理。</p> },
                ]}
              />
            </div>

            <div>
              <h4 style={{ color: '#fff', fontSize: 15, fontWeight: 600, marginBottom: 16 }}>服务保障</h4>
              <Collapse ghost expandIconPosition="end" style={{ background: 'transparent' }}
                items={[
                  { key: '1', label: <span style={footerLinkStyle}><SafetyCertificateOutlined /> 正品保障</span>, children: <p style={footerBodyStyle}>商品信息、库存和价格统一展示，减少购买前的不确定性。</p> },
                  { key: '2', label: <span style={footerLinkStyle}><ReloadOutlined /> 7天退换</span>, children: <p style={footerBodyStyle}>符合条件的订单支持退换申请，处理流程保持清晰可追踪。</p> },
                  { key: '3', label: <span style={footerLinkStyle}><CarOutlined /> 快速配送</span>, children: <p style={footerBodyStyle}>下单后进入标准配送流程，可在订单中查看状态。</p> },
                ]}
              />
            </div>

            <div>
              <h4 style={{ color: '#fff', fontSize: 15, fontWeight: 600, marginBottom: 16 }}>联系我们</h4>
              <Collapse ghost expandIconPosition="end" style={{ background: 'transparent' }}
                items={[
                  { key: '1', label: <span style={footerLinkStyle}>联系方式</span>, children: <div style={footerBodyStyle}><p>客服热线：400-888-8888</p><p>邮箱：support@shopnext.com</p><p>工作时间：9:00 - 21:00</p></div> },
                  { key: '2', label: <span style={footerLinkStyle}>公司地址</span>, children: <p style={footerBodyStyle}>江苏省徐州市中国矿业大学<br />ShopNext电子商务有限公司</p> },
                ]}
              />
            </div>
          </div>

          <div style={{ borderTop: '1px solid #222', paddingTop: 24, textAlign: 'center', fontSize: 12, color: '#666' }}>
            ShopNext 电商数据库管理系统 &copy; 2024 — 课程设计作品 | Node.js + React + MySQL
          </div>
        </div>
      </Footer>

      <FloatButton.BackTop
        icon={<UpOutlined />}
        style={{ background: '#17211f', color: '#fff' }}
      />
    </Layout>
  );
}
