// ========================================
// NOVA OMS - Main JavaScript
// Version: 2.1 (Updated with Order Details & Customers)
// ========================================

'use strict';

// Global Variables
let currentOrder = null;
let allOrders = [];
let currentFilter = 'all';

// ========================================
// Navigation Functions
// ========================================
function navigateTo(page) {
    document.body.style.opacity = '0';
    setTimeout(() => {
        window.location.href = page;
    }, 200);
}

// Navigate to order details
function viewOrderDetails(orderId) {
    window.location.href = `order-details.html?id=${orderId}`;
}

// ========================================
// Page Load Animations
// ========================================
window.addEventListener('DOMContentLoaded', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease';

    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);

    initializePage();
});

// ========================================
// Initialize Page Functions
// ========================================
function initializePage() {
    const currentPage = getCurrentPage();

    switch(currentPage) {
        case 'index':
            initializeHomePage();
            break;
        case 'new-order':
            initializeNewOrderPage();
            break;
        case 'update-order':
            initializeUpdateOrderPage();
            break;
        case 'dashboard':
            initializeDashboardPage();
            break;
        case 'order-details':
            // Handled inline in order-details.html
            break;
        case 'customers':
            // Handled inline in customers.html
            break;
    }
}

function getCurrentPage() {
    const path = window.location.pathname;
    const page = path.split('/').pop().replace('.html', '') || 'index';
    return page;
}

// ========================================
// Home Page Functions
// ========================================
function initializeHomePage() {
    console.log('Home page initialized');

    const cards = document.querySelectorAll('.action-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });
}

// ========================================
// Populate Select Options
// ========================================
function populateSelect(elementId, options) {
    const select = document.getElementById(elementId);
    if (!select) return;

    // Clear existing options except first
    while (select.options.length > 1) {
        select.remove(1);
    }

    options.forEach(option => {
        const opt = document.createElement('option');
        opt.value = option;
        opt.textContent = option;
        select.appendChild(opt);
    });
}

// ========================================
// New Order Page Functions
// ========================================
function initializeNewOrderPage() {
    console.log('New Order page initialized');

    // Populate selects from CONFIG
    populateSelect('governorate', CONFIG.GOVERNORATES);
    populateSelect('shippingCompany', CONFIG.SHIPPING_COMPANIES);
    populateSelect('paymentMethod', CONFIG.PAYMENT_METHODS);
    populateSelect('orderSource', CONFIG.ORDER_SOURCES);

    const form = document.getElementById('newOrderForm');

    if (form) {
        form.addEventListener('submit', handleNewOrderSubmit);

        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', validateInput);
            input.addEventListener('input', clearValidationError);
        });

        const phoneInput = document.getElementById('customerPhone');
        if (phoneInput) {
            phoneInput.addEventListener('input', formatPhoneNumber);
        }

        const priceInput = document.getElementById('price');
        if (priceInput) {
            priceInput.addEventListener('blur', formatPrice);
        }
    }
}

