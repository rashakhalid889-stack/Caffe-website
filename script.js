// البيانات الافتراضية للمنتجات بصور حقيقية
const defaultProducts = [
  {
    id: 1,
    name: "إسبريسو مزدوج",
    price: 45,
    category: "hot",
    desc: "استخلاص غني ومركز من حبوب الأرابيكا المحمصة بعناية.",
    image: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "كابتشينو كلاسيك",
    price: 65,
    category: "hot",
    desc: "مزيج متوازن من الإسبريسو والحليب المبخر مع رغوة كريمية كثيفة.",
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "آيس سبانش لاتيه",
    price: 80,
    category: "cold",
    desc: "قهوة مثلجة منعشة مع الحليب المكثف المحلى وإسبريسو طازج.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "كولد برو مخمر",
    price: 75,
    category: "cold",
    desc: "قهوة مستخلصة على البارد لمدة 18 ساعة لنكهة ناعمة ومنخفضة الحموضة.",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "كرواسون بالزبدة الفرنسية",
    price: 55,
    category: "dessert",
    desc: "مخبوز طازج يومياً بطبقات هشة ومقرمشة تذوب في الفم.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "تشيز كيك سان سيباستيان",
    price: 95,
    category: "dessert",
    desc: "تشيز كيك إسباني كريمي مخبوز بدرجة حرارة عالية يقدم مع صوص الشوكولاتة.",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80"
  }
];

// تحميل البيانات من localStorage أو استخدام الافتراضية
let products = JSON.parse(localStorage.getItem("cafe_products")) || defaultProducts;
let cart = JSON.parse(localStorage.getItem("cafe_cart")) || [];
let stats = JSON.parse(localStorage.getItem("cafe_stats")) || { orders: 14, revenue: 1850 };
let currentFilter = "all";

// عناصر DOM
const menuGrid = document.getElementById("menuGrid");
const filterBtns = document.querySelectorAll(".filter-btn");
const cartCount = document.getElementById("cartCount");
const cartItemsContainer = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");

// حفظ المنتجات في التخزين المحلي
function saveProducts() {
  localStorage.setItem("cafe_products", JSON.stringify(products));
}

// عرض القائمة في الصفحة الرئيسية
function renderMenu() {
  const filtered = currentFilter === "all"
    ? products
    : products.filter(p => p.category === currentFilter);

  menuGrid.innerHTML = filtered.map(product => `
    <div class="product-card">
      <img src="${product.image}" alt="${product.name}" onerror="this.src='https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600'" />
      <div class="product-body">
        <div class="product-title-row">
          <h3>${product.name}</h3>
          <span class="price">${product.price} ج.م</span>
        </div>
        <p>${product.desc}</p>
        <button class="add-to-cart-btn" onclick="addToCart(${product.id})">+ أضف إلى السلة</button>
      </div>
    </div>
  `).join("");
}

// فلترة الأقسام
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.category;
    renderMenu();
  });
});

// إدارة السلة
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  updateCartUI();
}

