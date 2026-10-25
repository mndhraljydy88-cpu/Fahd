import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Check, ChevronDown, MessageCircle, Minus, Plus, ShieldCheck, Sparkles, Star, Tag, Wifi, X } from 'lucide-react';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

const whatsappNumber = '967738180625';
const BULK_THRESHOLD = 3;
const BULK_DISCOUNT_RATE = 0.2;

type Product = {
  id: number;
  name: string;
  price: number;
  images: string[];
  description: string;
};

const products: Product[] = [
  {
    id: 1,
    name: 'بطاقة فهد NFC برو',
    price: 80,
    images: ['/prod1a.png', '/prod1b.jpg'],
    description: 'بطاقة NFC احترافية بتصميم أنيق، تفتح صفحة التقييم بلمسة واحدة من الجوال.',
  },
  {
    id: 2,
    name: 'بطاقة فهد NFC كلاسيك',
    price: 50,
    images: ['/prod2a.png', '/prod2b.jpg'],
    description: 'بطاقة NFC كلاسيكية عملية، خفيفة وسهلة الاستخدام لكل أنواع الأعمال.',
  },
  {
    id: 3,
    name: 'بطاقة فهد NFC ستاندرد',
    price: 60,
    images: ['/prod3.jpg'],
    description: 'بطاقة NFC بتصميم مميز، تجمع بين الأناقة والعملية بسعر مناسب.',
  },
  {
    id: 4,
    name: 'بطاقة فهد NFC لايت',
    price: 50,
    images: ['/prod4.jpg'],
    description: 'بطاقة NFC اقتصادية بكل المواصفات الأساسية، خيار مثالي للبداية.',
  },
];

