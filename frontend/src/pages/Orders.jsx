import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Tag, Select, Empty, Spin } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { getMyOrders } from '../api/order';

const statusMap = {
  pending: { color: 'default', text: '待支付' },
  paid: { color: 'blue', text: '已支付' },
  shipped: { color: 'processing', text: '已发货' },
  delivered: { color: 'green', text: '已送达' },
  cancelled: { color: 'red', text: '已取消' },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState(undefined);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    getMyOrders({ page, pageSize: 10, status: statusFilter }).then((res) => {
      if (res.code === 200) { setOrders(res.data.list); setTotal(res.data.total); }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page, statusFilter]);

  const columns = [
    { title: '订单号', dataIndex: 'order_no', width: 200, render: (v) => <span style={{ fontFamily: 'monospace', fontSize: 13 }}>{v}</span> },
    { title: '金额', dataIndex: 'total_amount', render: (v) => <span style={{ fontWeight: 600, fontSize: 15 }}>¥{v}</span> },
    { title: '收货人', dataIndex: 'receiver_name' },
    { title: '状态', dataIndex: 'status', render: (s) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text}</Tag> },
    { title: '时间', dataIndex: 'created_at', render: (v) => new Date(v).toLocaleString('zh-CN') },
    { title: '', key: 'action', width: 50, render: (_, r) => <EyeOutlined style={{ cursor: 'pointer', color: '#111' }} onClick={(e) => { e.stopPropagation(); navigate(`/orders/${r.order_id}`); }} /> },
  ];

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 16px 48px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>我的订单</h2>
        <Select placeholder="全部状态" allowClear style={{ width: 120 }} value={statusFilter}
          onChange={(v) => { setPage(1); setStatusFilter(v); }}
          options={Object.entries(statusMap).map(([k, v]) => ({ label: v.text, value: k }))} />
      </div>

      <Card style={{ borderRadius: 16, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 24 }}>
        {loading ? <div style={{ textAlign: 'center', padding: 60 }}><Spin /></div>
          : orders.length === 0 ? <Empty description="暂无订单" />
          : <Table columns={columns} dataSource={orders} rowKey="order_id"
              pagination={{ current: page, total, pageSize: 10, onChange: setPage, showTotal: (t) => `共 ${t} 个订单` }}
              onRow={(r) => ({ onClick: () => navigate(`/orders/${r.order_id}`), style: { cursor: 'pointer' } })} />
        }
      </Card>
    </div>
  );
}
