
// List of cafes - read from localStorage or use default data
let cafes = JSON.parse(localStorage.getItem('cafenets')) || [
    {
        id: 1,
        name: "کافی‌نت نور",
        address: "تهران، میدان انقلاب، خیابان کارگر شمالی",
        phone: "021-66778899",
        hours: "۸ صبح تا ۱۱ شب",
        price: 5000,
        services: ["پرینت رنگی", "پرینت سیاه‌وسفید", "اسکن", "اینترنت"],
        rating: 4.5,
        orders: 42
    },
    {
        id: 2,
        name: "نت‌کافی پاسارگاد",
        address: "تهران، سعادت آباد، بلوار پاکنژاد",
        phone: "021-22334455",
        hours: "۲۴ ساعته",
        price: 7000,
        services: ["پرینت رنگی", "اسکن", "کپی", "فکس", "بازی آنلاین"],
        rating: 4.8,
        orders: 87
    }
];

// Shopping cart
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Currently selected cafe ID for ordering
let currentCafeId = null;

// Current section name (for navigation management)
let currentSection = 'home';
 

function showSection(sectionId) {
    currentSection = sectionId;

    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Deactivate all nav links (top and bottom)
    document.querySelectorAll('.nav-link, .mobile-nav-item').forEach(link => {
        link.classList.remove('active');
    });

    // Show the target section
    document.getElementById(sectionId).classList.add('active');

    // Activate corresponding link in bottom nav (mobile)
    const navItems = document.querySelectorAll('.mobile-nav-item');
    const sectionIndex = ['home', 'order', 'register', 'admin'].indexOf(sectionId);
    if (navItems[sectionIndex]) {
        navItems[sectionIndex].classList.add('active');
    }

    // Activate corresponding link in top nav (desktop)
    document.querySelectorAll('.nav-link').forEach(link => {
        const span = link.querySelector('span');
        if (span && span.textContent === getSectionName(sectionId)) {
            link.classList.add('active');
        }
    });

    // Close cart sidebar and modal if open
    document.getElementById('cart-sidebar').classList.remove('active');
    document.getElementById('service-modal').classList.remove('active');

    // Load dynamic content for specific sections
    if (sectionId === 'home') loadHomePage();
    if (sectionId === 'order') loadOrderPage();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


function getSectionName(sectionId) {
    const names = {
        'home': 'صفحه اصلی',
        'order': 'سفارش',
        'register': 'ثبت کافی‌نت',
        'admin': 'مدیریت'
    };
    return names[sectionId] || '';
}




// Load the list of cafes on the home page (with skeleton effect)

function loadHomePage() {
    const container = document.getElementById('cafes-list');
    container.innerHTML = '';

    // Show loading skeletons
    for (let i = 0; i < 4; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'cafe-card skeleton';
        skeleton.style.height = '200px';
        container.appendChild(skeleton);
    }

    // Actual load with delay (simulate network request)
    setTimeout(() => {
        container.innerHTML = '';

        if (cafes.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; grid-column: 1/-1; padding: 3rem; color: var(--gray);">
                    <i class="fas fa-store-slash" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <p>هنوز کافی‌نتی ثبت نشده است</p>
                    <button class="btn btn-primary" onclick="showSection('register')" style="margin-top: 1rem;">
                        اولین کافی‌نت را ثبت کنید
                    </button>
                </div>
            `;
            return;
        }

        // Build a card for each cafe
        cafes.forEach(cafe => {
            const cafeCard = document.createElement('div');
            cafeCard.className = 'cafe-card';
            cafeCard.innerHTML = `
                <div class="cafe-header">
                    <h3 style="font-size: 1.1rem;">${cafe.name}</h3>
                    <div class="cafe-rating">${cafe.rating} ★</div>
                </div>
                <div class="cafe-body">
                    <p><i class="fas fa-map-marker-alt"></i> ${cafe.address}</p>
                    <p><i class="fas fa-clock"></i> ${cafe.hours}</p>
                    <p><i class="fas fa-phone"></i> ${cafe.phone}</p>
                    <div class="cafe-services">
                        ${cafe.services.slice(0, 3).map(service => 
                            `<span class="service-tag">${service}</span>`
                        ).join('')}
                        ${cafe.services.length > 3 ? 
                            `<span class="service-tag">+${cafe.services.length - 3}</span>` : ''
                        }
                    </div>
                </div>
                <div class="cafe-footer">
                    <span style="font-size: 0.9rem;">از ${cafe.price.toLocaleString()} تومان</span>
                    <button class="btn btn-primary" onclick="selectCafe(${cafe.id})">
                        <i class="fas fa-cart-plus"></i> سفارش
                    </button>
                </div>
            `;
            container.appendChild(cafeCard);
        });
    }, 500);

    updateCartCount();
}




 // Load the order page (display all cafes in search results)

function loadOrderPage() {
    const container = document.getElementById('search-results');
    container.innerHTML = '';

    // Loading skeletons
    for (let i = 0; i < 3; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'cafe-card skeleton';
        skeleton.style.height = '180px';
        container.appendChild(skeleton);
    }

    setTimeout(() => {
        container.innerHTML = '';
        if (cafes.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--gray);">
                    <i class="fas fa-search" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                    <p>کافی‌نتی یافت نشد</p>
                </div>
            `;
            return;
        }

        cafes.forEach(cafe => {
            container.appendChild(createCafeCard(cafe));
        });
    }, 500);
}


 // Search cafes based on location and selected services

function searchCafes() {
    const searchTerm = document.getElementById('location-search').value.toLowerCase();
    const checkboxes = document.querySelectorAll('#order input[type="checkbox"]:checked');
    const selectedServices = Array.from(checkboxes).map(cb => cb.value);

    const container = document.getElementById('search-results');
    container.innerHTML = '';

    const filteredCafes = cafes.filter(cafe => {
        const locationMatch = cafe.address.toLowerCase().includes(searchTerm) ||
                              cafe.name.toLowerCase().includes(searchTerm);
        const serviceMatch = selectedServices.length === 0 ||
            selectedServices.every(service => cafe.services.includes(service));
        return locationMatch && serviceMatch;
    });

    if (filteredCafes.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: var(--gray);">
                <i class="fas fa-search" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                <p>کافی‌نتی با این مشخصات یافت نشد</p>
                <button class="btn btn-secondary" onclick="clearSearch()" style="margin-top: 1rem;">
                    حذف فیلترها
                </button>
            </div>
        `;
        return;
    }

    filteredCafes.forEach(cafe => {
        container.appendChild(createCafeCard(cafe));
    });
}


 // Clear all search filters

function clearSearch() {
    document.getElementById('location-search').value = '';
    document.querySelectorAll('#order input[type="checkbox"]').forEach(cb => cb.checked = true);
    searchCafes();
}


function createCafeCard(cafe) {
    const div = document.createElement('div');
    div.className = 'cafe-card';
    div.innerHTML = `
        <div class="cafe-header">
            <h3 style="font-size: 1.1rem;">${cafe.name}</h3>
            <div class="cafe-rating">${cafe.rating} ★</div>
        </div>
        <div class="cafe-body">
            <p><i class="fas fa-map-marker-alt"></i> ${cafe.address}</p>
            <p><i class="fas fa-clock"></i> ${cafe.hours}</p>
            <div class="cafe-services">
                ${cafe.services.slice(0, 4).map(service => 
                    `<span class="service-tag">${service}</span>`
                ).join('')}
            </div>
        </div>
        <div class="cafe-footer">
            <span style="font-size: 0.9rem;">از ${cafe.price.toLocaleString()} تومان</span>
            <button class="btn btn-primary" onclick="selectCafe(${cafe.id})">
                <i class="fas fa-cart-plus"></i> انتخاب
            </button>
        </div>
    `;
    return div;
}


function selectCafe(cafeId) {
    currentCafeId = cafeId;
    const cafe = cafes.find(c => c.id === cafeId);

    if (window.innerWidth <= 768) {
        // Mobile: show modal
        showServiceModal(cafe);
    } else {
        // Desktop: show service buttons in notification (poor UX)
        const serviceList = cafe.services.map(service => 
            `<button class="btn btn-secondary" onclick="addToCart('${service}', ${cafeId}, ${cafe.price})" 
             style="margin: 0.3rem; padding: 0.5rem 1rem; font-size: 0.9rem;">
                <i class="fas fa-plus"></i> ${service} (${cafe.price.toLocaleString()} تومان)
            </button>`
        ).join('');
        showNotification(`خدمات ${cafe.name}:`, 3000);
        setTimeout(() => {
            showNotification(serviceList, 8000, true);
        }, 100);
    }
}


function showServiceModal(cafe) {
    document.getElementById('modal-title').textContent = `خدمات ${cafe.name}`;

    const modalServices = document.getElementById('modal-services');
    modalServices.innerHTML = cafe.services.map(service => `
        <button class="btn btn-secondary" onclick="addToCartFromModal('${service}', ${cafe.id}, ${cafe.price})" 
                style="padding: 1rem; text-align: center; border-radius: 10px;">
            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">
                ${getServiceIcon(service)}
            </div>
            <div style="font-size: 0.85rem; margin-bottom: 0.3rem;">${service}</div>
            <div style="font-size: 0.8rem; color: var(--primary);">
                ${cafe.price.toLocaleString()} تومان
            </div>
        </button>
    `).join('');

    document.getElementById('service-modal').classList.add('active');
}


function getServiceIcon(service) {
    const icons = {
        'پرینت رنگی': '🖨️',
        'پرینت سیاه‌وسفید': '🖨️',
        'اسکن': '📄',
        'کپی': '📋',
        'فکس': '📠',
        'اینترنت': '🌐',
        'بازی آنلاین': '🎮'
    };
    return icons[service] || '📱';
}


function addToCartFromModal(service, cafeId, price) {
    addToCart(service, cafeId, price);
    closeModal();
}


function closeModal(event) {
    if (event && event.target.id === 'service-modal') {
        document.getElementById('service-modal').classList.remove('active');
    } else if (!event) {
        document.getElementById('service-modal').classList.remove('active');
    }
}


function addToCart(service, cafeId, price) {
    const cafe = cafes.find(c => c.id === cafeId);

    // Check if the same item already exists in cart
    const existingIndex = cart.findIndex(item => 
        item.service === service && item.cafeId === cafeId
    );

    if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
    } else {
        cart.push({
            id: Date.now(),
            service,
            cafeId,
            cafeName: cafe.name,
            price,
            quantity: 1,
            timestamp: new Date().toLocaleTimeString('fa-IR')
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();

    // Vibrate on mobile
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }

    showNotification(`"${service}" به سبد خرید اضافه شد`);
}



 // Toggle the cart sidebar visibility
 
function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    sidebar.classList.toggle('active');
    if (sidebar.classList.contains('active')) {
        updateCartDisplay();
        document.getElementById('service-modal').classList.remove('active');
    }
}


// Update the cart items display

function updateCartDisplay() {
    const container = document.getElementById('cart-items');
    const totalPrice = document.getElementById('cart-total-price');

    if (cart.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: var(--gray);">
                <i class="fas fa-shopping-basket" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                <p>سبد خرید شما خالی است</p>
            </div>
        `;
        totalPrice.textContent = '0';
        return;
    }

    let itemsHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity;
        itemsHTML += `
            <div class="cart-item">
                <div style="flex: 1;">
                    <div style="font-weight: bold; font-size: 0.95rem;">${item.service}</div>
                    <div style="font-size: 0.8rem; color: var(--gray); margin-top: 3px;">
                        ${item.cafeName}
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px; margin-top: 8px;">
                        <button onclick="updateQuantity(${index}, -1)" 
                                style="width: 30px; height: 30px; border-radius: 50%; border: 1px solid var(--gray); background: white; font-size: 1.2rem;">
                            −
                        </button>
                        <span style="font-weight: bold;">${item.quantity}</span>
                        <button onclick="updateQuantity(${index}, 1)" 
                                style="width: 30px; height: 30px; border-radius: 50%; border: 1px solid var(--gray); background: white; font-size: 1.2rem;">
                            +
                        </button>
                    </div>
                </div>
                <div style="text-align: left; min-width: 80px;">
                    <div style="font-weight: bold; color: var(--primary);">
                        ${(item.price * item.quantity).toLocaleString()} تومان
                    </div>
                    <button onclick="removeFromCart(${index})" 
                            style="background: none; border: none; color: var(--danger); cursor: pointer; margin-top: 8px; padding: 5px;">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        `;
    });

    container.innerHTML = itemsHTML;
    totalPrice.textContent = total.toLocaleString();
}