// ========================================
// Handle New Order Submit
// ========================================
async function handleNewOrderSubmit(e) {
    e.preventDefault();

    const form = e.target;
    if (!validateForm(form)) return;

    const submitBtn = document.getElementById('submitBtn');
    const oldText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>جارى الحفظ...</span>';

    const formData = getFormData(form);

    try {
        const result = await firebaseDB.saveOrder(formData);

        if (result.success) {
            const id = document.getElementById('generatedOrderId');
            if (id) {
                id.innerText = 'رقم الأوردر: ' + result.orderId;
            }
            showSuccessModal();
        } else {
            alert(result.error || 'حدث خطأ أثناء الحفظ');
        }

    } catch (err) {
        console.error('Error:', err);
        alert('خطأ: ' + err.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = oldText;
    }
}

function getFormData(form) {
    const data = {};

    data.customerName = document.getElementById('customerName')?.value?.trim() || '';
    data.customerPhone = document.getElementById('customerPhone')?.value?.trim() || '';
    data.governorate = document.getElementById('governorate')?.value || '';
    data.address = document.getElementById('address')?.value?.trim() || '';
    data.product = document.getElementById('product')?.value?.trim() || '';
    data.quantity = document.getElementById('quantity')?.value || '1';
    data.price = document.getElementById('price')?.value || '0';
    data.shippingCompany = document.getElementById('shippingCompany')?.value || '';
    data.paymentMethod = document.getElementById('paymentMethod')?.value || '';
    data.orderSource = document.getElementById('orderSource')?.value || '';
    data.notes = document.getElementById('notes')?.value?.trim() || '';
    data.timestamp = new Date().toISOString();
    data.status = 'جديد';

    return data;
}

// ========================================
// Validation Functions
// ========================================
function validateForm(form) {
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');

    requiredFields.forEach(field => {
        if (!validateInput({ target: field })) {
            isValid = false;
        }
    });

    return isValid;
}

function validateInput(e) {
    const input = e.target;
    const value = input.value.trim();

    if (input.hasAttribute('required') && !value) {
        showValidationError(input);
        return false;
    }

    if (input.id === 'customerPhone' && value) {
        if (!isValidPhone(value)) {
            showValidationError(input, 'رقم التليفون غير صحيح');
            return false;
        }
    }

    if (input.id === 'price' && value) {
        if (parseFloat(value) <= 0) {
            showValidationError(input, 'السعر يجب أن يكون أكبر من صفر');
            return false;
        }
    }

    if (input.id === 'quantity' && value) {
        if (parseInt(value) <= 0) {
            showValidationError(input, 'الكمية يجب أن تكون أكبر من صفر');
            return false;
        }
    }

    clearValidationError(e);
    return true;
}

function isValidPhone(phone) {
    const phoneRegex = /^(010|011|012|015)\d{8}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

function showValidationError(input, message = null) {
    input.classList.add('is-invalid');

    if (message) {
        const feedback = input.parentElement.querySelector('.invalid-feedback');
        if (feedback) {
            feedback.textContent = message;
        }
    }
}

function clearValidationError(e) {
    const input = e.target;
    input.classList.remove('is-invalid');
}

function formatPhoneNumber(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) {
        value = value.substr(0, 11);
    }
    e.target.value = value;
}

function formatPrice(e) {
    const value = parseFloat(e.target.value);
    if (!isNaN(value)) {
        e.target.value = value.toFixed(2);
    }
}

function showSuccessModal() {
    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
}

function closeModalAndReset() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('successModal'));
    modal.hide();

    const form = document.getElementById('newOrderForm');
    if (form) {
        form.reset();
        form.querySelectorAll('.is-invalid').forEach(input => {
            input.classList.remove('is-invalid');
        });
    }
}

// ========================================
// Update Order Page Functions
// ========================================
function initializeUpdateOrderPage() {
    console.log('Update Order page initialized');

    // Populate status select
    populateSelect('newStatus', CONFIG.ORDER_STATUS);

    const updateForm = document.getElementById('updateStatusForm');

    const searchInputs = document.querySelectorAll('#searchOrderId, #searchPhone');
    searchInputs.forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchOrder();
            }
        });
    });

    if (updateForm) {
        updateForm.addEventListener('submit', handleUpdateStatus);
    }
}

// ========================================
// Search Order
// ========================================
async function searchOrder() {
    const orderId = document.getElementById('searchOrderId')?.value.trim();
    const phone = document.getElementById('searchPhone')?.value.trim();

    if (!orderId && !phone) {
        alert('من فضلك أدخل رقم الأوردر أو رقم الموبايل');
        return;
    }

    showLoading();

    try {
        const result = await firebaseDB.searchOrder(orderId, phone);

        if (result.success && result.order) {
            displayOrderDetails(result.order);
        } else {
            showNoResults();
            if (result.message) {
                alert(result.message);
            }
        }

    } catch (err) {
        console.error('Search Error:', err);
        alert('تعذر الاتصال بالخادم');
        showNoResults();
    } finally {
        hideLoading();
    }
}

