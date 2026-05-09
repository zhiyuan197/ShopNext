import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Button, InputNumber, Popconfirm, Empty, message, Row, Col, Tag, Skeleton } from 'antd';
import { DeleteOutlined, ShoppingOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { getCart, updateCartItem, removeCartItem } from '../api/cart';
import useCartStore from '../store/cart';
import productImageUrl, { productImageFallback } from '../utils/productImage';

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { setCount } = useCartStore();

  const fetchCart = useCallback(() => {
    setLoading(true);
    getCart().then((res) => {
      if (res.code === 200) {
        setItems(res.data.items);
        setCount(res.data.items.reduce((s, i) => s + i.quantity, 0));
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [setCount]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleQuantityChange = useCallback(async (itemId, qty) => {
    if (qty < 1) return;
    try { await updateCartItem(itemId, qty); fetchCart(); }
    catch (err) { message.error(err.message || '更新失败'); }
  }, [fetchCart]);

  const handleRemove = useCallback(async (itemId) => {
    try { await removeCartItem(itemId); message.success('已移除'); fetchCart(); }
    catch (err) { message.error(err.message || '操作失败'); }
  }, [fetchCart]);

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const columns = [
    {
      title: '商品', key: 'product', width: '40%',
      render: (_, r) => (
        <Row gutter={14} align="middle">
          <Col>
            <img
              src={productImageUrl(r.product_name, null, 64, 64, r.image_url)}
              alt={r.product_name}
              onError={(e) => productImageFallback(e, r.product_name, null, 64, 64)}
              style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover' }}
            />
          </Col>
          <Col flex={1}>
            <div style={{ fontWeight: 600, marginBottom: 2 }}>{r.product_name}</div>
            <div style={{ color: '#999', fontSize: 12 }}>库存 {r.stock_quantity} 件</div>
          </Col>
        </Row>
      )
    },
    { title: '单价', dataIndex: 'price', render: (v) => <span style={{ fontWeight: 500 }}>¥{v}</span> },
    {
      title: '数量', dataIndex: 'quantity', width: 120,
      render: (v, record) => <InputNumber min={1} max={record.stock_quantity} value={v}
        onChange={(q) => handleQuantityChange(record.cart_item_id, q)} size="small" style={{ width: 70 }} />
    },
    {
      title: '小计', key: 'subtotal',
      render: (_, r) => <span style={{ color: '#111', fontSize: 15, fontWeight: 600 }}>¥{(r.price * r.quantity).toFixed(2)}</span>
    },
    {
      title: '', key: 'action', width: 50,
      render: (_, r) => (
        <Popconfirm title="移除此商品？" onConfirm={() => handleRemove(r.cart_item_id)} okType="danger">
          <Button type="text" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  if (loading) return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 16px' }}>
      <Skeleton active paragraph={{ rows: 1 }} style={{ marginBottom: 20 }} />
      <Skeleton active paragraph={{ rows: 4 }} />
    </div>
  );

  if (items.length === 0) return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 16px', textAlign: 'center' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
      <h2 style={{ fontWeight: 600 }}>购物车是空的</h2>
      <p style={{ color: '#999', marginBottom: 24 }}>快去挑选心仪的商品吧</p>
      <Button type="primary" size="large" icon={<ShoppingOutlined />} onClick={() => navigate('/')} style={{ borderRadius: 24, height: 44, background: '#111', border: 'none' }}>
        去逛逛
      </Button>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px 48px' }}>
      <Button icon={<ArrowLeftOutlined />} type="text" onClick={() => navigate('/')} style={{ marginBottom: 16, fontWeight: 500 }}>继续购物</Button>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>购物车</h2>

      <Row gutter={24}>
        <Col xs={24} lg={17}>
          <Card style={{ borderRadius: 16, border: '1px solid #f0f0f0', boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 24 }}>
            <Table columns={columns} dataSource={items} rowKey="cart_item_id" pagination={false} showHeader={false} />
          </Card>
        </Col>
        <Col xs={24} lg={7}>
          <Card style={{ borderRadius: 16, border: '1px solid #f0f0f0', position: 'sticky', top: 88, boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }} bodyStyle={{ padding: 24 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 20, fontSize: 16 }}>订单摘要</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: '#666', fontSize: 14 }}>
              <span>商品数量</span><span>{items.reduce((s, i) => s + i.quantity, 0)} 件</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: '#666', fontSize: 14 }}>
              <span>运费</span><Tag color="green">免运费</Tag>
            </div>
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: 14, color: '#666' }}>合计</span>
                <span style={{ fontSize: 26, fontWeight: 700 }}>¥{total.toFixed(2)}</span>
              </div>
            </div>
            <Button type="primary" size="large" block
              style={{ height: 48, borderRadius: 24, fontSize: 15, fontWeight: 600, marginBottom: 8, background: '#111', border: 'none' }}
              onClick={() => navigate('/checkout')}>
              去结算
            </Button>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
