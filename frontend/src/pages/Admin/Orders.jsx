import { useState, useEffect } from 'react';
import { Table, Tag, Select, Button, message, Modal, Descriptions } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { getAllOrders, getOrderDetail, updateOrderStatus } from '../../api/order';

const statusMap = {
  pending: { color: 'default', text: '待支付' }, paid: { color: 'blue', text: '已支付' },
  shipped: { color: 'processing', text: '已发货' }, delivered: { color: 'green', text: '已送达' }, cancelled: { color: 'red', text: '已取消' },
};
const paymentMap = { alipay: '支付宝', wechat: '微信支付', card: '银行卡' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState(undefined);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    setLoading(true);
    getAllOrders({ page, pageSize: 10, status: statusFilter }).then((res) => {
      if (res.code === 200) { setOrders(res.data.list); setTotal(res.data.total); }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page, statusFilter]);

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      message.success('状态已更新');
      getAllOrders({ page, pageSize: 10, status: statusFilter }).then((res) => {
        if (res.code === 200) { setOrders(res.data.list); setTotal(res.data.total); }
      }).catch(() => {});
    } catch (err) { message.error(err.message || '更新失败'); }
  };

  const columns = [
    { title: 'ID', dataIndex: 'order_id', width: 50 },
    { title: '订单号', dataIndex: 'order_no', width: 210, render: (v) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</span> },
    { title: '用户', dataIndex: 'username' },
    { title: '金额', dataIndex: 'total_amount', render: (v) => <span style={{ fontWeight: 600 }}>¥{v}</span> },
    {
      title: '状态', dataIndex: 'status', width: 130,
      render: (s, r) => (
        <Select size="small" value={s} style={{ width: 95 }}
          onChange={(v) => handleStatusChange(r.order_id, v)}
          options={Object.entries(statusMap).map(([k, v]) => ({ label: v.text, value: k }))} />
      ),
    },
    { title: '时间', dataIndex: 'created_at', render: (v) => new Date(v).toLocaleString('zh-CN') },
    { title: '', key: 'action', width: 50, render: (_, r) => <Button type="link" icon={<EyeOutlined />} onClick={async () => {
        const res = await getOrderDetail(r.order_id);
        if (res.code === 200) { setDetail(res.data); setDetailOpen(true); }
      }} /> },
  ];

  return (
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>订单管理</h2>
      <div style={{ marginBottom: 16 }}>
        <Select placeholder="全部状态" allowClear style={{ width: 130 }} value={statusFilter}
          onChange={(v) => { setPage(1); setStatusFilter(v); }}
          options={Object.entries(statusMap).map(([k, v]) => ({ label: v.text, value: k }))} />
      </div>
      <Table columns={columns} dataSource={orders} rowKey="order_id" loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: setPage, showTotal: (t) => `共 ${t} 个订单` }} />
      <Modal title="订单详情" open={detailOpen} onCancel={() => setDetailOpen(false)} footer={null} width={700} destroyOnClose>
        {detail && (
          <>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="订单号">{detail.order_no}</Descriptions.Item>
              <Descriptions.Item label="状态"><Tag color={statusMap[detail.status]?.color}>{statusMap[detail.status]?.text}</Tag></Descriptions.Item>
              <Descriptions.Item label="收货人">{detail.receiver_name}</Descriptions.Item>
              <Descriptions.Item label="电话">{detail.receiver_phone}</Descriptions.Item>
              <Descriptions.Item label="地址" span={2}>{detail.shipping_address}</Descriptions.Item>
              <Descriptions.Item label="金额" span={2}><span style={{ fontWeight: 700, fontSize: 18 }}>¥{detail.total_amount}</span></Descriptions.Item>
            </Descriptions>
            <Table style={{ marginTop: 16 }} columns={[
              { title: '商品', dataIndex: 'product_name' },
              { title: '单价', dataIndex: 'unit_price', render: (v) => `¥${v}` },
              { title: '数量', dataIndex: 'quantity' },
            ]} dataSource={detail.items} rowKey="order_item_id" pagination={false} size="small" />
          </>
        )}
      </Modal>
    </div>
  );
}
