import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Table, Tag, Spin, Button, Steps, Row, Col, Skeleton } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { getOrderDetail } from '../api/order';
import productImageUrl, { productImageFallback } from '../utils/productImage';

const statusMap = {
  pending: { color: 'default', text: '待支付' },
  paid: { color: 'blue', text: '已支付' },
  shipped: { color: 'processing', text: '已发货' },
  delivered: { color: 'green', text: '已送达' },
  cancelled: { color: 'red', text: '已取消' },
};
const paymentMap = { alipay: '支付宝', wechat: '微信支付', card: '银行卡' };
const statusStep = { pending: 0, paid: 1, shipped: 2, delivered: 3 };

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getOrderDetail(id).then((res) => {
      if (res.code === 200) setOrder(res.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 16px' }}>
      <Skeleton active paragraph={{ rows: 1 }} style={{ marginBottom: 20 }} />
      <Skeleton active paragraph={{ rows: 8 }} />
    </div>
  );

  if (!order) return (
    <div style={{ textAlign: 'center', padding: 120 }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
      <h2>订单不存在</h2>
      <Button type="primary" onClick={() => navigate('/orders')}>返回订单列表</Button>
    </div>
  );

  const currentStep = order.status === 'cancelled' ? -1 : (statusStep[order.status] || 0);

  const columns = [
    {
      title: '商品', key: 'product', width: '50%',
      render: (_, r) => (
        <Row gutter={12} align="middle">
          <Col>
            <img
              src={productImageUrl(r.product_name, null, 48, 48, r.image_url)}
              alt={r.product_name}
              onError={(e) => productImageFallback(e, r.product_name, null, 48, 48)}
              style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}
            />
          </Col>
          <Col><span style={{ fontWeight: 500 }}>{r.product_name}</span></Col>
        </Row>
      )
    },
    { title: '单价', dataIndex: 'unit_price', render: (v) => `¥${v}` },
    { title: '数量', dataIndex: 'quantity' },
    { title: '小计', render: (_, r) => <span style={{ fontWeight: 600 }}>¥{(r.unit_price * r.quantity).toFixed(2)}</span> },
  ];

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 16px 48px' }}>
      <Button icon={<ArrowLeftOutlined />} type="text" onClick={() => navigate('/orders')} style={{ marginBottom: 16, fontWeight: 500 }}>返回订单列表</Button>

      <Card style={{ borderRadius: 16, marginBottom: 24, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>订单详情</h2>
          <Tag color={statusMap[order.status]?.color} style={{ fontSize: 14, padding: '4px 16px', borderRadius: 20 }}>
            {statusMap[order.status]?.text}
          </Tag>
        </div>

        {order.status !== 'cancelled' && (
          <Steps current={currentStep} size="small" style={{ marginBottom: 24 }}
            items={[{ title: '待支付' }, { title: '已支付' }, { title: '已发货' }, { title: '已送达' }]} />
        )}

        <Descriptions bordered column={{ xs: 1, md: 2 }} size="small" labelStyle={{ fontWeight: 600 }}>
          <Descriptions.Item label="订单号">{order.order_no}</Descriptions.Item>
          <Descriptions.Item label="支付方式">{paymentMap[order.payment_method]}</Descriptions.Item>
          <Descriptions.Item label="收货人">{order.receiver_name}</Descriptions.Item>
          <Descriptions.Item label="电话">{order.receiver_phone}</Descriptions.Item>
          <Descriptions.Item label="地址" span={2}>{order.shipping_address}</Descriptions.Item>
          <Descriptions.Item label="下单时间">{new Date(order.created_at).toLocaleString('zh-CN')}</Descriptions.Item>
          <Descriptions.Item label="金额">
            <span style={{ fontSize: 18, fontWeight: 700 }}>¥{order.total_amount}</span>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title={<span style={{ fontWeight: 600 }}>商品清单</span>} style={{ borderRadius: 16, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 24 }}>
        <Table columns={columns} dataSource={order.items} rowKey="order_item_id" pagination={false} />
        <div style={{ textAlign: 'right', marginTop: 16 }}>
          共 {order.items.reduce((s, i) => s + i.quantity, 0)} 件，合计：<span style={{ fontSize: 20, fontWeight: 700 }}>¥{order.total_amount}</span>
        </div>
      </Card>
    </div>
  );
}