function updateQuantity(index, change) {
    if (cart[index].quantity + change < 1) {
        removeFromCart(index);
        return;
    }

    cart[index].quantity += change;
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
}


function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
    showNotification('آیتم از سبد خرید حذف شد');
}


// Update the cart item count badge
 
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count-desktop').textContent = count;
    document.getElementById('cart-count-mobile').textContent = count;
}




// Checkout and finalize the order

function checkout() {
    if (cart.length === 0) {
        showNotification('سبد خرید خالی است');
        return;
    }

    // Confirmation on mobile
    if (window.innerWidth <= 768 && 
        !confirm(`آیا از ثبت سفارش به مبلغ ${document.getElementById('cart-total-price').textContent} تومان اطمینان دارید؟`)) {
        return;
    }

    // Save orders to localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    cart.forEach(item => {
        orders.push({
            id: Date.now() + Math.random(),
            ...item,
            completed: false
        });
    });

    localStorage.setItem('orders', JSON.stringify(orders));

    // Success vibration
    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
    }

    // Clear the cart
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));

    updateCartCount();
    updateCartDisplay();
    toggleCart();

    const orderCode = Date.now().toString().slice(-6);
    showNotification(`سفارش شما با موفقیت ثبت شد! کد پیگیری: ${orderCode}`);

    // Return to home page after 3 seconds
    setTimeout(() => {
        showSection('home');
    }, 3000);
}




 // Load orders for a specific cafe (based on entered ID)

