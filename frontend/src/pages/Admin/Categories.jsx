import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../api/category';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [form] = Form.useForm();

  const fetchCategories = () => {
    setLoading(true);
    getCategories().then((res) => { if (res.code === 200) setCategories(res.data); }).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { fetchCategories(); }, []);

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (r) => { setEditing(r); form.setFieldsValue({ name: r.name, description: r.description, parentId: r.parent_id, sortOrder: r.sort_order }); setModalOpen(true); };

  const handleSubmit = async (values) => {
    setSubmitLoading(true);
    try {
      if (editing) { await updateCategory(editing.category_id, values); message.success('已更新'); }
      else { await createCategory(values); message.success('已创建'); }
      setModalOpen(false); form.resetFields(); setEditing(null); fetchCategories();
    } catch (err) { message.error(err.message || '操作失败'); }
    finally { setSubmitLoading(false); }
  };

  const parentOptions = categories.filter((c) => !editing || c.category_id !== editing.category_id).map((c) => ({ label: c.name, value: c.category_id }));

  const columns = [
    { title: 'ID', dataIndex: 'category_id', width: 60 },
    { title: '名称', dataIndex: 'name', render: (v) => <span style={{ fontWeight: 600 }}>{v}</span> },
    { title: '描述', dataIndex: 'description', ellipsis: true },
    { title: '排序', dataIndex: 'sort_order', width: 70 },
    {
      title: '操作', key: 'action', width: 130,
      render: (_, r) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title="确定删除？" onConfirm={async () => { await deleteCategory(r.category_id); message.success('已删除'); fetchCategories(); }}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>分类管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} style={{ borderRadius: 8, height: 38, background: '#111', border: 'none' }}>添加分类</Button>
      </div>
      <Table columns={columns} dataSource={categories} rowKey="category_id" loading={loading} pagination={false} />
      <Modal title={editing ? '编辑分类' : '添加分类'} open={modalOpen} onCancel={() => { setModalOpen(false); setEditing(null); }} footer={null} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}><Input size="large" /></Form.Item>
          <Form.Item name="description" label="描述"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="parentId" label="父分类"><Select allowClear placeholder="无（顶级）" options={parentOptions} /></Form.Item>
          <Form.Item name="sortOrder" label="排序"><InputNumber min={0} /></Form.Item>
          <Form.Item><Button type="primary" htmlType="submit" loading={submitLoading} block style={{ borderRadius: 8, height: 44, background: '#111', border: 'none' }}>保存</Button></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