// ========================================
// Display Order Details (Update Page)
// ========================================
function displayOrderDetails(order) {
    console.log('displayOrderDetails received:', order);

    currentOrder = {
        docId: order.docId || order.id || '',
        orderId: order.orderId || order.orderID || order.id || '',
        orderDate: order.createdAt ? new Date(order.createdAt.toDate()).toLocaleDateString('ar-EG') : '',
        customerName: order.customerName || '',
        phone: order.customerPhone || '',
        governorate: order.governorate || '',
        address: order.address || '',
        product: order.product || '',
        quantity: order.quantity || '',
        price: order.price || '',
        shipping: order.shippingCompany || '',
        payment: order.paymentMethod || '',
        source: order.orderSource || '',
        status: order.status || 'جديد',
        notes: order.notes || ''
    };

    console.log('currentOrder set to:', currentOrder);

    document.getElementById('noResults').style.display = 'none';

    document.getElementById('displayOrderId').textContent = currentOrder.orderId || '-';
    document.getElementById('displayOrderDate').textContent = currentOrder.orderDate || '-';
    document.getElementById('displayCustomerName').textContent = currentOrder.customerName || '-';
    document.getElementById('displayPhone').textContent = currentOrder.phone || '-';
    document.getElementById('displayProduct').textContent = currentOrder.product || '-';
    document.getElementById('displayPrice').textContent = currentOrder.price || '-';
    document.getElementById('displayAddress').textContent = currentOrder.address || '-';
    document.getElementById('displayShipping').textContent = currentOrder.shipping || '-';
    document.getElementById('displayPayment').textContent = currentOrder.payment || '-';

    const statusBadge = document.getElementById('currentStatusBadge');
    statusBadge.textContent = currentOrder.status || 'جديد';
    statusBadge.className = 'status-badge ' + getStatusClass(currentOrder.status || 'جديد');

    const orderCard = document.getElementById('orderDetailsCard');
    orderCard.style.display = 'block';

    setTimeout(() => {
        orderCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

function getStatusClass(status) {
    const statusMap = {
        'جديد': 'status-new',
        'جارى المراجعة': 'status-reviewing',
        'جارى التجهيز': 'status-preparing',
        'تم الشحن': 'status-shipped',
        'تم التسليم': 'status-delivered',
        'ملغى': 'status-cancelled',
        'مرتجع': 'status-returned'
    };

    return statusMap[status] || '';
}

// ========================================
// Handle Update Status
// ========================================
async function handleUpdateStatus(e) {
    e.preventDefault();

    const newStatus = document.getElementById('newStatus')?.value;

    console.log('=== UPDATE DEBUG START ===');
    console.log('newStatus:', newStatus);
    console.log('currentOrder:', currentOrder);

    if (!newStatus) {
        alert('من فضلك اختر الحالة الجديدة');
        return;
    }

    if (!currentOrder) {
        alert('لم يتم اختيار أوردر');
        console.error('currentOrder is null!');
        return;
    }

    const docId = currentOrder.docId;
    console.log('docId:', docId);

    if (!docId) {
        alert('رقم الأوردر غير موجود');
        console.error('docId is empty!', currentOrder);
        return;
    }

    try {
        const result = await firebaseDB.updateOrderStatus(docId, newStatus);
        console.log('Update Result:', result);

        if (result.success) {
            currentOrder.status = newStatus;

            const statusBadge = document.getElementById('currentStatusBadge');
            statusBadge.textContent = newStatus;
            statusBadge.className = 'status-badge ' + getStatusClass(newStatus);

            showUpdateSuccessModal();
            document.getElementById('updateStatusForm').reset();
        } else {
            alert('خطأ: ' + (result.error || 'حدث خطأ أثناء التحديث'));
        }

    } catch (err) {
        console.error('Update Error:', err);
        alert('تعذر الاتصال بالخادم: ' + err.message);
    }
    console.log('=== UPDATE DEBUG END ===');
}

function showUpdateSuccessModal() {
    const modal = new bootstrap.Modal(document.getElementById('updateSuccessModal'));
    modal.show();
}

function showLoading() {
    document.getElementById('loadingSpinner').style.display = 'block';
    document.getElementById('orderDetailsCard').style.display = 'none';
    document.getElementById('noResults').style.display = 'none';
}

function hideLoading() {
    document.getElementById('loadingSpinner').style.display = 'none';
}

function showNoResults() {
    document.getElementById('noResults').style.display = 'block';
    document.getElementById('orderDetailsCard').style.display = 'none';
}

// ========================================
// Dashboard Page Functions
// ========================================
async function initializeDashboardPage() {
    console.log('Dashboard page initialized');

    await loadDashboardData();

    // Real-time updates
    firebaseDB.listenToOrders((orders) => {
        allOrders = orders;
        updateDashboardStats(orders);
        renderOrdersTable(orders);
    });
}

async function loadDashboardData() {
    try {
        const result = await firebaseDB.getAllOrders();

        if (result.success) {
            allOrders = result.orders;
            updateDashboardStats(result.orders);
            renderOrdersTable(result.orders);
        } else {
            console.error('Error loading dashboard:', result.error);
        }
    } catch (err) {
        console.error('Dashboard Error:', err);
    }
}

function updateDashboardStats(orders) {
    const total = orders.length;
    const today = new Date().toDateString();
    const todayOrders = orders.filter(o => {
        const orderDate = o.createdAt ? new Date(o.createdAt.toDate()).toDateString() : '';
        return orderDate === today;
    }).length;

    const revenue = orders.reduce((sum, o) => sum + (parseFloat(o.price) || 0), 0);
    const cancelled = orders.filter(o => o.status === 'ملغى').length;
    const shipped = orders.filter(o => o.status === 'تم الشحن').length;
    const delivered = orders.filter(o => o.status === 'تم التسليم').length;

    document.getElementById('totalOrders').textContent = total;
    document.getElementById('todayOrders').textContent = todayOrders;
    document.getElementById('totalRevenue').textContent = revenue.toLocaleString('ar-EG');
    document.getElementById('cancelledOrders').textContent = cancelled;
    document.getElementById('shippedOrders').textContent = shipped;
    document.getElementById('deliveredOrders').textContent = delivered;
}

function renderOrdersTable(orders) {
    const tbody = document.getElementById('ordersTableBody');
    const noResults = document.getElementById('noTableResults');

    if (!tbody) return;

    // Filter orders
    let filteredOrders = orders;
    if (currentFilter !== 'all') {
        filteredOrders = orders.filter(o => o.status === currentFilter);
    }

    // Search filter
    const searchTerm = document.getElementById('searchTable')?.value?.toLowerCase() || '';
    if (searchTerm) {
        filteredOrders = filteredOrders.filter(o => 
            (o.orderId || '').toLowerCase().includes(searchTerm) ||
            (o.customerName || '').toLowerCase().includes(searchTerm) ||
            (o.product || '').toLowerCase().includes(searchTerm) ||
            (o.customerPhone || '').includes(searchTerm)
        );
    }

    if (filteredOrders.length === 0) {
        tbody.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }

    noResults.style.display = 'none';

    tbody.innerHTML = filteredOrders.map(order => {
        const date = order.createdAt ? new Date(order.createdAt.toDate()).toLocaleDateString('ar-EG') : '-';
        const statusClass = getStatusClass(order.status || 'جديد');
        const statusDot = statusClass.replace('status-', '');

        return `
            <tr class="animate-fade-in">
                <td><strong>${order.orderId || '-'}</strong></td>
                <td>${date}</td>
                <td>${order.customerName || '-'}</td>
                <td>${order.customerPhone || '-'}</td>
                <td>${order.governorate || '-'}</td>
                <td>${order.product || '-'}</td>
                <td>${order.quantity || '1'}</td>
                <td>${order.price || '0'} ج</td>
                <td>
                    <div class="status-cell">
                        <span class="status-dot ${statusDot}"></span>
                        <span class="status-badge ${statusClass}" style="padding: 4px 12px; font-size: 0.8rem;">
                            ${order.status || 'جديد'}
                        </span>
                    </div>
                </td>
                <td>${order.shippingCompany || '-'}</td>
                <td>
                    <button class="view-details-btn" onclick="viewOrderDetails('${order.orderId}')">
                        <i class="fas fa-eye"></i>
                        عرض
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function filterOrders(status) {
    currentFilter = status;

    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === 'الكل' && status === 'all') {
            btn.classList.add('active');
        } else if (btn.textContent.includes(status)) {
            btn.classList.add('active');
        }
    });

    renderOrdersTable(allOrders);
}

function searchTable() {
    renderOrdersTable(allOrders);
}

// Make functions global for inline onclick
window.viewOrderDetails = viewOrderDetails;
window.filterOrders = filterOrders;
window.searchTable = searchTable;

// Console Info
console.log('%c NOVA OMS v2.1 ', 'background: #C9A84C; color: #0D0208; font-size: 16px; font-weight: bold; padding: 5px 10px;');
console.log('%c Powered by Firebase ', 'background: #4A0E2E; color: #F5F0E8; font-size: 12px; padding: 3px 8px;');
