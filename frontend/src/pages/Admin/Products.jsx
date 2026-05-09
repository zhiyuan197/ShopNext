import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, Popconfirm, message, Tag, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../../api/product';
import { getCategories } from '../../api/category';
import productImageUrl, { productImageFallback } from '../../utils/productImage';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [categories, setCategories] = useState([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [form] = Form.useForm();

  const fetchProducts = () => {
    setLoading(true);
    getProducts({ page, pageSize: 10, status: '' }).then((res) => {
      if (res.code === 200) { setProducts(res.data.list); setTotal(res.data.total); }
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { getCategories().then((res) => { if (res.code === 200) setCategories(res.data); }).catch(() => {}); }, []);
  useEffect(() => { fetchProducts(); }, [page]);

  const openCreate = () => { setEditing(null); form.resetFields(); form.setFieldsValue({ status: 'active' }); setModalOpen(true); };
  const openEdit = (r) => { setEditing(r); form.setFieldsValue({ ...r, categoryId: r.category_id, stockQuantity: r.stock_quantity, imageUrl: r.image_url }); setModalOpen(true); };

  const handleSubmit = async (values) => {
    setSubmitLoading(true);
    try {
      if (editing) { await updateProduct(editing.product_id, values); message.success('已更新'); }
      else { await createProduct(values); message.success('已创建'); }
      setModalOpen(false); form.resetFields(); setEditing(null); fetchProducts();
    } catch (err) { message.error(err.message || '操作失败'); }
    finally { setSubmitLoading(false); }
  };

  const columns = [
    { title: 'ID', dataIndex: 'product_id', width: 55 },
    {
      title: '商品', key: 'name', width: 260,
      render: (_, r) => (
        <Row gutter={10} align="middle">
          <Col>
            <img
              src={productImageUrl(r.name, r.category_name, 40, 40, r.image_url)}
              alt={r.name}
              onError={(e) => productImageFallback(e, r.name, r.category_name, 40, 40)}
              style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }}
            />
          </Col>
          <Col><span style={{ fontWeight: 500, fontSize: 13 }}>{r.name}</span></Col>
        </Row>
      )
    },
    { title: '价格', dataIndex: 'price', render: (v) => <span style={{ fontWeight: 600 }}>¥{v}</span> },
    { title: '库存', dataIndex: 'stock_quantity' },
    { title: '分类', dataIndex: 'category_name' },
    {
      title: '状态', dataIndex: 'status', render: (s) => {
        const m = { active: { color: 'green', text: '在售' }, inactive: { color: 'orange', text: '下架' }, discontinued: { color: 'red', text: '停产' } };
        return <Tag color={m[s]?.color}>{m[s]?.text || s}</Tag>;
      }
    },
    {
      title: '操作', key: 'action', width: 130,
      render: (_, r) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title="确定删除？" onConfirm={async () => { await deleteProduct(r.product_id); message.success('已删除'); fetchProducts(); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>商品管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ borderRadius: 8, height: 38, background: '#111', border: 'none' }}>添加商品</Button>
      </div>
      <Table columns={columns} dataSource={products} rowKey="product_id" loading={loading}
        pagination={{ current: page, total, pageSize: 10, onChange: setPage, showTotal: (t) => `共 ${t} 件` }} />
      <Modal title={editing ? '编辑商品' : '添加商品'} open={modalOpen} onCancel={() => { setModalOpen(false); setEditing(null); }} footer={null} width={640} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}><Input size="large" /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={3} /></Form.Item>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="price" label="价格" rules={[{ required: true }]}><InputNumber min={0} step={0.01} style={{ width: '100%' }} prefix="¥" /></Form.Item></Col>
            <Col span={8}><Form.Item name="stockQuantity" label="库存" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="status" label="状态">
              <Select options={[{ label: '在售', value: 'active' }, { label: '下架', value: 'inactive' }, { label: '停产', value: 'discontinued' }]} />
            </Form.Item></Col>
          </Row>
          <Form.Item name="categoryId" label="分类" rules={[{ required: true }]}>
            <Select options={categories.map((c) => ({ label: c.name, value: c.category_id }))} />
          </Form.Item>
          <Form.Item name="imageUrl" label="图片URL"><Input placeholder="https://..." /></Form.Item>
          <Form.Item><Button type="primary" htmlType="submit" loading={submitLoading} block style={{ borderRadius: 8, height: 44, background: '#111', border: 'none' }}>保存</Button></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
