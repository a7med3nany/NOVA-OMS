// ========================================
// NOVA OMS - Firebase Connection
// ========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, getDoc, doc, updateDoc, query, where, orderBy, Timestamp, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Initialize Firebase
const app = initializeApp(CONFIG.FIREBASE_CONFIG);
const db = getFirestore(app);

// Collection reference
const ordersCollection = collection(db, CONFIG.COLLECTION_NAME);

// ========================================
// Firebase Functions
// ========================================

/**
 * Generate Order ID (NOVA-XXXXX format)
 */
async function generateOrderId() {
    const snapshot = await getDocs(ordersCollection);
    const count = snapshot.size + 1;
    const paddedNumber = String(count).padStart(5, '0');
    return `NOVA-${paddedNumber}`;
}

/**
 * Save new order to Firestore
 */
async function saveOrder(orderData) {
    try {
        const orderId = await generateOrderId();
        const orderWithMeta = {
            ...orderData,
            orderId: orderId,
            status: 'جديد',
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        };

        const docRef = await addDoc(ordersCollection, orderWithMeta);
        return { success: true, orderId: orderId, docId: docRef.id };
    } catch (error) {
        console.error("Error saving order:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Search order by ID or phone
 */
async function searchOrder(orderId, phone) {
    try {
        let q;

        if (orderId) {
            q = query(ordersCollection, where("orderId", "==", orderId));
        } else if (phone) {
            q = query(ordersCollection, where("customerPhone", "==", phone));
        } else {
            return { success: false, message: 'من فضلك أدخل رقم الأوردر أو رقم الموبايل' };
        }

        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            return { success: false, message: 'لم يتم العثور على الأوردر' };
        }

        const order = snapshot.docs[0].data();
        order.docId = snapshot.docs[0].id;

        return { success: true, order: order };
    } catch (error) {
        console.error("Error searching order:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Update order status
 */
async function updateOrderStatus(docId, newStatus) {
    try {
        const orderRef = doc(db, CONFIG.COLLECTION_NAME, docId);
        await updateDoc(orderRef, {
            status: newStatus,
            updatedAt: Timestamp.now()
        });
        return { success: true };
    } catch (error) {
        console.error("Error updating status:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Get all orders (for dashboard)
 */
async function getAllOrders() {
    try {
        const q = query(ordersCollection, orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);

        const orders = [];
        snapshot.forEach(doc => {
            orders.push({ id: doc.id, ...doc.data() });
        });

        return { success: true, orders: orders };
    } catch (error) {
        console.error("Error getting orders:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Get orders by status (for filtering)
 */
async function getOrdersByStatus(status) {
    try {
        const q = query(
            ordersCollection, 
            where("status", "==", status),
            orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(q);

        const orders = [];
        snapshot.forEach(doc => {
            orders.push({ id: doc.id, ...doc.data() });
        });

        return { success: true, orders: orders };
    } catch (error) {
        console.error("Error getting orders by status:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Real-time listener for orders (dashboard)
 */
function listenToOrders(callback) {
    const q = query(ordersCollection, orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
        const orders = [];
        snapshot.forEach(doc => {
            orders.push({ id: doc.id, ...doc.data() });
        });
        callback(orders);
    });
}

// Export functions
window.firebaseDB = {
    saveOrder,
    searchOrder,
    updateOrderStatus,
    getAllOrders,
    getOrdersByStatus,
    listenToOrders
};
