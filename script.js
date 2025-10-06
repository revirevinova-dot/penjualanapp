// Event listener ini memastikan kode JavaScript berjalan setelah seluruh elemen HTML dimuat.
document.addEventListener('DOMContentLoaded', () => {
    // --- Elemen DOM ---
    const productGrid = document.getElementById('product-grid');
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('error-message');
    const cartCount = document.getElementById('cart-count');
    const cartToggle = document.getElementById('cart-toggle');
    const cartDropdown = document.getElementById('cart-dropdown');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    // Elemen Modal Produk
    const modal = document.getElementById('productModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalImage = document.getElementById('modal-image');
    const modalCategory = document.getElementById('modal-category');
    const modalProductName = document.getElementById('modal-product-name');
    const modalPrice = document.getElementById('modal-price');
    const modalDescription = document.getElementById('modal-description');
    const modalAddToCartBtn = document.getElementById('modal-add-to-cart');
    const modalContactSellerBtn = document.getElementById('modal-contact-seller'); // Elemen baru
    const toastContainer = document.getElementById('toast-container');

    // Elemen Modal Checkout
    const checkoutModal = document.getElementById('checkoutModal');
    const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutSummary = document.getElementById('checkout-summary');
    const checkoutTotal = document.getElementById('checkout-total');

    // Elemen Modal Konfirmasi
    const orderConfirmationModal = document.getElementById('orderConfirmationModal');
    const closeOrderConfirmationBtn = document.getElementById('closeOrderConfirmationBtn');
    const orderNumber = document.getElementById('order-number');

    // --- State ---
    let products = [];
    let cart = [];
    const API_URL = 'https://fakestoreapi.com/products';

    // --- Functions ---

    /**
     * Mengambil produk dari Fake Store API
     */
    async function fetchProducts() {
        loader.style.display = 'block';
        productGrid.innerHTML = '';
        errorMessage.classList.add('hidden');
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            products = await response.json();
            displayProducts(products);
        } catch (error) {
            console.error("Gagal mengambil produk:", error);
            errorMessage.classList.remove('hidden');
        } finally {
            loader.style.display = 'none';
        }
    }

    /**
     * Menampilkan produk di dalam grid
     * @param {Array} productsToDisplay - Array objek produk
     */
    function displayProducts(productsToDisplay) {
        productGrid.innerHTML = ''; // Bersihkan produk sebelumnya
        productsToDisplay.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card bg-white rounded-lg shadow-sm overflow-hidden flex flex-col cursor-pointer';
            productCard.dataset.productId = product.id;

            productCard.innerHTML = `
                <div class="p-4 bg-white h-48 flex items-center justify-center">
                    <img src="${product.image}" alt="${product.title}" class="max-h-full max-w-full object-contain">
                </div>
                <div class="p-4 border-t border-gray-200 flex flex-col flex-grow">
                    <span class="text-xs text-gray-500 capitalize">${product.category}</span>
                    <h3 class="text-md font-semibold text-gray-800 mt-1 flex-grow">${product.title.substring(0, 40)}...</h3>
                    <div class="mt-4 flex justify-between items-center">
                        <p class="text-lg font-bold text-blue-600">Rp ${Math.round(product.price * 15000).toLocaleString('id-ID')}</p>
                        <button class="add-to-cart-btn bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-full w-9 h-9 flex items-center justify-center transition-colors" data-product-id="${product.id}">
                            <i class="fas fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            productGrid.appendChild(productCard);
        });
    }
    
    /**
     * Menampilkan modal detail produk
     * @param {number} productId - ID produk yang akan ditampilkan
     */
    function showProductDetail(productId) {
        const product = products.find(p => p.id == productId);
        if (!product) return;

        modalImage.src = product.image;
        modalCategory.textContent = product.category;
        modalProductName.textContent = product.title;
        modalPrice.textContent = `Rp ${Math.round(product.price * 15000).toLocaleString('id-ID')}`;
        modalDescription.textContent = product.description;
        modalAddToCartBtn.dataset.productId = product.id;
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Menyembunyikan modal detail produk
     */
    function hideModal() {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    /**
     * Menambahkan produk ke keranjang dan memperbarui UI
     * @param {number} productId - ID produk yang akan ditambahkan
     */
    function addToCart(productId) {
        const product = products.find(p => p.id == productId);
        if (product) {
            const existingItem = cart.find(item => item.id == productId);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({...product, quantity: 1});
            }
            updateCartCounter();
            updateCartDropdown();
            showToast(`${product.title.substring(0, 20)}... ditambahkan ke keranjang!`);
        }
    }

    /**
     * Memperbarui tampilan counter keranjang
     */
    function updateCartCounter() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }

    /**
     * Memperbarui tampilan dropdown keranjang
     */
    function updateCartDropdown() {
        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="text-gray-500 text-center py-4">Keranjang kosong</p>';
            cartTotal.textContent = 'Rp 0';
            return;
        }

        cartItems.innerHTML = '';
        let total = 0;

        cart.forEach(item => {
            const itemPrice = Math.round(item.price * 15000);
            const itemTotal = itemPrice * item.quantity;
            total += itemTotal;

            const cartItem = document.createElement('div');
            cartItem.className = 'flex items-center space-x-3 mb-3 pb-3 border-b';
            cartItem.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="w-12 h-12 object-contain">
                <div class="flex-1">
                    <h4 class="text-sm font-medium">${item.title.substring(0, 20)}...</h4>
                    <div class="flex items-center justify-between">
                        <span class="text-xs text-gray-500">Rp ${itemPrice.toLocaleString('id-ID')} x ${item.quantity}</span>
                        <span class="text-sm font-medium">Rp ${itemTotal.toLocaleString('id-ID')}</span>
                    </div>
                </div>
                <button class="remove-from-cart text-red-500 hover:text-red-700" data-product-id="${item.id}">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
            cartItems.appendChild(cartItem);
        });

        cartTotal.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    }

    /**
     * Menampilkan notifikasi toast
     * @param {string} message - Pesan yang akan ditampilkan
     */
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg mb-2';
        toast.textContent = message;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    /**
     * Menampilkan modal checkout
     */
    function showCheckoutModal() {
        if (cart.length === 0) {
            showToast('Keranjang belanja masih kosong');
            return;
        }

        checkoutSummary.innerHTML = '';
        let total = 0;

        cart.forEach(item => {
            const itemPrice = Math.round(item.price * 15000);
            const itemTotal = itemPrice * item.quantity;
            total += itemTotal;

            const summaryItem = document.createElement('div');
            summaryItem.className = 'flex justify-between text-sm mb-1';
            summaryItem.innerHTML = `
                <span>${item.title.substring(0, 30)}... x ${item.quantity}</span>
                <span>Rp ${itemTotal.toLocaleString('id-ID')}</span>
            `;
            checkoutSummary.appendChild(summaryItem);
        });

        checkoutTotal.textContent = `Rp ${total.toLocaleString('id-ID')}`;
        
        checkoutModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        cartDropdown.classList.add('hidden');
    }

    function hideCheckoutModal() {
        checkoutModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    function showOrderConfirmation(orderId) {
        orderNumber.textContent = `#${orderId}`;
        
        orderConfirmationModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function hideOrderConfirmation() {
        orderConfirmationModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    /**
     * MEMBUKA WHATSAPP UNTUK PENJUAL MENGIRIM PESAN KE PEMBELI
     * @param {object} orderData - Data pesanan yang akan dikirim
     * @param {string} orderId - ID unik pesanan
     */
    function sendWhatsAppNotificationToBuyer(orderData, orderId) {
        // !!! PENTING: Ganti dengan nomor WhatsApp penjual Anda
        const sellerPhoneNumber = '628816359608'; 

        let message = `Halo Kak ${orderData.customer.name},\n\n`;
        message += `Terima kasih telah berbelanja di *TokoKu*! 🎉\n`;
        message += `Kami telah menerima pesanan Anda dengan nomor *${orderId}*.\n\n`;
        message += `*Berikut detail pesanan Anda:*\n`;

        orderData.items.forEach(item => {
            const itemPrice = Math.round(item.price * 15000);
            message += `- ${item.title.substring(0, 40)}... (x${item.quantity}) - Rp ${itemPrice.toLocaleString('id-ID')}\n`;
        });

        message += `\n*Total Pembayaran:* ${orderData.total}\n\n`;
        message += `*Alamat Pengiriman:*\n${orderData.customer.address}\n\n`;
        message += `Mohon lakukan pembayaran sebesar ${orderData.total} ke nomor rekening berikut:\n`;
        message += `Bank: [Nama Bank Anda]\n`;
        message += `Rekening: [Nomor Rekening Anda]\n`;
        message += `A.n: [Nama Pemilik Rekening]\n\n`;
        message += `Jika sudah melakukan pembayaran, silakan konfirmasi ya. Terima kasih!`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${sellerPhoneNumber}?text=${encodedMessage}`;

        showToast('📱 Membuka WhatsApp untuk mengirim pesan ke pembeli...');
        window.open(whatsappUrl, '_blank');
    }

    /**
     * FUNGSI BARU: MEMBUKA WHATSAPP UNTUK PEMBELI MENGHUBUNGI PENJUAL
     * @param {object} product - Objek produk yang ditanyakan
     */
    function contactSeller(product) {
        // !!! PENTING: Ganti dengan nomor WhatsApp penjual Anda
        const sellerPhoneNumber = '628816359608'; 

        let message = `Halo Kak, saya tertarik dengan produk ini:\n\n`;
        message += `*${product.title}*\n`;
        message += `Harga: Rp ${Math.round(product.price * 15000).toLocaleString('id-ID')}\n\n`;
        message += `Apakah produk ini masih tersedia?`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${sellerPhoneNumber}?text=${encodedMessage}`;

        window.open(whatsappUrl, '_blank');
    }

    function processCheckout(event) {
        event.preventDefault();
        
        const formData = new FormData(checkoutForm);
        const orderData = {
            customer: {
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                address: formData.get('address')
            },
            payment: formData.get('payment'),
            items: cart,
            total: cartTotal.textContent
        };
        
        console.log('Order data:', orderData);
        
        setTimeout(() => {
            const orderId = `INV-${Date.now()}`;
            sendWhatsAppNotificationToBuyer(orderData, orderId);
            showOrderConfirmation(orderId);

            cart = [];
            updateCartCounter();
            updateCartDropdown();
            hideCheckoutModal();
            checkoutForm.reset();
        }, 1000);
    }

    // --- Event Listeners ---

    productGrid.addEventListener('click', (e) => {
        const addToCartBtn = e.target.closest('.add-to-cart-btn');
        if (addToCartBtn) {
            e.stopPropagation();
            const productId = addToCartBtn.dataset.productId;
            addToCart(productId);
            return;
        }

        const card = e.target.closest('.product-card');
        if (card) {
            const productId = card.dataset.productId;
            showProductDetail(productId);
        }
    });
    
    modalAddToCartBtn.addEventListener('click', () => {
         const productId = modalAddToCartBtn.dataset.productId;
         addToCart(productId);
         hideModal();
    });

    // EVENT LISTENER BARU untuk tombol Hubungi Penjual
    modalContactSellerBtn.addEventListener('click', () => {
        const productId = modalAddToCartBtn.dataset.productId;
        const product = products.find(p => p.id == productId);
        if (product) {
            contactSeller(product);
        }
    });

    closeModalBtn.addEventListener('click', hideModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            hideModal();
        }
    });

    // Cart dropdown
    cartToggle.addEventListener('click', () => {
        cartDropdown.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
        if (!cartToggle.contains(e.target) && !cartDropdown.contains(e.target)) {
            cartDropdown.classList.add('hidden');
        }
    });

    cartItems.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.remove-from-cart');
        if (removeBtn) {
            const productId = removeBtn.dataset.productId;
            cart = cart.filter(item => item.id != productId);
            updateCartCounter();
            updateCartDropdown();
            showToast('Produk dihapus dari keranjang');
        }
    });

    checkoutBtn.addEventListener('click', showCheckoutModal);
    closeCheckoutBtn.addEventListener('click', hideCheckoutModal);
    checkoutForm.addEventListener('submit', processCheckout);
    
    closeOrderConfirmationBtn.addEventListener('click', hideOrderConfirmation);

    // --- Pemuatan Awal ---
    fetchProducts();
});