import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Row, Col, Button, InputNumber, Rate, List, Spin, message, Form, Modal, Breadcrumb, Tag, Skeleton, Space, Input } from 'antd';
import { ShoppingCartOutlined, ThunderboltOutlined, HomeOutlined, SafetyCertificateOutlined, CarOutlined, ReloadOutlined } from '@ant-design/icons';
import { getProductDetail } from '../api/product';
import { addToCart } from '../api/cart';
import { getReviews, createReview } from '../api/review';
import useAuth from '../store/auth';
import useCartStore from '../store/cart';
import productImageUrl, { productImageFallback } from '../utils/productImage';

const RECENTLY_VIEWED_KEY = 'recently_viewed';

function saveRecentViewed(product) {
  try {
    const list = JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY) || '[]');
    const filtered = list.filter(p => p.product_id !== product.product_id);
    filtered.unshift({ product_id: product.product_id, name: product.name, price: product.price, category_name: product.category_name });
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(filtered.slice(0, 10)));
  } catch {}
}

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { increment } = useCartStore();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [addingCart, setAddingCart] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewPage, setReviewPage] = useState(1);
  const [form] = Form.useForm();

  const normalizedQuantity = Number.isFinite(quantity) && quantity > 0 ? quantity : 1;

  const fetchReviews = useCallback(async (pg = 1) => {
    setReviewsLoading(true);
    try {
      const res = await getReviews(id, { page: pg, pageSize: 5 });
      if (res.code === 200) { setReviews(res.data.list); setReviewTotal(res.data.total); }
    } catch {} finally { setReviewsLoading(false); }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    setProduct(null);
    setLoading(true);
    setQuantity(1);
    getProductDetail(id).then((res) => {
      if (res.code === 200 && res.data) {
        setProduct(res.data);
        saveRecentViewed(res.data);
      }
    }).catch(() => {}).finally(() => setLoading(false));
    fetchReviews(1);
  }, [id, fetchReviews]);

  const handleAddToCart = async () => {
    if (!user) { message.warning('请先登录'); navigate('/login'); return; }
    setAddingCart(true);
    try {
      const res = await addToCart(parseInt(id), normalizedQuantity);
      if (res.code === 200) { message.success('已加入购物车'); increment(normalizedQuantity); }
    } catch (err) { message.error(err.message || '操作失败'); }
    finally { setAddingCart(false); }
  };

  const handleBuyNow = async () => {
    if (!user) { message.warning('请先登录'); navigate('/login'); return; }
    setAddingCart(true);
    try { await addToCart(parseInt(id), normalizedQuantity); increment(normalizedQuantity); navigate('/cart'); }
    catch (err) { message.error(err.message || '操作失败'); setAddingCart(false); }
  };

  const handleSubmitReview = async (values) => {
    setReviewLoading(true);
    try {
      await createReview(id, values);
      message.success('评价成功');
      setReviewModalOpen(false);
      form.resetFields();
      fetchReviews(1);
    } catch (err) { message.error(err.message || '评价失败'); }
    finally { setReviewLoading(false); }
  };

  if (loading) return (
    <div style={{ maxWidth: 1080, margin: '0 auto', padding: '28px 16px' }}>
      <Skeleton active paragraph={{ rows: 1 }} style={{ marginBottom: 20 }} />
      <Row gutter={40}>
        <Col xs={24} md={10}><Skeleton.Image active style={{ width: '100%', height: 380, borderRadius: 12 }} /></Col>
        <Col xs={24} md={14}><Skeleton active paragraph={{ rows: 8 }} /></Col>
      </Row>
    </div>
  );

  if (!product) return (
    <div style={{ textAlign: 'center', padding: 100 }}>
      <div style={{ fontSize: 48, marginBottom: 14 }}>😕</div>
      <h2>商品不存在</h2>
      <Button type="primary" onClick={() => navigate('/')} style={{ borderRadius: 20 }}>返回首页</Button>
    </div>
  );

  const inStock = product.stock_quantity > 0;

  return (
    <div className="detail-page" style={{ maxWidth: 1080, margin: '0 auto', padding: '28px 16px 48px' }}>
      <Breadcrumb style={{ marginBottom: 20 }}
        items={[
          { title: <Link to="/"><HomeOutlined /> 首页</Link> },
          { title: <Link to={`/?categoryId=${product.category_id}`}>{product.category_name}</Link> },
          { title: product.name },
        ]}
      />

      <Row gutter={[36, 28]} className="detail-hero-card">
        <Col xs={24} md={10}>
          <img
            className="detail-image"
            src={productImageUrl(product.name, product.category_name, 600, 480, product.image_url)}
            alt={product.name}
            onError={(e) => productImageFallback(e, product.name, product.category_name, 600, 480)}
            style={{ width: '100%', aspectRatio: '5 / 4', objectFit: 'cover', borderRadius: 14, display: 'block' }}
          />
        </Col>

        <Col xs={24} md={14}>
          <h1 style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.3, marginBottom: 6 }}>{product.name}</h1>
          <div style={{ color: '#999', marginBottom: 18, fontSize: 13 }}>{product.category_name}</div>

          <div className="detail-price-box" style={{ borderRadius: 10, padding: '16px 20px', marginBottom: 20 }}>
            <span style={{ fontSize: 28, fontWeight: 700, color: '#111' }}>¥{product.price}</span>
            <span style={{ color: '#ccc', textDecoration: 'line-through', fontSize: 13, marginLeft: 10 }}>¥{(product.price * 1.3).toFixed(2)}</span>
            <Tag color="red" style={{ marginLeft: 8 }}>限时优惠</Tag>
          </div>

          <Row gutter={10} style={{ marginBottom: 18 }}>
            <Col span={8}>
              <div style={{ background: '#fafafa', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <Rate disabled value={Math.round(product.avg_rating || 0)} style={{ fontSize: 12 }} />
                <div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>{product.count || 0} 评价</div>
              </div>
            </Col>
            <Col span={8}>
              <div style={{ background: '#fafafa', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 600, color: inStock ? '#52c41a' : '#ff4d4f' }}>{inStock ? product.stock_quantity : 0}</div>
                <div style={{ fontSize: 11, color: '#999' }}>库存</div>
              </div>
            </Col>
            <Col span={8}>
              <div style={{ background: '#fafafa', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{product.category_name}</div>
                <div style={{ fontSize: 11, color: '#999' }}>分类</div>
              </div>
            </Col>
          </Row>

          <p style={{ color: '#666', lineHeight: 1.7, marginBottom: 18, fontSize: 14 }}>{product.description}</p>

          <Space size={10} style={{ marginBottom: 20 }}>
            <span style={{ color: '#666', fontSize: 13 }}>数量</span>
            <InputNumber
              min={1}
              max={Math.max(product.stock_quantity, 1)}
              value={normalizedQuantity}
              onChange={(value) => setQuantity(typeof value === 'number' ? value : 1)}
              size="large"
              style={{ width: 76 }}
            />
            <span style={{ color: '#bbb', fontSize: 11 }}>(库存 {product.stock_quantity} 件)</span>
          </Space>

          <Space size={10}>
            <Button type="primary" size="large" icon={<ShoppingCartOutlined />} loading={addingCart} onClick={handleAddToCart}
              disabled={!inStock}
              style={{ height: 44, borderRadius: 22, padding: '0 24px', fontSize: 14, fontWeight: 600, background: '#111', border: 'none' }}>
              加入购物车
            </Button>
            <Button size="large" icon={<ThunderboltOutlined />} onClick={handleBuyNow} loading={addingCart} disabled={!inStock}
              style={{ height: 44, borderRadius: 22, padding: '0 24px', fontSize: 14, fontWeight: 600 }}>
              立即购买
            </Button>
          </Space>

          <div className="detail-benefits">
            <div className="detail-benefit"><SafetyCertificateOutlined /> 官方正品保障</div>
            <div className="detail-benefit"><CarOutlined /> 下单后快速发货</div>
            <div className="detail-benefit"><ReloadOutlined /> 支持7天退换</div>
          </div>
        </Col>
      </Row>

      <Card
        style={{ marginTop: 36, borderRadius: 14, boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.06)' }}
        title={<span style={{ fontSize: 16, fontWeight: 600 }}>商品评价 ({reviewTotal})</span>}
        extra={<Button size="small" onClick={() => {
          if (!user) { message.warning('请先登录'); navigate('/login'); return; }
          setReviewModalOpen(true);
        }}>发表评价</Button>}
      >
        {reviewsLoading ? <div style={{ textAlign: 'center', padding: 36 }}><Spin /></div> :
          reviews.length === 0 ? <div style={{ textAlign: 'center', padding: 36, color: '#ccc' }}>暂无评价</div> : (
            <List dataSource={reviews}
              pagination={{ total: reviewTotal, pageSize: 5, current: reviewPage, onChange: (p) => { setReviewPage(p); fetchReviews(p); } }}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<div style={{ width: 36, height: 36, borderRadius: '50%', background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 13 }}>{item.username?.[0]}</div>}
                    title={<div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{item.username}</span>
                      <Rate disabled value={item.rating} style={{ fontSize: 12 }} />
                    </div>}
                    description={<div>
                      <div style={{ color: '#666', marginBottom: 2 }}>{item.content || '（无内容）'}</div>
                      <div style={{ color: '#bbb', fontSize: 11 }}>{new Date(item.created_at).toLocaleString('zh-CN')}</div>
                    </div>}
                  />
                </List.Item>
              )}
            />
          )}
      </Card>

      <Modal title="发表评价" open={reviewModalOpen} onCancel={() => setReviewModalOpen(false)} footer={null} destroyOnHidden>
        <Form form={form} onFinish={handleSubmitReview}>
          <Form.Item name="rating" label="评分" rules={[{ required: true }]}>
            <Rate style={{ fontSize: 24 }} />
          </Form.Item>
          <Form.Item name="content" label="内容">
            <Input.TextArea rows={4} placeholder="说说使用感受..." maxLength={500} showCount autoComplete="off" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={reviewLoading} block style={{ borderRadius: 8, height: 42 }}>提交评价</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
