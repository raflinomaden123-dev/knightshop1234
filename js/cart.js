(function () {
    "use strict";

    const shop = window.KnightShop;

    function renderCart() {
        const container = document.getElementById("cartContent");
        const items = shop.readCart().map(function (item) {
            const product = shop.products.find(function (entry) { return entry.id === item.id; });
            return product ? { product: product, quantity: item.quantity } : null;
        }).filter(Boolean);
        if (!items.length) {
            container.innerHTML = '<div class="empty-state"><p>Keranjang masih kosong.</p><a class="btn" href="product.php">Mulai Belanja</a></div>';
            return;
        }
        const count = items.reduce(function (sum, item) {
            return sum + item.quantity;
        }, 0);
        const total = items.reduce(function (sum, item) {
            return sum + (Number(item.price) || item.product.price) * item.quantity;
        }, 0);
        const session = window.KnightShopAuth && window.KnightShopAuth.getSession();
        const checkoutHref = session ? "checkout.php" : "login.php?next=checkout.php";
        const checkoutText = session ? "Lanjut ke Pembayaran" : "Masuk untuk Checkout";
        container.innerHTML = '<div class="cart-list">' + items.map(function (item) {
            const product = item.product;
            const price = Number(item.price) || product.price;
            const variant = item.size ? ' · Ukuran ' + shop.escapeHtml(item.size) +
                ' / ' + shop.escapeHtml(item.color || '') : '';
            return '<article class="cart-item">' + shop.productImage(product) +
                '<div class="cart-item-info"><h2>' + shop.escapeHtml(product.name) + '</h2><p>' +
                shop.formatCurrency(price) + ' per produk' + variant + '</p></div><div class="quantity-control">' +
                '<button class="quantity-button" type="button" aria-label="Kurangi jumlah" onclick="changeCartQuantity(' +
                product.id + ',-1,' + Number(item.variantId || 0) + ')">−</button><output>' + item.quantity +
                '</output><button class="quantity-button" type="button" aria-label="Tambah jumlah" onclick="changeCartQuantity(' +
                product.id + ',1,' + Number(item.variantId || 0) + ')" ' +
                (item.quantity >= Math.min(Number(item.stock) || product.stock, 99) ? "disabled" : "") +
                '>+</button></div><strong class="cart-item-total">' +
                shop.formatCurrency(price * item.quantity) +
                '</strong><button type="button" class="button-secondary" onclick="removeFromCart(' + product.id +
                ',' + Number(item.variantId || 0) + ')">Hapus</button></article>';
        }).join("") + '</div><div class="cart-total"><div><span>' + count +
            ' produk</span><strong>Total: ' + shop.formatCurrency(total) +
            '</strong></div><a class="btn" href="' + checkoutHref + '">' +
            checkoutText + '</a></div>';
    }

    function changeCartQuantity(id, change, variantId) {
        if (shop.updateCartQuantity(id, change, variantId)) {
            renderCart();
        } else if (change > 0) {
            alert("Jumlah sudah mencapai stok produk.");
        }
    }

    function removeFromCart(id, variantId) {
        if (shop.saveCart(shop.readCart().filter(function (item) {
            return variantId ? Number(item.variantId) !== Number(variantId) : item.id !== Number(id);
        }))) {
            shop.updateCartCount();
            renderCart();
        }
    }

    window.changeCartQuantity = changeCartQuantity;
    window.removeFromCart = removeFromCart;
    document.addEventListener("DOMContentLoaded", renderCart);
    window.addEventListener("knightshop-products-loaded", renderCart);
    window.addEventListener("knightshop-cart-loaded", renderCart);
    window.addEventListener("knightshop-session-loaded", renderCart);
    window.addEventListener("knightshop-storage-error", function (event) {
        const container = document.getElementById("cartContent");
        if (container && event.detail && event.detail.message) {
            container.insertAdjacentHTML("afterbegin", '<p class="empty-state" role="alert">' +
                shop.escapeHtml(event.detail.message) + '</p>');
        }
    });
}());