function loadCafeOrders() {
    const cafeId = parseInt(document.getElementById('admin-cafe-id').value);
    if (!cafeId) {
        showNotification('لطفاً شناسه کافی‌نت را وارد کنید');
        return;
    }

    const cafe = cafes.find(c => c.id === cafeId);
    if (!cafe) {
        showNotification('کافی‌نت با این شناسه یافت نشد');
        return;
    }

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const cafeOrders = orders.filter(order => order.cafeId === cafeId);

    const container = document.getElementById('admin-orders');

    if (cafeOrders.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: var(--gray);">
                <i class="fas fa-clipboard-list" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                <p>هیچ سفارشی برای این کافی‌نت ثبت نشده است</p>
            </div>
        `;
        return;
    }

    let ordersHTML = '';
    cafeOrders.forEach(order => {
        ordersHTML += `
            <div class="order-card ${order.completed ? 'completed' : ''}">
                <h4 style="font-size: 1.1rem;">سفارش #${order.id.toString().slice(-6)}</h4>
                <p style="margin: 0.5rem 0;"><strong>خدمات:</strong> ${order.service}</p>
                <p style="margin: 0.5rem 0;"><strong>مبلغ:</strong> ${order.price.toLocaleString()} تومان</p>
                <p style="margin: 0.5rem 0;"><strong>زمان:</strong> ${order.timestamp}</p>
                <div class="order-actions">
                    ${!order.completed ? `
                        <button class="btn btn-success" onclick="completeOrder(${order.id})" style="flex: 1;">
                            <i class="fas fa-check"></i> تکمیل شد
                        </button>
                    ` : `
                        <span style="color: var(--success); flex: 1; text-align: center;">
                            <i class="fas fa-check-circle"></i> تکمیل شده
                        </span>
                    `}
                    <button class="btn btn-secondary" onclick="contactCustomer(${order.id})" style="flex: 1;">
                        <i class="fas fa-phone"></i> تماس با مشتری
                    </button>
                </div>
            </div>
        `;
    });

    container.innerHTML = ordersHTML;
}


function completeOrder(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex !== -1) {
        orders[orderIndex].completed = true;
        localStorage.setItem('orders', JSON.stringify(orders));

        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }

        showNotification('سفارش به عنوان تکمیل شده علامت‌گذاری شد');
        loadCafeOrders(); // Refresh the list
    }
}


function contactCustomer(orderId) {
    showNotification('سیستم تماس در نسخه نمایشی فعال نیست');
    if (window.innerWidth <= 768) {
        setTimeout(() => {
            if (confirm('آیا می‌خواهید شماره مشتری را ببینید؟')) {
                showNotification('شماره مشتری: ۰۹۱۲۳۴۵۶۷۸۹');
            }
        }, 300);
    }
}



function showNotification(message, duration = 3000, isHTML = false) {
    const notification = document.getElementById('notification');

    if (isHTML) {
        notification.innerHTML = message;
    } else {
        notification.textContent = message;
    }

    notification.style.display = 'block';

    setTimeout(() => {
        notification.style.display = 'none';
    }, duration);
}


document.getElementById('cafe-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const serviceCheckboxes = document.querySelectorAll('input[name="services"]:checked');
    const services = Array.from(serviceCheckboxes).map(cb => cb.value);

    const newCafe = {
        id: Date.now(),
        name: document.getElementById('cafe-name').value,
        address: document.getElementById('cafe-address').value,
        phone: document.getElementById('cafe-phone').value,
        hours: document.getElementById('cafe-hours').value,
        price: parseInt(document.getElementById('cafe-price').value),
        services: services,
        rating: 5.0,
        orders: 0
    };

    cafes.push(newCafe);
    localStorage.setItem('cafenets', JSON.stringify(cafes));

    if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
    }

    showNotification(`کافی‌نت "${newCafe.name}" با موفقیت ثبت شد`);
    this.reset();

    setTimeout(() => {
        showSection('home');
        loadHomePage();
    }, 1500);
});



document.addEventListener('DOMContentLoaded', function() {
    // Ensure sample data is stored in localStorage on first run
    if (!localStorage.getItem('cafenets')) {
        localStorage.setItem('cafenets', JSON.stringify(cafes));
    } else {
        cafes = JSON.parse(localStorage.getItem('cafenets'));
    }

    // Load home page
    loadHomePage();
    updateCartCount();

    // UX improvement for mobile: prevent zoom on input focus
    if (window.innerWidth <= 768) {
        document.querySelectorAll('input, textarea').forEach(el => {
            el.addEventListener('focus', function() {
                window.scrollTo(0, this.offsetTop - 100);
            });
        });
    }
});