(function () {
    "use strict";

    const shop = window.KnightShop;
    let maximumPrice = Infinity;
    let requestedCategory = "";

    function syncCategories() {
        const select = document.getElementById("categoryFilter");
        if (!select) return;
        const selected = select.value !== "all" ? select.value : requestedCategory;
        select.innerHTML = '<option value="all">Semua</option>' +
            shop.productCategories.map(function (category) {
                return '<option value="' + shop.escapeHtml(category) + '">' +
                    shop.escapeHtml(category) + '</option>';
            }).join("");
        const exists = Array.from(select.options).some(function (option) {
            return option.value === selected;
        });
        select.value = exists ? selected : "all";
        if (exists || !selected) requestedCategory = "";
    }

    function renderProducts() {
        const container = document.getElementById("productList");
        const search = document.getElementById("searchInput").value.trim().toLocaleLowerCase("id");
        const category = document.getElementById("categoryFilter").value;
        const sort = document.getElementById("sortSelect").value;
        const products = shop.products.filter(function (product) {
            return (category === "all" || product.category === category) &&
                (product.name + " " + product.category).toLocaleLowerCase("id").includes(search) &&
                product.price < maximumPrice;
        });
        if (sort === "cheap") {
            products.sort(function (a, b) { return a.price - b.price; });
        }
        if (sort === "expensive") {
            products.sort(function (a, b) { return b.price - a.price; });
        }
        if (sort === "rating") {
            products.sort(function (a, b) {
                return b.rating - a.rating || Number(b.isFeatured) - Number(a.isFeatured) || a.price - b.price;
            });
        }
        if (sort === "rating-low") {
            products.sort(function (a, b) {
                return a.rating - b.rating || Number(b.isFeatured) - Number(a.isFeatured) || a.price - b.price;
            });
        }
        if (sort === "featured") {
            products.sort(function (a, b) {
                return Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating;
            });
        }
        container.innerHTML = products.length ? products.map(function (product) {
            const availableVariants = (product.variants || []).filter(function (variant) {
                return variant.stock > 0;
            });
            const cartControl = availableVariants.length > 1
                ? '<a class="btn" href="detail.php?id=' + product.id + '">Pilih ukuran &amp; warna</a>'
                : '<button type="button" onclick="addToCart(' + product.id +
                    (availableVariants.length ? ',' + availableVariants[0].id : '') + ')" ' +
                    (product.stock <= 0 ? 'disabled' : '') + '>Tambah ke Keranjang</button>';
            return '<article class="product-card"><a class="product-image-link" href="detail.php?id=' + product.id +
                '">' + shop.productImage(product, "product-image", "lazy") + '</a>' +
                shop.productImageCredit(product) + '<div class="product-card-content">' +
                '<span class="product-category">' + shop.escapeHtml(product.category) + '</span><h3><a href="detail.php?id=' +
                product.id + '">' + shop.escapeHtml(product.name) + '</a></h3>' + shop.productRating(product) +
                '<strong class="product-price">' + shop.formatCurrency(product.price) +
                '</strong><span class="product-stock">Stok: ' + product.stock +
                '</span>' + cartControl + '</div></article>';
        }).join("") : '<p class="empty-state">Produk tidak ditemukan. Coba ubah kata kunci atau filter.</p>';
    }

    function filterPrice(price) {
        maximumPrice = price;
        renderProducts();
    }

    function resetFilter() {
        maximumPrice = Infinity;
        document.getElementById("categoryFilter").value = "all";
        document.getElementById("searchInput").value = "";
        document.getElementById("sortSelect").value = "rating-low";
        renderProducts();
    }

    window.renderProducts = renderProducts;
    window.filterPrice = filterPrice;
    window.resetFilter = resetFilter;
    document.addEventListener("DOMContentLoaded", function () {
        const params = new URLSearchParams(location.search);
        requestedCategory = params.get("category") || "";
        syncCategories();
        document.getElementById("searchInput").value = params.get("search") || "";
        document.getElementById("searchInput").addEventListener("input", renderProducts);
        renderProducts();
    });
    window.addEventListener("knightshop-products-loaded", function () {
        syncCategories();
        renderProducts();
    });
}());
