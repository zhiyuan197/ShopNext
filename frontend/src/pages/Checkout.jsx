import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Form, Input, Radio, Button, Table, message, Row, Col, Tag, Steps, Skeleton } from 'antd';
import { EnvironmentOutlined, UserOutlined, PhoneOutlined, CreditCardOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { getCart } from '../api/cart';
import { createOrder } from '../api/order';
import useCartStore from '../store/cart';

export default function Checkout() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { setCount } = useCartStore();

  useEffect(() => {
    getCart().then((res) => {
      if (res.code === 200) {
        if (!res.data.items.length) { message.warning('购物车为空'); navigate('/cart'); return; }
        setItems(res.data.items);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const orderItems = items.map((i) => ({ productId: i.product_id, quantity: i.quantity, price: i.price }));
      const res = await createOrder({ ...values, items: orderItems });
      if (res.code === 200) { message.success('下单成功！'); setCount(0); navigate(`/orders/${res.data.orderId}`); }
    } catch (err) { message.error(err.message || '下单失败'); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 16px' }}>
      <Skeleton active paragraph={{ rows: 1 }} style={{ marginBottom: 20 }} />
      <Skeleton active paragraph={{ rows: 6 }} />
    </div>
  );

  const cols = [
    { title: '商品', dataIndex: 'product_name', width: '50%' },
    { title: '单价', dataIndex: 'price', render: (v) => `¥${v}` },
    { title: '数量', dataIndex: 'quantity' },
    { title: '小计', render: (_, r) => <span style={{ fontWeight: 600 }}>¥{(r.price * r.quantity).toFixed(2)}</span> },
  ];

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 16px 48px' }}>
      <Button icon={<ArrowLeftOutlined />} type="text" onClick={() => navigate('/cart')} style={{ marginBottom: 16, fontWeight: 500 }}>返回购物车</Button>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>确认订单</h2>

      <Steps current={0} style={{ marginBottom: 24 }} size="small"
        items={[{ title: '确认订单' }, { title: '支付' }, { title: '完成' }]} />

      <Card title={<span style={{ fontWeight: 600 }}>商品清单</span>}
        style={{ borderRadius: 16, marginBottom: 20, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 24 }}>
        <Table columns={cols} dataSource={items} rowKey="cart_item_id" pagination={false} />
        <div style={{ textAlign: 'right', marginTop: 12, color: '#999', fontSize: 13 }}>
          共 {items.reduce((s, i) => s + i.quantity, 0)} 件
        </div>
      </Card>

      <Card style={{ borderRadius: 16, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 24 }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ paymentMethod: 'alipay' }}>
          <Row gutter={20}>
            <Col span={12}>
              <Form.Item name="receiverName" label={<><UserOutlined /> 收货人</>} rules={[{ required: true }]}>
                <Input size="large" placeholder="姓名" autoComplete="name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="receiverPhone" label={<><PhoneOutlined /> 电话</>} rules={[{ required: true }]}>
                <Input size="large" placeholder="手机号" autoComplete="tel" inputMode="tel" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="shippingAddress" label={<><EnvironmentOutlined /> 收货地址</>} rules={[{ required: true }]}>
            <Input.TextArea rows={2} size="large" placeholder="省/市/区 + 详细地址" autoComplete="street-address" />
          </Form.Item>
          <Form.Item name="paymentMethod" label={<><CreditCardOutlined /> 支付方式</>}>
            <Radio.Group buttonStyle="solid" size="large">
              <Radio.Button value="alipay">支付宝</Radio.Button>
              <Radio.Button value="wechat">微信支付</Radio.Button>
              <Radio.Button value="card">银行卡</Radio.Button>
            </Radio.Group>
          </Form.Item>

          <div style={{ background: '#fafafa', borderRadius: 12, padding: 20, marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: '#666' }}>
              <span>商品金额</span><span>¥{total.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: '#666' }}>
              <span>运费</span><Tag color="green">免运费</Tag>
            </div>
            <div style={{ borderTop: '1px solid #e8e8e8', paddingTop: 12, marginTop: 8, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 16, fontWeight: 600 }}>应付</span>
              <span style={{ fontSize: 24, fontWeight: 700 }}>¥{total.toFixed(2)}</span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <Button type="primary" size="large" htmlType="submit" loading={submitting}
              style={{ height: 48, borderRadius: 24, padding: '0 40px', fontSize: 15, fontWeight: 600, background: '#111', border: 'none' }}>
              提交订单
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
