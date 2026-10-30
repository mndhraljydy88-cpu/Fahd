import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Check, ChevronDown, MessageCircle, Minus, Plus, ShieldCheck, Sparkles, Star, Tag, Truck, Wallet, Zap, X } from 'lucide-react';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

const whatsappNumber = '966556648525';
const BULK_THRESHOLD = 3;
const BULK_DISCOUNT_RATE = 0.3;

type Product = {
  id: number;
  name: string;
  price: number;
  images: string[];
  description: string;
  label: string;
};

const products: Product[] = [
  {
    id: 1,
    name: 'ستاند قوقل الذكي',
    price: 69,
    images: ['/prod1a.png', '/prod1b.jpg'],
    description: 'ستاند ذكي يفتح صفحة تقييمك بلمسة جوال — شكل أنيق يزين مكتبك ويخلّ عميلك يقيّم بسهولة.',
    label: 'ستاند تقييم ذكي',
  },
  {
    id: 2,
    name: 'بطاقة قوقل الذكية',
    price: 29,
    images: ['/prod2a.png', '/prod2b.jpg'],
    description: 'شريحة ذكية تفتح صفحة تقييمك بلمسة جوال — خفيفة، عملية، وتخلّ عميلك يقيّم بسهولة.',
    label: 'شريحة تقييم ذكية',
  },
  {
    id: 3,
    name: 'بطاقة واتساب الذكية',
    price: 29,
    images: ['/prod3.jpg'],
    description: 'شريحة ذكية تفتح محادثة واتساب بلمسة جوال — خفيفة، عملية، وتخلّ عميلك يراسلك بسهولة.',
    label: 'شريحة تواصل ذكية',
  },
  {
    id: 4,
    name: 'بطاقة سناب الذكية',
    price: 29,
    images: ['/prod4.jpg'],
    description: 'شريحة ذكية تفتح سنابك بلمسة جوال — خفيفة، عملية، وتخلّ عميلك يضيفك بسهولة.',
    label: 'شريحة تواصل ذكية',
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

  const total = quantity * product.price;
  const qualifiesForDiscount = quantity >= BULK_THRESHOLD;
  const discount = qualifiesForDiscount ? Math.round(total * BULK_DISCOUNT_RATE) : 0;
  const orderTotal = total - discount;

  const updateQuantity = (next: number) => {
    setQuantity(Math.min(99, Math.max(1, next)));
  };

  return (
    <div className="product-card">
      <div className="product-gallery">
        <div className="product-gallery-main">
          <img src={product.images[activeImage]} alt={product.name} />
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
            <span className="product-label">{product.label}</span>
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
          <li><Check size={16} /> ما تحتاج تطبيق أو اشتراك</li>
        </ul>
        <div className="discount-hint">
          <Tag size={14} />
          <span>خصم 30% عند طلب 3 قطع وأكثر على جميع المنتجات</span>
        </div>
        {qualifiesForDiscount && (
          <div className="product-price-breakdown" role="status" aria-live="polite">
            <span>الإجمالي قبل الخصم: {total} ر.س</span>
            <span className="discount-line">تم تفعيل خصم 30%: -{discount} ر.س</span>
            <span className="final-line">الإجمالي بعد الخصم: {orderTotal} ر.س</span>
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
            <span className="product-order-total">{orderTotal} ر.س</span>
          </button>
        </div>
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
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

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
    const nextCartCount = cartCount + quantity;
    setNotice(
      nextCartCount >= BULK_THRESHOLD
        ? 'تم تفعيل خصم 30% على طلبك'
        : `تم إضافة ${product.name} للسلة`,
    );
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
  const cartHasDiscount = cartCount >= BULK_THRESHOLD;
  const cartDiscount = cartHasDiscount ? Math.round(cartSubtotal * BULK_DISCOUNT_RATE) : 0;
  const cartTotal = cartSubtotal - cartDiscount;

  const checkout = () => {
    if (cart.length === 0) return;

    let message = 'السلام عليكم، أريد طلب المنتجات التالية من Tap & Review:\n\n';
    cart.forEach((item) => {
      message += `• ${item.product.name}\n  الكمية: ${item.quantity}\n  السعر: ${item.product.price} ر.س\n  الإجمالي: ${item.product.price * item.quantity} ر.س\n\n`;
    });
    if (cartHasDiscount) {
      message += `الخصم: -${cartDiscount} ر.س (30%)\n`;
    }
    message += `الإجمالي الكلي: ${cartTotal} ريال سعودي`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encoded}`, '_blank', 'noopener,noreferrer');

    cart.forEach((item) => {
      const itemSub = item.product.price * item.quantity;
      const itemDisc = cartHasDiscount ? Math.round(itemSub * BULK_DISCOUNT_RATE) : 0;
      supabase.from('nfc_orders').insert({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: item.product.price,
        discount: itemDisc,
        total_price: itemSub - itemDisc,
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
          <span><Zap size={14} /> يوصلك مبرمج وجاهز</span>
          <span className="topbar-separator" />
          <span><Truck size={13} /> توصيل مجاني لكل جازان</span>
          <span className="topbar-separator" />
          <span><Wallet size={13} /> نقبل الدفع عند الاستلام</span>
        </div>
      </div>

      <nav className="nav container">
        <a href="#home" className="brand" aria-label="فهد NFC - Tap & Review">
          <span className="brand-mark"><Zap size={19} /></span>
          <span className="brand-text">
            <span className="brand-en">تاب آند ريفيو</span>
            <span className="brand-ar">Tap & Review</span>
          </span>
        </a>
        <div className="nav-right">
          <a className="nav-link" href="#products">المنتجات <ChevronDown size={16} /></a>
        </div>
      </nav>

      <section id="home" className="hero container">
        <div className="hero-copy">
          <div className="eyebrow"><span /> نسهل على عميلك</div>
          <h1>خلّ تقييمك<br /><em>يتكلم عنك.</em></h1>
          <p className="hero-description">شرائح Tap & Review بأنواع متعددة تختصر الطريق بين عميلك وتقييمه. لمسة واحدة وتفتح له الصفحة مباشرة.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#products">شوف المنتجات <ChevronDown size={18} /></a>
            <ul className="hero-badges">
              <li><Zap size={14} /> يوصلك مبرمج وجاهز</li>
              <li><Truck size={14} /> توصيل مجاني لكل جازان</li>
              <li><Wallet size={14} /> نقبل الدفع عند الاستلام</li>
            </ul>
          </div>
          <div className="rating-row"><span className="rating-stars">★★★★★</span><span>أكثر من مجرد شريحة</span></div>
        </div>

        <div className="hero-art" aria-label="عرض شرائح Tap & Review">
          <div className="art-glow" />
          <div className="floating-chip"><Zap size={17} /><span>اضغط<br />وقيّم</span></div>
          <div className="hero-image-wrap">
            <img key={heroIndex} src={heroImage.img} alt={heroImage.name} className="hero-product-image" />
          </div>
          <div className="hero-dots">
            {allHeroImages.map((_, i) => (
              <span key={i} className={`hero-dot ${i === heroIndex ? 'active' : ''}`} />
            ))}
          </div>
          <div className="art-caption"><span>01</span><i /> Tap & Review</div>
        </div>
      </section>

      <section className="benefits container" aria-label="مميزات المنتجات">
        <div className="benefit"><div className="benefit-icon"><Zap size={21} /></div><div><b>لمسة واحدة</b><span>بدون تطبيق أو تعقيد</span></div></div>
        <div className="benefit"><div className="benefit-icon"><Star size={21} /></div><div><b>تقييمات أكثر</b><span>خلّ عميلك يشارك تجربته</span></div></div>
        <div className="benefit"><div className="benefit-icon"><Tag size={21} /></div><div><b>خصم تلقائي</b><span>30% عند طلب 3 قطع</span></div></div>
      </section>

      <section className="info-strip container" aria-label="معلومات سريعة">
        <div className="info-card">
          <div className="info-icon"><Zap size={24} /></div>
          <div className="info-body">
            <b>جاهزة للاستعمال</b>
            <span>الشريحة تصلك مبرمجة ومضبوطة — فقط قرّب الجوال وتفتح الصفحة مباشرة بدون أي إعداد.</span>
          </div>
        </div>
        <div className="info-card">
          <div className="info-icon"><ShieldCheck size={24} /></div>
          <div className="info-body">
            <b>جودة وضمان ذهبي</b>
            <span>جودة ممتازة وضمان ذهبي <i>(لا يشمل سوء الاستخدام)</i></span>
          </div>
        </div>
        <div className="info-card">
          <div className="info-icon"><Sparkles size={24} /></div>
          <div className="info-body">
            <b>تشتغل مع كل الجوالات</b>
            <span>متوافقة مع جميع الأجهزة الحديثة اللي تدعم تقنية NFC، من آيفون وأندرويد بدون استثناء.</span>
          </div>
        </div>
      </section>

      <section id="products" className="products-section container">
        <div className="section-heading">
          <span className="section-kicker">المنتجات</span>
          <h2>اختر شريحتك المناسبة</h2>
          <p>أربعة أنواع من شرائح Tap & Review، لكل احتياج وميزانية.</p>
        </div>
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onOrder={addToCart} />
          ))}
        </div>
      </section>

      <footer className="footer container">
        <div className="brand"><span className="brand-mark"><Zap size={17} /></span><span className="brand-text"><span className="brand-en">تاب آند ريفيو</span><span className="brand-ar">Tap & Review</span></span></div>
        <span>شريحة صغيرة. فرق كبير.</span>
        <span>© 2026 Tap & Review</span>
      </footer>

      {cartCount > 0 && (
        <button className="fab-cart" onClick={() => setShowCart(true)} aria-label="سلة المشتريات">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span className="fab-cart-count">{cartCount}</span>
          <span className="fab-cart-total">{cartTotal} ر.س</span>
        </button>
      )}

      {showCart && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <h3>سلة المشتريات</h3>
              <button className="cart-close" onClick={() => setShowCart(false)} aria-label="إغلاق"><X size={20} /></button>
            </div>
            <div className="cart-items">
              {cart.length === 0 ? (
                <p className="cart-empty">سلتك فارغة</p>
              ) : (
                cart.map((item) => {
                  const sub = item.product.price * item.quantity;
                  return (
                    <div key={item.product.id} className="cart-item">
                      <img src={item.product.images[0]} alt={item.product.name} className="cart-item-img" />
                      <div className="cart-item-info">
                        <b>{item.product.name}</b>
                        <span className="cart-item-price">{item.product.price} ر.س / قطعة</span>
                        <div className="cart-item-controls">
                          <button onClick={() => updateCartItem(item.product.id, -1)} aria-label="تقليل"><Minus size={14} /></button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateCartItem(item.product.id, 1)} aria-label="زيادة"><Plus size={14} /></button>
                          <button className="cart-item-remove" onClick={() => removeFromCart(item.product.id)} aria-label="حذف"><X size={14} /></button>
                        </div>
                        <span className="cart-item-total">الإجمالي: {sub} ر.س</span>
                        {cartHasDiscount && <span className="cart-item-discount">بعد الخصم: {Math.round(sub * (1 - BULK_DISCOUNT_RATE))} ر.س</span>}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {cart.length > 0 && (
              <div className="cart-footer">
                <div className="cart-summary">
                  {cartHasDiscount ? (
                    <div className="cart-discount-banner">
                      <Tag size={18} />
                      <div>
                        <strong>الخصم مفعل الآن</strong>
                        <span>طلبت {cartCount} بطاقات — وفّرت {cartDiscount} ر.س</span>
                      </div>
                    </div>
                  ) : (
                    <div className="cart-progress-banner">
                      <Tag size={17} />
                      <span>أضف {BULK_THRESHOLD - cartCount} بطاقات أخرى لتحصل على خصم 30%</span>
                    </div>
                  )}
                  <div className="cart-summary-row"><span>الإجمالي قبل الخصم</span><span>{cartSubtotal} ر.س</span></div>
                  {cartHasDiscount && (
                    <div className="cart-summary-row discount"><span>الخصم (30%)</span><span>-{cartDiscount} ر.س</span></div>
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
