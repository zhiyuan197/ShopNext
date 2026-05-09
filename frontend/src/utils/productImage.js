const themes = {
  iphone:    ['#0f0c29', '#302b63', '🍎'],
  '华为':     ['#ee5a24', '#f79d1e', '📱'],
  '小米':     ['#ff6a00', '#ee0979', '📱'],
  macbook:   ['#3a3a3a', '#7a7a7a', '💻'],
  thinkpad:  ['#1f1c2c', '#928dab', '💻'],
  sony:      ['#000000', '#333333', '🎧'],
  't恤':     ['#1e3c72', '#2a5298', '👕'],
  '连衣裙':   ['#ee9ca7', '#ffdde1', '👗'],
  '计算机':   ['#614385', '#516395', '📖'],
  '坚果':     ['#8b5a2b', '#d4a76a', '🥜'],
  '冰箱':     ['#b2fefa', '#0ed2f7', '🧊'],
  '沙发':     ['#757f9a', '#d7dde8', '🛋️'],
  '手机通讯':  ['#1a1a2e', '#16213e', '📱'],
  '电脑办公':  ['#2c3e50', '#4ca1af', '💻'],
  '男装':     ['#1e3c72', '#2a5298', '👕'],
  '女装':     ['#ee9ca7', '#ffdde1', '👗'],
  '图书音像':  ['#614385', '#516395', '📚'],
  '食品生鲜':  ['#11998e', '#38ef7d', '🍎'],
  '家用电器':  ['#0f2027', '#2c5364', '🏠'],
  '家具家居':  ['#8e6e53', '#c49a6c', '🛋️'],
  '电子产品':  ['#667eea', '#764ba2', '📱'],
  '服装鞋帽':  ['#f12711', '#f5af19', '👔'],
};

export default function productImageUrl(name, categoryName, w = 400, h = 320, imageUrl) {
  if (imageUrl) return imageUrl;

  const key = ((name || '') + (categoryName || '')).toLowerCase();
  let [c1, c2, icon] = ['#e0e0e0', '#bdbdbd', '📦'];
  for (const [k, v] of Object.entries(themes)) {
    if (key.includes(k)) { [c1, c2, icon] = v; break; }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
    </linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#g)" rx="${Math.min(w,h)*0.04}"/>
    <text x="${w/2}" y="${h/2}" text-anchor="middle" dominant-baseline="central" font-size="${Math.min(w,h)*0.35}" opacity="0.85">${icon}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function productImageFallback(event, name, categoryName, w = 400, h = 320) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = productImageUrl(name, categoryName, w, h);
}
