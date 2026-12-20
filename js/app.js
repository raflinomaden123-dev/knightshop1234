(function () {
    "use strict";

    const shop = window.KnightShop;

    function productCard(product) {
        const availableVariants = (product.variants || []).filter(function (variant) {
            return variant.stock > 0;
        });
        const cartControl = availableVariants.length > 1
            ? '<a class="btn" href="detail.php?id=' + product.id + '">Pilih ukuran &amp; warna</a>'
            : '<button type="button" onclick="addToCart(' + product.id +
                (availableVariants.length ? ',' + availableVariants[0].id : '') + ')" ' +
                (product.stock <= 0 ? 'disabled' : '') + '>Tambah ke Keranjang</button>';
        return '<article class="product-card"><a class="product-image-link" href="detail.php?id=' + product.id +
            '" aria-label="Lihat ' + shop.escapeHtml(product.name) + '">' + shop.productImage(product, "product-image", "lazy") +
            '</a>' + shop.productImageCredit(product) + '<div class="product-card-content"><span class="product-category">' + shop.escapeHtml(product.category) +
            '</span><h3><a href="detail.php?id=' + product.id + '">' + shop.escapeHtml(product.name) +
            '</a></h3>' + shop.productRating(product) + '<strong class="product-price">' + shop.formatCurrency(product.price) +
            '</strong><span class="product-stock">Stok: ' + product.stock +
            '</span>' + cartControl + '</div></article>';
    }

    function renderHomeProducts() {
        const container = document.getElementById("homeProducts");
        if (container) {
            container.innerHTML = shop.products.map(productCard).join("");
        }
    }

    function claimVoucher(code) {
        const voucherCode = String(code || "KNIGHT100")
            .trim()
            .toUpperCase();
        if (voucherCode === "FLASH1111" && !shop.get1111Campaign().isActive) {
            alert("Voucher FLASH1111 hanya bisa diklaim pada 11 November.");
            return;
        }
        if (shop.saveVoucherCode(voucherCode)) {
            alert("Kode promo " + voucherCode + " tersimpan. Gunakan di halaman pembayaran.");
        } else {
            alert("Kode promo tidak dapat disimpan. Coba lagi atau masukkan " + voucherCode + " saat pembayaran.");
        }
    }

    function render1111Countdown() {
        const countdown = document.getElementById("promoCountdown");
        if (!countdown) return;

        const label = document.getElementById("promoCountdownLabel");
        const claimButton = document.getElementById("claim1111Button");
        function updateCountdown() {
            const campaign = shop.get1111Campaign();
            const now = new Date();
            const remaining = Math.max(0, (campaign.isActive ? campaign.endsAt : campaign.startsAt) - now);
            const totalSeconds = Math.floor(remaining / 1000);
            const days = Math.floor(totalSeconds / 86400);
            const hours = Math.floor((totalSeconds % 86400) / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            countdown.textContent = String(days).padStart(2, "0") + " hari " +
                String(hours).padStart(2, "0") + ":" + String(minutes).padStart(2, "0") + ":" +
                String(seconds).padStart(2, "0");
            label.textContent = campaign.isActive ? "Promo berakhir dalam" : "Promo dimulai dalam";
            claimButton.disabled = !campaign.isActive;
            claimButton.textContent = campaign.isActive ? "Klaim voucher" : "Segera Hadir";
        }

        updateCountdown();
        window.setInterval(updateCountdown, 1000);
    }

    function renderDetail() {
        const container = document.getElementById("detailProduct");
        if (!container) return;
        const id = Number(new URLSearchParams(location.search).get("id"));
        const product = shop.products.find(function (item) { return item.id === id; });
        if (!product) {
            container.innerHTML = '<p>Produk tidak ditemukan. <a href="product.php">Kembali ke katalog</a>.</p>';
            return;
        }
        const variants = Array.isArray(product.variants) ? product.variants : [];
        const availableVariants = variants.filter(function (variant) { return variant.stock > 0; });
        const variantPicker = variants.length
            ? '<label class="detail-variant-label" for="detailVariantSelect">Ukuran / warna</label>' +
                '<select id="detailVariantSelect">' + variants.map(function (variant) {
                    return '<option value="' + variant.id + '" data-price="' + variant.price +
                        '" data-stock="' + variant.stock + '" ' + (variant.stock < 1 ? 'disabled' : '') + '>' +
                        'Ukuran ' + shop.escapeHtml(variant.size) + ' · ' + shop.escapeHtml(variant.color) +
                        (variant.stock < 1 ? ' · Habis' : ' · Stok ' + variant.stock) + '</option>';
                }).join("") + '</select>'
            : '';
        container.innerHTML = '<article class="detail-card"><div class="detail-photo">' +
            shop.productImage(product, "detail-image") + shop.productImageCredit(product) +
            '</div><div class="detail-content"><span class="product-category">' + shop.escapeHtml(product.category) +
            '</span><h1>' + shop.escapeHtml(product.name) + '</h1>' + shop.productRating(product) +
            '<strong class="detail-price" id="detailPrice">' + shop.formatCurrency(product.price) +
            '</strong>' + variantPicker + '<p class="product-stock" id="detailVariantStock">Stok tersedia: ' + product.stock +
            '</p><p>' + shop.escapeHtml(product.description) +
            '</p><button id="detailAddToCart" type="button" ' +
            (product.stock <= 0 ? 'disabled' : '') + '>Tambah ke Keranjang</button></div></article>';
        const select = document.getElementById("detailVariantSelect");
        document.getElementById("detailAddToCart").addEventListener("click", function () {
            window.addToCart(product.id, select ? select.value : undefined);
        });
        if (select) {
            function updateVariantSummary() {
                const variant = variants.find(function (item) {
                    return item.id === Number(select.value);
                });
                if (!variant) return;
                document.getElementById("detailPrice").textContent = shop.formatCurrency(variant.price);
                document.getElementById("detailVariantStock").textContent =
                    variant.stock > 0 ? "Stok tersedia: " + variant.stock : "Varian ini sedang habis.";
                document.getElementById("detailAddToCart").disabled = variant.stock < 1;
            }
            select.addEventListener("change", updateVariantSummary);
            if (availableVariants.length) {
                select.value = String(availableVariants[0].id);
                updateVariantSummary();
            } else {
                document.getElementById("detailAddToCart").disabled = true;
                document.getElementById("detailVariantStock").textContent = "Semua varian sedang habis.";
            }
        }
    }

    window.claimVoucher = claimVoucher;
    window.renderDetail = renderDetail;
    document.addEventListener("DOMContentLoaded", function () {
        renderHomeProducts();
        renderDetail();
        render1111Countdown();
    });

    window.addEventListener("knightshop-products-loaded", function () {
        renderHomeProducts();
        renderDetail();
    });
}());
