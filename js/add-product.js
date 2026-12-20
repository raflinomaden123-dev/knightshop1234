(function () {
    "use strict";

    const shop = window.KnightShop;

    function showMessage(message, state) {
        const element = document.getElementById("addProductMessage");
        element.textContent = message;
        element.dataset.state = state || "";
    }

    async function populateCategories() {
        const select = document.getElementById("productCategory");
        const categories = await window.KnightShopDatabase.fetchCategories();
        const activeCategories = categories.filter(function (category) {
            return category.isActive;
        }).map(function (category) {
            return category.name;
        });
        select.innerHTML = '<option value="">Pilih kategori</option>' +
            activeCategories.map(function (category) {
                return '<option value="' + shop.escapeHtml(category) + '">' + shop.escapeHtml(category) + '</option>';
            }).join("");
        return activeCategories;
    }

    function validateImageUrl(value) {
        if (!value) return "assets/products/image-unavailable.svg";
        let parsed;
        try {
            parsed = new URL(value, document.baseURI);
        } catch (error) {
            throw new Error("URL gambar tidak valid.");
        }
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            throw new Error("Gambar harus menggunakan URL HTTP atau HTTPS.");
        }
        return value;
    }

    document.addEventListener("DOMContentLoaded", async function () {
        await window.KnightShopAuth.ready;
        if (!window.KnightShopAuth.requireRole("admin", "add-product.php")) return;
        const form = document.getElementById("addProductForm");
        let categories;
        try {
            categories = await populateCategories();
        } catch (error) {
            console.error("Kategori produk gagal dimuat:", error);
            showMessage(error.message || "Kategori gagal dimuat dari database.", "error");
            return;
        }

        form.addEventListener("submit", async function (event) {
            event.preventDefault();
            const name = form.elements.name.value.trim();
            const category = form.elements.category.value;
            const price = Number(form.elements.price.value);
            const stock = Number(form.elements.stock.value);
            const size = form.elements.size.value.trim();
            const color = form.elements.color.value.trim();
            const description = form.elements.description.value.trim();

            if (!name || !categories.includes(category) || !Number.isSafeInteger(price) ||
                price <= 0 || !Number.isInteger(stock) || stock < 1 || stock > 9999 ||
                !size || size.length > 20 || !color || color.length > 50 || !description) {
                showMessage("Periksa kembali nama, kategori, harga, stok, dan deskripsi produk.", "error");
                return;
            }

            try {
                const product = {
                    name: name,
                    category: category,
                    price: price,
                    stock: stock,
                    size: size,
                    color: color,
                    image: validateImageUrl(form.elements.image.value.trim()),
                    description: description
                };

                const result = await window.KnightShopDatabase.createProduct(product);
                shop.products.push(result.product);
                window.dispatchEvent(new Event("knightshop-products-loaded"));
                form.reset();
                showMessage("Produk berhasil disimpan ke MySQL.", "success");
            } catch (error) {
                console.error("Produk tidak dapat disimpan ke MySQL:", error);
                showMessage(error.message || "Produk gagal disimpan ke MySQL.", "error");
            }
        });
    });
}());