function ProductCard({
  product,
  onOrder,
}: {
  product: Product;
  onOrder: (product: Product, quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const hasDiscount = quantity >= BULK_THRESHOLD;
  const subtotal = quantity * product.price;
  const discount = hasDiscount ? Math.round(subtotal * BULK_DISCOUNT_RATE) : 0;
  const total = subtotal - discount;

  const updateQuantity = (next: number) => {
    setQuantity(Math.min(99, Math.max(1, next)));
  };

  return (
    <div className="product-card">
      <div className="product-gallery">
        <div className="product-gallery-main">
          <img src={product.images[activeImage]} alt={product.name} />
          {hasDiscount && <span className="discount-badge"><Tag size={12} /> خصم 20%</span>}
        </div>
        {product.images.length > 1 && (
          <div className="product-gallery-thumbs">
            {product.images.map((img, i) => (
              <button
                key={img}
                className={`product-thumb ${activeImage === i ? 'active' : ''}`}
                onClick={() => setActiveImage(i)}
                aria-label={`عرض الصورة ${i + 1}`}
              >
                <img src={img} alt={`${product.name} - صورة ${i + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="product-info">
        <div className="product-header">
          <div>
            <span className="product-label">بطاقة تقييم ذكية</span>
            <h3>{product.name}</h3>
          </div>
          <div className="product-price">
            <strong>{product.price}</strong>
            <span>ريال<br />سعودي</span>
          </div>
        </div>
        <p className="product-description">{product.description}</p>
        <ul className="product-features">
          <li><Check size={16} /> تعمل مع جميع الجوالات الحديثة</li>
          <li><Check size={16} /> لا تحتاج بطارية أو شحن</li>
          <li><Check size={16} /> تصميم عملي وأنيق</li>
        </ul>
        {hasDiscount && (
          <div className="discount-notice">
            <Tag size={15} />
            <span>طلبك {quantity} قطع — خصم 20% مطبّق تلقائياً</span>
          </div>
        )}
        <div className="product-order-row">
          <div className="product-quantity">
            <button onClick={() => updateQuantity(quantity - 1)} aria-label="تقليل"><Minus size={16} /></button>
            <span>{quantity}</span>
            <button onClick={() => updateQuantity(quantity + 1)} aria-label="زيادة"><Plus size={16} /></button>
          </div>
          <button className="product-order-btn" onClick={() => onOrder(product, quantity)}>
            <MessageCircle size={19} />
            <span>اطلب الآن</span>
            <span className="product-order-total">{total} ر.س</span>
          </button>
        </div>
        {hasDiscount && (
          <div className="product-price-breakdown">
            <span>الإجمالي: {subtotal} ر.س</span>
            <span className="discount-line">الخصم: -{discount} ر.س</span>
            <span className="final-line">المطلوب: {total} ر.س</span>
          </div>
        )}
      </div>
    </div>
  );
}

const allHeroImages = products.flatMap((p) => p.images.map((img) => ({ img, name: p.name })));

function App() {
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [notice, setNotice] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % allHeroImages.length);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const heroImage = allHeroImages[heroIndex];

  const addToCart = (product: Product, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [...prev, { product, quantity }];
    });
    setNotice(`تم إضافة ${product.name} للسلة`);
    setTimeout(() => setNotice(''), 2500);
  };

  const updateCartItem = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartHasDiscount = cart.some((item) => item.quantity >= BULK_THRESHOLD);
  const cartDiscount = cart.reduce((sum, item) => {
    if (item.quantity >= BULK_THRESHOLD) {
      return sum + Math.round(item.product.price * item.quantity * BULK_DISCOUNT_RATE);
    }
    return sum;
  }, 0);
  const cartTotal = cartSubtotal - cartDiscount;

  const checkout = () => {
    if (cart.length === 0) return;

    let message = 'السلام عليكم، أريد طلب المنتجات التالية من فهد NFC:\n\n';
    cart.forEach((item) => {
      const hasDisc = item.quantity >= BULK_THRESHOLD;
      const sub = item.product.price * item.quantity;
      const disc = hasDisc ? Math.round(sub * BULK_DISCOUNT_RATE) : 0;
      const total = sub - disc;
      message += `• ${item.product.name}\n  الكمية: ${item.quantity}\n  السعر: ${item.product.price} ر.س`;
      if (hasDisc) {
        message += `\n  الخصم: -${disc} ر.س (20%)`;
      }
      message += `\n  الإجمالي: ${total} ر.س\n\n`;
    });
    message += `الإجمالي الكلي: ${cartTotal} ريال سعودي`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encoded}`, '_blank', 'noopener,noreferrer');

    cart.forEach((item) => {
      const hasDisc = item.quantity >= BULK_THRESHOLD;
      const sub = item.product.price * item.quantity;
      const disc = hasDisc ? Math.round(sub * BULK_DISCOUNT_RATE) : 0;
      supabase.from('nfc_orders').insert({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: item.product.price,
        discount: disc,
        total_price: sub - disc,
      }).then(() => {}).catch(() => {});
    });

    setCart([]);
    setShowCart(false);
    setNotice('تم إرسال طلبك عبر واتساب');
    setTimeout(() => setNotice(''), 4000);
  };

  return (
    <main dir="rtl" className="site-shell">
      <div className="topbar">
        <div className="topbar-inner">
          <span><Sparkles size={14} /> بطاقة واحدة، تأثير كبير</span>
          <span className="topbar-separator" />
          <span>الدفع عند الاستلام</span>
          <span className="topbar-separator" />
          <span><Tag size={13} /> خصم 20% عند طلب 3 قطع</span>
        </div>
      </div>

      <nav className="nav container">
        <a href="#home" className="brand" aria-label="فهد NFC">
          <span className="brand-mark"><Wifi size={19} /></span>
          <span>فهد <b>NFC</b></span>
        </a>
        <div className="nav-right">
          <a className="nav-link" href="#products">المنتجات <ChevronDown size={16} /></a>
          {cart.length > 0 && (
            <button className="cart-btn" onClick={() => setShowCart(true)}>
              <MessageCircle size={18} />
              <span className="cart-count">{cart.length}</span>
            </button>
          )}
        </div>
      </nav>

      <section id="home" className="hero container">
        <div className="hero-copy">
          <div className="eyebrow"><span /> تقنية تخلّي عميلك قريب</div>
          <h1>خلّ تقييمك<br /><em>يتكلم عنك.</em></h1>
          <p className="hero-description">بطاقات فهد NFC بأنواع متعددة تختصر الطريق بين عميلك وتقييمه. لمسة واحدة وتفتح له صفحة التقييم مباشرة.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#products">شوف المنتجات <ChevronDown size={18} /></a>
            <div className="micro-proof"><ShieldCheck size={18} /><span>سهلة الاستخدام<br /><b>جاهزة خلال دقائق</b></span></div>
          </div>
          <div className="rating-row"><span className="rating-stars">★★★★★</span><span>أكثر من مجرد بطاقة</span></div>
        </div>

        <div className="hero-art" aria-label="عرض بطاقات فهد NFC">
          <div className="art-glow" />
          <div className="floating-chip"><Wifi size={17} /><span>اضغط<br />وقيّم</span></div>
          <div className="hero-image-wrap">
            <img key={heroIndex} src={heroImage.img} alt={heroImage.name} className="hero-product-image" />
          </div>
          <div className="hero-dots">
            {allHeroImages.map((_, i) => (
              <span key={i} className={`hero-dot ${i === heroIndex ? 'active' : ''}`} />
            ))}
          </div>
          <div className="art-caption"><span>01</span><i /> بطاقة Google Review</div>
        </div>
      </section>

      <section className="benefits container" aria-label="مميزات المنتجات">
        <div className="benefit"><div className="benefit-icon"><Wifi size={21} /></div><div><b>لمسة واحدة</b><span>بدون تطبيق أو تعقيد</span></div></div>
        <div className="benefit"><div className="benefit-icon"><Star size={21} /></div><div><b>تقييمات أكثر</b><span>خلّ عميلك يشارك تجربته</span></div></div>
        <div className="benefit"><div className="benefit-icon"><Tag size={21} /></div><div><b>خصم تلقائي</b><span>20% عند طلب 3 قطع</span></div></div>
      </section>

      <section className="info-strip container" aria-label="معلومات سريعة">
        <div className="info-card">
          <div className="info-icon"><Wifi size={24} /></div>
          <div className="info-body">
            <b>جاهزة للاستعمال</b>
            <span>البطاقة تأتي مبرمجة ومضبوطة — فقط قرّب الجوال من البطاقة وتفتح صفحة التقييم مباشرة بدون أي إعداد.</span>
          </div>
        </div>
        <div className="info-card">
          <div className="info-icon"><ShieldCheck size={24} /></div>
          <div className="info-body">
            <b>تشتغل مع كل الجوالات</b>
            <span>متوافقة مع جميع الأجهزة الحديثة اللي تدعم تقنية NFC، من آيفون وأندرويد بدون استثناء.</span>
          </div>
        </div>
        <div className="info-card">
          <div className="info-icon"><Sparkles size={24} /></div>
          <div className="info-body">
            <b>تصميم أنيق وعملي</b>
            <span>بطاقة خفيفة ورقيقة بتصميم احترافي، تقدر تحطها على مكتبك أو ترفقها مع كل فاتورة بسهولة.</span>
          </div>
        </div>
      </section>

      <section id="products" className="products-section container">
        <div className="section-heading">
          <span className="section-kicker">المنتجات</span>
          <h2>اختر بطاقتك المناسبة</h2>
          <p>أربعة أنواع من بطاقات فهد NFC، لكل احتياج وميزانية.</p>
        </div>
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onOrder={addToCart} />
          ))}
        </div>
      </section>

      <footer className="footer container">
        <div className="brand"><span className="brand-mark"><Wifi size={17} /></span><span>فهد <b>NFC</b></span></div>
        <span>بطاقة صغيرة. فرق كبير.</span>
        <span>© 2026 فهد NFC</span>
      </footer>

      {showCart && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <h3>سلة الطلبات</h3>
              <button className="cart-close" onClick={() => setShowCart(false)} aria-label="إغلاق"><X size={20} /></button>
            </div>
            <div className="cart-items">
              {cart.length === 0 ? (
                <p className="cart-empty">سلتك فارغة</p>
              ) : (
                cart.map((item) => {
                  const hasDisc = item.quantity >= BULK_THRESHOLD;
                  const sub = item.product.price * item.quantity;
                  const disc = hasDisc ? Math.round(sub * BULK_DISCOUNT_RATE) : 0;
                  const total = sub - disc;
                  return (
                    <div key={item.product.id} className="cart-item">
                      <img src={item.product.images[0]} alt={item.product.name} className="cart-item-img" />
                      <div className="cart-item-info">
                        <b>{item.product.name}</b>
                        <span className="cart-item-price">{item.product.price} ر.س / قطعة</span>
                        {hasDisc && <span className="cart-item-discount"><Tag size={12} /> خصم 20% مطبّق</span>}
                        <div className="cart-item-controls">
                          <button onClick={() => updateCartItem(item.product.id, -1)} aria-label="تقليل"><Minus size={14} /></button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateCartItem(item.product.id, 1)} aria-label="زيادة"><Plus size={14} /></button>
                          <button className="cart-item-remove" onClick={() => removeFromCart(item.product.id)} aria-label="حذف"><X size={14} /></button>
                        </div>
                        <span className="cart-item-total">الإجمالي: {total} ر.س</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="cart-summary">
                  <div className="cart-summary-row"><span>الإجمالي الفرعي</span><span>{cartSubtotal} ر.س</span></div>
                  {cartDiscount > 0 && (
                    <div className="cart-summary-row discount"><span>الخصم (20%)</span><span>-{cartDiscount} ر.س</span></div>
                  )}
                  <div className="cart-summary-row total"><span>المطلوب</span><span>{cartTotal} ر.س</span></div>
                </div>
                <button className="cart-checkout-btn" onClick={checkout}>
                  <MessageCircle size={20} />
                  أرسل الطلب عبر واتساب
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {notice && <div className="floating-notice">{notice}</div>}
    </main>
  );
}

export default App;
