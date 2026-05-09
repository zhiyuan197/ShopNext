import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Tag } from 'antd';
import { ShoppingCartOutlined, ShoppingOutlined } from '@ant-design/icons';
import { getProducts } from '../../api/product';
import { getAllOrders } from '../../api/order';

const statusMap = {
  pending: { color: 'default', text: '待支付' }, paid: { color: 'blue', text: '已支付' },
  shipped: { color: 'processing', text: '已发货' }, delivered: { color: 'green', text: '已送达' }, cancelled: { color: 'red', text: '已取消' },
};

export default function Dashboard() {
  const [productCount, setProductCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    getProducts({ pageSize: 1, status: '' }).then((res) => { if (res.code === 200) setProductCount(res.data.total); }).catch(() => {});
    getAllOrders({ pageSize: 10 }).then((res) => {
      if (res.code === 200) { setOrderCount(res.data.total); setRecentOrders(res.data.list); }
    }).catch(() => {});
  }, []);

  return (
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>控制台</h2>
      <Row gutter={[16, 16]}>
        <Col span={6}><Card style={{ borderRadius: 12 }}><Statistic title="商品总数" value={productCount} prefix={<ShoppingOutlined />} /></Card></Col>
        <Col span={6}><Card style={{ borderRadius: 12 }}><Statistic title="订单总数" value={orderCount} prefix={<ShoppingCartOutlined />} /></Card></Col>
      </Row>
      <Card title="最近订单" style={{ marginTop: 24, borderRadius: 12 }} bodyStyle={{ padding: 24 }}>
        <Table dataSource={recentOrders} rowKey="order_id" pagination={false} size="small"
          columns={[
            { title: '订单号', dataIndex: 'order_no', render: (v) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</span> },
            { title: '用户', dataIndex: 'username' },
            { title: '金额', dataIndex: 'total_amount', render: (v) => <span style={{ fontWeight: 600 }}>¥{v}</span> },
            { title: '状态', dataIndex: 'status', render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag> },
            { title: '时间', dataIndex: 'created_at', render: (v) => new Date(v).toLocaleString('zh-CN') },
          ]} />
      </Card>
    </div>
  );
}
