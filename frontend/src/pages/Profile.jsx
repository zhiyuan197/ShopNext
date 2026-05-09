import { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Table, Popconfirm, message, Modal, Tabs, Tag, Avatar } from 'antd';
import { UserOutlined, EnvironmentOutlined, EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { getProfile, updateProfile } from '../api/auth';
import { getAddresses, createAddress, updateAddress, deleteAddress } from '../api/address';
import useAuth from '../store/auth';

export default function Profile() {
  const { user, setAuth } = useAuth();
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [addrLoading, setAddrLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddr, setEditingAddr] = useState(null);
  const [addrForm] = Form.useForm();
  const [profileForm] = Form.useForm();

  useEffect(() => {
    profileForm.setFieldsValue({ phone: user?.phone, avatarUrl: user?.avatarUrl });
    fetchAddresses();
  }, []);

  const fetchAddresses = () => {
    getAddresses().then((res) => { if (res.code === 200) setAddresses(res.data); }).catch(() => {});
  };

  const handleProfileUpdate = async (values) => {
    setLoading(true);
    try {
      await updateProfile(values);
      message.success('已更新');
      setAuth({ ...user, phone: values.phone, avatarUrl: values.avatarUrl }, localStorage.getItem('token'));
    } catch (err) { message.error(err.message || '更新失败'); }
    finally { setLoading(false); }
  };

  const handleAddrSubmit = async (values) => {
    setAddrLoading(true);
    try {
      if (editingAddr) { await updateAddress(editingAddr.address_id, values); message.success('已更新'); }
      else { await createAddress(values); message.success('已添加'); }
      setModalOpen(false); addrForm.resetFields(); setEditingAddr(null); fetchAddresses();
    } catch (err) { message.error(err.message || '操作失败'); }
    finally { setAddrLoading(false); }
  };

  const handleDeleteAddr = async (id) => {
    try { await deleteAddress(id); message.success('已删除'); fetchAddresses(); }
    catch (err) { message.error(err.message || '删除失败'); }
  };

  const addrColumns = [
    { title: '收货人', dataIndex: 'receiver_name', width: 90 },
    { title: '电话', dataIndex: 'phone', width: 130 },
    { title: '地址', render: (_, r) => <span>{r.province} {r.city} {r.district} {r.detail}</span> },
    { title: '', dataIndex: 'is_default', width: 70, render: (v) => v ? <Tag color="blue">默认</Tag> : '' },
    {
      title: '操作', key: 'action', width: 120,
      render: (_, r) => (
        <>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditingAddr(r); addrForm.setFieldsValue(r); setModalOpen(true); }} />
          <Popconfirm title="确定删除？" onConfirm={() => handleDeleteAddr(r.address_id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 16px 48px' }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>个人中心</h2>
      <Tabs defaultActiveKey="info" size="large" items={[
        {
          key: 'info', label: <span><UserOutlined /> 个人信息</span>,
          children: (
            <Card style={{ borderRadius: 16, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32 }}>
                <Avatar size={72} style={{ background: '#111', fontSize: 28 }}>{user?.username?.[0]?.toUpperCase()}</Avatar>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{user?.username}</h3>
                  <p style={{ color: '#999', margin: '4px 0' }}>{user?.email}</p>
                  <Tag color={user?.role === 'admin' ? '#111' : 'blue'}>{user?.role === 'admin' ? '管理员' : '普通用户'}</Tag>
                </div>
              </div>
              <Form form={profileForm} layout="vertical" onFinish={handleProfileUpdate} style={{ maxWidth: 400 }}>
                <Form.Item name="phone" label="手机号"><Input size="large" autoComplete="tel" inputMode="tel" /></Form.Item>
                <Form.Item name="avatarUrl" label="头像URL"><Input size="large" /></Form.Item>
                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={loading} style={{ borderRadius: 8, height: 40, background: '#111', border: 'none' }}>保存修改</Button>
                </Form.Item>
              </Form>
            </Card>
          )
        },
        {
          key: 'address', label: <span><EnvironmentOutlined /> 收货地址</span>,
          children: (
            <Card style={{ borderRadius: 16, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 24 }}>
              <Button type="primary" icon={<PlusOutlined />} style={{ marginBottom: 20, borderRadius: 8, background: '#111', border: 'none' }}
                onClick={() => { setEditingAddr(null); addrForm.resetFields(); setModalOpen(true); }}>
                添加新地址
              </Button>
              <Table columns={addrColumns} dataSource={addresses} rowKey="address_id" pagination={false} />
              <Modal title={editingAddr ? '编辑地址' : '新增地址'} open={modalOpen} onCancel={() => { setModalOpen(false); setEditingAddr(null); }} footer={null} destroyOnHidden>
                <Form form={addrForm} layout="vertical" onFinish={handleAddrSubmit}>
                  <Form.Item name="receiverName" label="收货人" rules={[{ required: true }]}><Input size="large" autoComplete="name" /></Form.Item>
                  <Form.Item name="phone" label="电话" rules={[{ required: true }]}><Input size="large" autoComplete="tel" inputMode="tel" /></Form.Item>
                  <Form.Item name="province" label="省份" rules={[{ required: true }]}><Input size="large" /></Form.Item>
                  <Form.Item name="city" label="城市" rules={[{ required: true }]}><Input size="large" /></Form.Item>
                  <Form.Item name="district" label="区/县" rules={[{ required: true }]}><Input size="large" /></Form.Item>
                  <Form.Item name="detail" label="详细地址" rules={[{ required: true }]}><Input.TextArea rows={2} /></Form.Item>
                  <Form.Item name="isDefault" label="设为默认"><input type="checkbox" /></Form.Item>
                  <Form.Item><Button type="primary" htmlType="submit" loading={addrLoading} block style={{ borderRadius: 8, height: 44, background: '#111', border: 'none' }}>保存</Button></Form.Item>
                </Form>
              </Modal>
            </Card>
          )
        },
      ]} />
    </div>
  );
}
