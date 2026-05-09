import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Pagination, Empty, Tag, Input, Skeleton } from 'antd';
import { ClockCircleOutlined, SafetyCertificateOutlined, CarOutlined, ReloadOutlined, FireOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { getProducts } from '../api/product';
import { getCategories } from '../api/category';
import productImageUrl, { productImageFallback } from '../utils/productImage';

const RECENTLY_VIEWED_KEY = 'recently_viewed';

function getRecentViewed() {
  try { return JSON.parse(localStorage.getItem(RECENTLY_VIEWED_KEY) || '[]'); } catch { return []; }
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [recentViewed, setRecentViewed] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const page = parseInt(searchParams.get('page') || '1');
  const categoryId = searchParams.get('categoryId') || '';
  const keyword = searchParams.get('keyword') || '';

  useEffect(() => {
    getCategories().then((res) => {
      if (res.code === 200) setCategories(res.data.filter(c => !c.parent_id));
    }).catch(() => {});
    setRecentViewed(getRecentViewed());
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, pageSize: 12 };
    if (categoryId) params.categoryId = categoryId;
    if (keyword) params.keyword = keyword;
    getProducts(params).then((res) => {
      if (res.code === 200) { setProducts(res.data.list); setTotal(res.data.total); }
    }).catch(() => {}).finally(() => setLoading(false));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page, categoryId, keyword]);

  const updateParams = useCallback((key, val) => {
    const params = new URLSearchParams(searchParams);
    if (val) params.set(key, val); else params.delete(key);
    if (key !== 'page') params.delete('page');
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  const title = keyword
    ? `"${keyword}" 的搜索结果`
    : categoryId
      ? categories.find(c => c.category_id === parseInt(categoryId))?.name || '分类商品'
      : '全部商品';

  const activeCategory = categories.find(c => c.category_id === parseInt(categoryId));
  const featuredProduct = products[0];
  const categorySubtitle = categoryId
    ? `${activeCategory?.name || '当前分类'} · 精选商品`
    : keyword
      ? 'SEARCH RESULTS'
      : 'SHOP THE EDIT';

  return (
    <div>
      {!keyword && !categoryId && (
        <div className="home-hero">
          <div className="home-hero-inner">
            <div className="hero-copy-panel">
              <div className="home-kicker">Curated Everyday Goods</div>
              <h1 className="home-title">把认真挑选的好物放到生活正中</h1>
              <p className="home-copy">从数码设备到家居食品，ShopNext 用清晰分类、真实库存和顺滑下单流程，让购物更像一次明确的选择。</p>
              <Input.Search
                className="hero-search"
                placeholder="搜索你想要的..."
                size="large"
                enterButton="搜索"
                onSearch={(v) => { if (v.trim()) updateParams('keyword', v.trim()); }}
              />
              <div className="home-trust-row">
                <span className="home-trust-pill"><SafetyCertificateOutlined /> 正品验真</span>
                <span className="home-trust-pill"><CarOutlined /> 快速配送</span>
                <span className="home-trust-pill"><ReloadOutlined /> 安心退换</span>
              </div>
            </div>
            <div className="hero-showcase">
              {featuredProduct ? (
                <>
                  <img
                    src={productImageUrl(featuredProduct.name, featuredProduct.category_name, 620, 420, featuredProduct.image_url)}
                    alt={featuredProduct.name}
                    onError={(e) => productImageFallback(e, featuredProduct.name, featuredProduct.category_name, 620, 420)}
                  />
                  <div className="hero-showcase-info">
                    <div>
                      <div className="home-kicker" style={{ marginBottom: 6 }}>今日主推</div>
                      <div className="hero-showcase-title">{featuredProduct.name}</div>
                    </div>
                    <div className="hero-showcase-price">¥{featuredProduct.price}</div>
                  </div>
                </>
              ) : (
                <Skeleton active paragraph={{ rows: 5 }} />
              )}
            </div>
          </div>
        </div>
      )}

      <div className="section-band" style={{ paddingTop: keyword || categoryId ? 24 : 34 }}>

        {!keyword && !categoryId && (
          <div className="category-section" style={{ marginBottom: 28 }}>
            <div className="section-heading">
              <h2>按场景逛</h2>
              <span>快速找到你今天需要的那一类</span>
            </div>
            <Row gutter={[10, 10]}>
              {categories.map((c) => (
                <Col key={c.category_id} xs={12} sm={6} md={4} lg={3}>
                  <Card hoverable size="small" className="category-tile" style={{ textAlign: 'center', borderRadius: 10 }}
                    styles={{ body: { padding: '16px 8px' } }}
                    tabIndex={0} role="button"
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); updateParams('categoryId', c.category_id); } }}
                    onClick={() => updateParams('categoryId', c.category_id)}>
                    <div className="category-mark" style={{ width: 40, height: 40, borderRadius: 10, margin: '0 auto 6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 600 }}>
                      {c.name[0]}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#333' }}>{c.name}</div>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}

        {recentViewed.length > 0 && !keyword && !categoryId && (
          <div style={{ marginBottom: 36 }}>
            <div className="section-heading">
              <h3><ClockCircleOutlined /> 最近浏览</h3>
              <span>继续查看刚刚关注的商品</span>
            </div>
            <Row gutter={[14, 14]}>
              {recentViewed.slice(0, 4).map((p) => (
                <Col key={p.product_id} xs={12} sm={6}>
                  <Card hoverable size="small" className="product-grid-card" style={{ borderRadius: 10 }} styles={{ body: { padding: 12 } }}
                    tabIndex={0} role="button"
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/products/${p.product_id}`); } }}
                    onClick={() => navigate(`/products/${p.product_id}`)}>
                    <Row gutter={12} align="middle">
                      <Col>
                        <img
                          src={productImageUrl(p.name, p.category_name, 52, 52, p.image_url)}
                          alt={p.name}
                          onError={(e) => productImageFallback(e, p.name, p.category_name, 52, 52)}
                          style={{ width: 52, height: 52, borderRadius: 8, objectFit: 'cover' }}
                        />
                      </Col>
                      <Col flex={1}>
                        <div style={{ fontWeight: 500, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                        <div style={{ color: '#111', fontWeight: 600, fontSize: 14 }}>¥{p.price}</div>
                      </Col>
                    </Row>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}

        <div className="product-section-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div>
              <div className="home-kicker" style={{ marginBottom: 6 }}>{categorySubtitle}</div>
              <h2 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: 'var(--ink)' }}>{title}</h2>
            </div>
            {keyword && <Tag closable onClose={() => { const p = new URLSearchParams(searchParams); p.delete('keyword'); setSearchParams(p); }}>{keyword}</Tag>}
            {categoryId && <Tag closable onClose={() => { const p = new URLSearchParams(searchParams); p.delete('categoryId'); p.delete('page'); setSearchParams(p); }}>{activeCategory?.name || categoryId}</Tag>}
          </div>
          {!loading && <span className="product-count-badge">{total} 件在售</span>}
        </div>

        {loading ? (
          <Row gutter={[14, 18]}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Col key={i} xs={24} sm={12} md={8} lg={6}>
                <Card style={{ borderRadius: 10 }} styles={{ body: { padding: 0 } }}>
                  <Skeleton.Image active style={{ width: '100%', height: 200, borderRadius: '10px 10px 0 0' }} />
                  <div style={{ padding: 14 }}><Skeleton active paragraph={{ rows: 2 }} title={{ width: '60%' }} /></div>
                </Card>
              </Col>
            ))}
          </Row>
        ) : products.length === 0 ? (
          <Empty description="暂无商品" style={{ padding: 60 }} />
        ) : (
          <>
            <Row gutter={[14, 18]}>
              {products.map((p) => (
                <Col key={p.product_id} xs={24} sm={12} md={8} lg={6}>
                  <Card
                    hoverable
                    className="product-grid-card"
                    style={{ borderRadius: 10, overflow: 'hidden' }}
                    styles={{ body: { padding: '12px 14px' } }}
                    tabIndex={0} role="button"
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/products/${p.product_id}`); } }}
                    onClick={() => navigate(`/products/${p.product_id}`)}
                  >
                    <div className="product-image-frame">
                      <img
                        src={productImageUrl(p.name, p.category_name, 400, 260, p.image_url)}
                        alt={p.name}
                        onError={(e) => productImageFallback(e, p.name, p.category_name, 400, 260)}
                      />
                      <span className="product-card-category">{p.category_name}</span>
                    </div>
                    <div className="product-card-name">
                      <span>{p.name}</span>
                      <ArrowRightOutlined />
                    </div>
                    <div className="product-card-meta">
                      <span>¥{p.price}</span>
                      <span><FireOutlined /> 库存 {p.stock_quantity}</span>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
            <div style={{ textAlign: 'center', marginTop: 32, marginBottom: 20 }}>
              <Pagination current={page} total={total} pageSize={12} onChange={(p) => updateParams('page', p)} showSizeChanger={false} />
            </div>
          </>
        )}

        {!keyword && !categoryId && (
          <div className="store-note-grid">
            <div className="store-note">
              <strong>更清晰的购买判断</strong>
              <span>商品卡片直接展示分类、价格和库存，详情页再补足评价与服务承诺。</span>
            </div>
            <div className="store-note">
              <strong>更稳定的购物流程</strong>
              <span>浏览、加入购物车、结算和订单查看保持在同一套视觉系统里。</span>
            </div>
            <div className="store-note">
              <strong>更有信任感的服务</strong>
              <span>正品、配送、退换信息在首页与详情页重复出现，降低购买疑虑。</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