function updateCartUI() {
  localStorage.setItem("cafe_cart", JSON.stringify(cart));
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalItems;
  cartTotalEl.textContent = `${totalPrice} ج.م`;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p style="text-align:center; color:#777; margin-top:30px;">السلة فارغة حالياً</p>`;
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong>
        <div style="font-size:0.85rem; color:#666;">${item.price} ج.م × ${item.qty}</div>
      </div>
      <div class="cart-controls">
        <button onclick="changeQty(${item.id}, -1)">-</button>
        <span>${item.qty}</span>
        <button onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

// إتمام الطلب
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) return alert("السلة فارغة!");
  const orderTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  stats.orders += 1;
  stats.revenue += orderTotal;
  localStorage.setItem("cafe_stats", JSON.stringify(stats));

  cart = [];
  updateCartUI();
  document.getElementById("cartModal").classList.remove("active");
  alert("✅ تم استلام طلبك بنجاح! جاري تحضير قهوتك.");
});

// التحكم في النوافذ (Modals) والقائمة في الموبايل
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});

document.getElementById("cartBtn").addEventListener("click", () => {
  document.getElementById("cartModal").classList.add("active");
});
document.getElementById("closeCartBtn").addEventListener("click", () => {
  document.getElementById("cartModal").classList.remove("active");
});

// ================= لوحة تحكم الأدمن =================
const adminModal = document.getElementById("adminModal");
const adminLoginView = document.getElementById("adminLoginView");
const adminDashboardView = document.getElementById("adminDashboardView");

document.getElementById("openAdminBtn").addEventListener("click", () => {
  adminModal.classList.add("active");
  renderAdminTable();
});

document.getElementById("closeAdminBtn").addEventListener("click", () => {
  adminModal.classList.remove("active");
});

// تسجيل دخول الأدمن
document.getElementById("adminLoginSubmit").addEventListener("click", () => {
  const pass = document.getElementById("adminPasswordInput").value;
  if (pass === "admin123") {
    adminLoginView.classList.add("hidden");
    adminDashboardView.classList.remove("hidden");
    document.getElementById("loginError").textContent = "";
    renderAdminTable();
  } else {
    document.getElementById("loginError").textContent = "كلمة المرور غير صحيحة!";
  }
});

// عرض الإحصائيات وجدول المنتجات للأدمن
function renderAdminTable() {
  document.getElementById("statTotalProducts").textContent = products.length;
  document.getElementById("statTotalOrders").textContent = stats.orders;
  document.getElementById("statTotalRevenue").textContent = `${stats.revenue} ج.م`;

  const categoryNames = {
    hot: "قهوة ساخنة",
    cold: "قهوة باردة",
    dessert: "حلويات ومخبوزات"
  };

  const tbody = document.getElementById("adminProductsTable");
  tbody.innerHTML = products.map(p => `
    <tr>
      <td><img src="${p.image}" alt="${p.name}" /></td>
      <td>${p.name}</td>
      <td>${categoryNames[p.category] || p.category}</td>
      <td>${p.price} ج.م</td>
      <td>
        <button class="action-btn edit-btn" onclick="editProduct(${p.id})">تعديل</button>
        <button class="action-btn delete-btn" onclick="deleteProduct(${p.id})">حذف</button>
      </td>
    </tr>
  `).join("");
}

// إضافة أو تعديل منتج
const productForm = document.getElementById("productForm");
productForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("editProductId").value;
  const newProductData = {
    name: document.getElementById("prodName").value,
    price: Number(document.getElementById("prodPrice").value),
    category: document.getElementById("prodCategory").value,
    image: document.getElementById("prodImage").value,
    desc: document.getElementById("prodDesc").value
  };

  if (editId) {
    const index = products.findIndex(p => p.id === Number(editId));
    products[index] = { id: Number(editId), ...newProductData };
    resetAdminForm();
  } else {
    const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
    products.push({ id: newId, ...newProductData });
    productForm.reset();
  }

  saveProducts();
  renderMenu();
  renderAdminTable();
});

// تعبئة النموذج للتعديل
function editProduct(id) {
  const p = products.find(item => item.id === id);
  if (!p) return;
  document.getElementById("formTitle").textContent = "تعديل المنتج";
  document.getElementById("editProductId").value = p.id;
  document.getElementById("prodName").value = p.name;
  document.getElementById("prodPrice").value = p.price;
  document.getElementById("prodCategory").value = p.category;
  document.getElementById("prodImage").value = p.image;
  document.getElementById("prodDesc").value = p.desc;
  document.getElementById("saveProdBtn").textContent = "تحديث المنتج";
  document.getElementById("cancelEditBtn").classList.remove("hidden");
}

function resetAdminForm() {
  productForm.reset();
  document.getElementById("editProductId").value = "";
  document.getElementById("formTitle").textContent = "إضافة منتج جديد";
  document.getElementById("saveProdBtn").textContent = "حفظ المنتج";
  document.getElementById("cancelEditBtn").classList.add("hidden");
}

document.getElementById("cancelEditBtn").addEventListener("click", resetAdminForm);

// حذف منتج
function deleteProduct(id) {
  if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
  products = products.filter(p => p.id !== id);
  saveProducts();
  renderMenu();
  renderAdminTable();
}

// التشغيل الأولي
renderMenu();
updateCartUI();