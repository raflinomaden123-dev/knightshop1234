(function () {
    "use strict";

    const shop = window.KnightShop;
    const content = document.getElementById("adminContent");
    const title = document.getElementById("adminPageTitle");
    const sections = {
        dashboard: "Dashboard",
        products: "Produk",
        categories: "Kategori",
        brands: "Merek",
        inventory: "Inventori",
        orders: "Pesanan",
        customers: "Pelanggan",
        reviews: "Kritik & Saran",
        promotions: "Promo & Banner",
        reports: "Laporan",
        settings: "Pengaturan",
        activity: "Log Aktivitas"
    };
    let orderRecords = [];
    let orderLoadError = "";
    const promotionList = [
        ["KNIGHT100", "Diskon 10% hingga Rp100.000 · min. belanja Rp300.000"],
        ["HEMAT50", "Potongan Rp50.000 · min. belanja Rp500.000"],
        ["NEWUSER15", "Diskon 15% hingga Rp75.000 · min. belanja Rp250.000"],
        ["BELANJA20", "Diskon 20% hingga Rp150.000 · min. belanja Rp1.000.000"],
        ["WEEKEND10", "Diskon 10% hingga Rp50.000 · min. belanja Rp200.000"],
        ["FLASH25", "Potongan Rp25.000 · min. belanja Rp150.000"],
        ["FLASH1111", "Diskon 25% hingga Rp150.000 · khusus 11 November"]
    ];

    function escape(value) {
        return shop.escapeHtml(value == null ? "" : value);
    }

    function money(value) {
        return shop.formatCurrency(Number(value) || 0);
    }

    function readOrders() {
        return orderRecords;
    }

    function safeOrders() {
        try {
            return readOrders();
        } catch (error) {
            console.error("Pesanan tidak dapat dibaca.", error);
            return [];
        }
    }

    function table(headers, rows, emptyMessage) {
        if (!rows.length) return '<div class="admin-empty">' + escape(emptyMessage) + '</div>';
        return '<div class="admin-table-wrap"><table class="admin-table"><thead><tr>' +
            headers.map(function (header) {
                return "<th>" + escape(header) + "</th>";
            }).join("") +
            '</tr></thead><tbody>' + rows.join("") + '</tbody></table></div>';
    }

    function stockStatus(stock) {
        const quantity = Number(stock) || 0;
        if (quantity <= 0) return '<span class="admin-pill is-low">Habis</span>';
        if (quantity <= 5) return '<span class="admin-pill is-low">Menipis</span>';
        return '<span class="admin-pill is-done">Aman</span>';
    }

    function stats(orders) {
        const revenue = orders.filter(function (order) {
            return !["Dibatalkan", "Gagal"].includes(order.status);
        }).reduce(function (sum, order) {
            return sum + (Number(order.total) || 0);
        }, 0);
        const lowStock = shop.products.filter(function (product) {
            return product.stock <= 5;
        }).length;
        return '<div class="admin-stats">' +
            '<article class="admin-stat"><span class="admin-stat-label">Total Produk</span><strong>' + shop.products.length + '</strong><small>Produk dalam katalog</small></article>' +
            '<article class="admin-stat"><span class="admin-stat-label">Total Pesanan</span><strong>' + orders.length + '</strong><small>Pesanan tersimpan</small></article>' +
            '<article class="admin-stat"><span class="admin-stat-label">Pendapatan</span><strong>' + money(revenue) + '</strong><small>Dari seluruh pesanan</small></article>' +
            '<article class="admin-stat"><span class="admin-stat-label">Stok Menipis</span><strong>' + lowStock + '</strong><small>Produk dengan stok ≤ 5</small></article>' +
            '</div>';
    }
    function productRows(products, editable) {
        return products.map(function (product) {
            return '<tr><td>' + escape(product.name) + '</td><td>' + escape(product.category) +
                '</td><td>' + money(product.price) + '</td><td>' + Number(product.stock) + '</td><td>' +
                stockStatus(product.stock) + '</td>' + (editable
                    ? '<td><button class="admin-button-secondary" type="button" data-disable-product="' +
                        Number(product.id) + '">Nonaktifkan</button></td>'
                    : '') + '</tr>';
        });
    }

    function orderRows(orders, editable, includePaymentProof) {
        return orders.map(function (order) {
            const date = new Date(order.createdAt);
            const dateText = Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString("id-ID");
            const customer = (order.customer && order.customer.name) || "Pelanggan";
            const status = order.status || "Diproses";
            const statusCell = editable
                ? '<select class="admin-order-status" data-order-id="' + escape(order.id) + '" aria-label="Status pesanan ' + escape(order.id) + '">' +
                    ["Menunggu konfirmasi", "Dibayar", "Diproses", "Dikemas", "Dikirim", "Selesai", "Dibatalkan", "Gagal"].map(function (option) {
                        return '<option' + (option === status ? " selected" : "") + '>' + option + '</option>';
                    }).join("") + '</select>'
                : '<span class="admin-pill">' + escape(status) + '</span>';
            const shipmentForm = includePaymentProof && ["Dikemas", "Dikirim"].includes(status)
                ? '<form class="admin-shipment-form" data-shipment-order="' + escape(order.id) + '">' +
                    '<label>Kurir<input name="courier" maxlength="50" value="' +
                    escape(order.shipment && order.shipment.courier || "JNE") + '" required></label>' +
                    '<label>Nomor resi<input name="trackingNumber" maxlength="100" value="' +
                    escape(order.shipment && order.shipment.trackingNumber || "") + '" required></label>' +
                    '<button type="submit">Simpan resi</button></form>'
                : '';
            return '<tr><td>' + escape(order.id) + '</td><td>' + escape(customer) + '</td><td>' +
                dateText + '</td><td>' + money(order.total) + '</td><td>' + statusCell + '</td>' +
                (includePaymentProof
                    ? '<td>' + (order.paymentProofUrl
                        ? '<a href="' + escape(order.paymentProofUrl) + '" target="_blank" rel="noopener noreferrer">Lihat bukti</a>'
                        : 'Belum ada') + shipmentForm + '</td>'
                    : '') + '</tr>';
        });
    }
    function renderDashboard() {
        const orders = safeOrders();
        content.innerHTML = '<section class="admin-welcome"><h2>Selamat datang di panel admin</h2><p>Pantau ringkasan toko KNIGHTSHOP dari satu tempat.</p></section>' +
            (orderLoadError ? '<p class="admin-note" role="alert">Pesanan MySQL gagal dimuat: ' + escape(orderLoadError) + '</p>' : '') +
            stats(orders) +
            '<section class="admin-card"><div class="admin-card-heading"><h2>Pesanan terbaru</h2><button class="admin-button-secondary" type="button" data-open-section="orders">Lihat semua</button></div>' +
            (orders.length ? table(["ID Pesanan", "Pelanggan", "Tanggal", "Total", "Status"], orderRows(orders.slice(0, 5), false), "") :
                '<div class="admin-empty">Belum ada pesanan masuk.</div>') + '</section>' +
            '<section class="admin-card"><div class="admin-card-heading"><h2>Stok perlu diperhatikan</h2><button class="admin-button-secondary" type="button" data-open-section="inventory">Lihat inventori</button></div>' +
            table(["Produk", "Kategori", "Harga", "Stok", "Kondisi"], productRows(shop.products.filter(function (product) { return product.stock <= 5; })), "Semua stok produk dalam kondisi aman.") + '</section>';
    }
    function renderProducts() {
        content.innerHTML = '<div class="admin-section-heading"><div><h2>Daftar Produk</h2><p>Produk yang saat ini tersedia di katalog toko.</p></div><a class="btn" href="add-product.php">+ Tambah Produk</a></div>' +
            '<input class="admin-search" id="adminSearch" type="search" placeholder="Cari nama atau kategori produk..." aria-label="Cari produk">' +
            '<section class="admin-card">' + table(["Nama Produk", "Kategori", "Harga", "Stok", "Kondisi", "Aksi"], productRows(shop.products, true), "Belum ada produk.") + '</section>';
        document.getElementById("adminSearch").addEventListener("input", function (event) {
            const query = event.target.value.trim().toLocaleLowerCase("id");
            const filtered = shop.products.filter(function (product) {
                return (product.name + " " + product.category).toLocaleLowerCase("id").includes(query);
            });
            content.querySelector(".admin-card").innerHTML =
                table(["Nama Produk", "Kategori", "Harga", "Stok", "Kondisi", "Aksi"], productRows(filtered, true), "Produk tidak ditemukan.");
            bindDisableProductButtons();
        });
        bindDisableProductButtons();
    }

    function bindDisableProductButtons() {
        content.querySelectorAll("[data-disable-product]").forEach(function (button) {
            button.addEventListener("click", async function () {
                if (!window.confirm("Nonaktifkan produk ini? Produk tidak akan ditampilkan di katalog.")) return;
                button.disabled = true;
                try {
                    await window.KnightShopDatabase.disableProduct(Number(button.dataset.disableProduct));
                    const index = shop.products.findIndex(function (product) {
                        return product.id === Number(button.dataset.disableProduct);
                    });
                    if (index >= 0) shop.products.splice(index, 1);
                    renderProducts();
                } catch (error) {
                    console.error("Produk gagal dinonaktifkan:", error);
                    window.alert(error.message);
                    button.disabled = false;
                }
            });
        });
    }
    async function renderCategories() {
        try {
            const categories = await window.KnightShopDatabase.fetchCategories();
            if (currentSection !== "categories") return;
            const rows = categories.map(function (category) {
                return '<tr><td>' + escape(category.name) + '</td><td>' +
                    Number(category.productCount) + ' produk</td><td>' +
                    (category.isActive ? '<span class="admin-pill is-done">Aktif</span>' :
                        '<span class="admin-pill is-low">Nonaktif</span>') + '</td><td>' +
                    (category.isActive
                        ? '<button class="admin-button-secondary" type="button" data-disable-category="' +
                            Number(category.id) + '">Nonaktifkan</button>'
                        : '—') + '</td></tr>';
            });
            content.innerHTML = '<div class="admin-section-heading"><div><h2>Kategori Produk</h2><p>Kategori aktif digunakan oleh katalog dan produk.</p></div></div>' +
                '<section class="admin-card"><div class="admin-card-body"><form id="categoryForm" class="admin-inline-form">' +
                '<label>Nama kategori<input name="category" maxlength="100" required placeholder="Contoh: Sneakers"></label>' +
                '<button type="submit">Tambah Kategori</button></form><p class="admin-message" id="adminMessage" role="status"></p></div>' +
                table(["Nama Kategori", "Produk", "Status", "Aksi"], rows, "Belum ada kategori.") + '</section>';
            document.getElementById("categoryForm").addEventListener("submit", async function (event) {
                event.preventDefault();
                const form = event.currentTarget;
                const button = form.querySelector('button[type="submit"]');
                button.disabled = true;
                try {
                    await window.KnightShopDatabase.createCategory(form.elements.category.value.trim());
                    await renderCategories();
                } catch (error) {
                    console.error("Kategori gagal disimpan:", error);
                    document.getElementById("adminMessage").textContent = error.message;
                } finally {
                    button.disabled = false;
                }
            });
            content.querySelectorAll("[data-disable-category]").forEach(function (button) {
                button.addEventListener("click", async function () {
                    if (!window.confirm("Nonaktifkan kategori ini? Produk di dalamnya tidak akan tampil di katalog.")) return;
                    button.disabled = true;
                    try {
                        await window.KnightShopDatabase.deleteCategory(Number(button.dataset.disableCategory));
                        await renderCategories();
                    } catch (error) {
                        console.error("Kategori gagal dinonaktifkan:", error);
                        window.alert(error.message);
                        button.disabled = false;
                    }
                });
            });
        } catch (error) {
            console.error("Daftar kategori gagal dimuat:", error);
            content.innerHTML = '<div class="admin-empty" role="alert">Kategori gagal dimuat: ' + escape(error.message) + '</div>';
        }
    }
    async function renderBrands() {
        try {
            const brands = await window.KnightShopDatabase.fetchBrands();
            const rows = brands.map(function (brand) {
                return '<tr><td>' + escape(brand.name) + '</td><td><span class="admin-pill">Aktif</span></td><td><button class="admin-button-secondary" type="button" data-remove-brand="' + Number(brand.id) + '">Hapus</button></td></tr>';
            });
            content.innerHTML = '<div class="admin-section-heading"><div><h2>Daftar Merek</h2><p>Data merek tersimpan di MySQL.</p></div></div>' +
                '<section class="admin-card"><div class="admin-card-body"><form id="brandForm" class="admin-inline-form"><label>Nama merek<input name="brand" maxlength="100" required placeholder="Contoh: Knight"></label><button type="submit">Tambah Merek</button></form><p class="admin-message" id="adminMessage" role="status"></p></div>' +
                table(["Nama Merek", "Status", "Aksi"], rows, "Belum ada merek yang ditambahkan.") + '</section>';
            document.getElementById("brandForm").addEventListener("submit", async function (event) {
                event.preventDefault();
                const form = event.currentTarget;
                const button = form.querySelector('button[type="submit"]');
                button.disabled = true;
                try {
                    await window.KnightShopDatabase.createBrand(form.elements.brand.value.trim());
                    await renderBrands();
                } catch (error) {
                    console.error("Merek gagal disimpan ke MySQL:", error);
                    document.getElementById("adminMessage").textContent = error.message;
                } finally {
                    button.disabled = false;
                }
            });
            content.querySelectorAll("[data-remove-brand]").forEach(function (button) {
                button.addEventListener("click", async function () {
                    button.disabled = true;
                    try {
                        await window.KnightShopDatabase.deleteBrand(Number(button.dataset.removeBrand));
                        await renderBrands();
                    } catch (error) {
                        console.error("Merek gagal dihapus dari MySQL:", error);
                        window.alert(error.message);
                        button.disabled = false;
                    }
                });
            });
        } catch (error) {
            console.error("Daftar merek MySQL gagal dimuat:", error);
            content.innerHTML = '<div class="admin-empty" role="alert">Merek MySQL gagal dimuat: ' + escape(error.message) + '</div>';
        }
    }
    async function renderInventory() {
        try {
            const variants = await window.KnightShopDatabase.fetchInventory();
            if (currentSection !== "inventory") return;
            const productOptions = shop.products.map(function (product) {
                return '<option value="' + Number(product.id) + '">' + escape(product.name) + '</option>';
            }).join("");
            const totalStock = variants.reduce(function (total, variant) {
                return total + Math.max(0, Number(variant.stock) || 0);
            }, 0);
            const lowStockCount = variants.filter(function (variant) {
                const stock = Number(variant.stock) || 0;
                return stock > 0 && stock <= 5;
            }).length;
            const outOfStockCount = variants.filter(function (variant) {
                return Number(variant.stock) <= 0;
            }).length;
            const variantOptions = variants.map(function (variant) {
                return '<option value="' + Number(variant.id) + '">' + escape(variant.productName) +
                    ' · ' + escape(variant.size) + ' / ' + escape(variant.color) +
                    ' (stok ' + (Number(variant.stock) || 0).toLocaleString("id-ID") + ')</option>';
            }).join("");
            const noProducts = productOptions.length === 0;
            const noVariants = variants.length === 0;

            content.innerHTML = '<div class="admin-section-heading inventory-page-heading"><div>' +
                '<span class="inventory-eyebrow">MANAJEMEN PERSEDIAAN</span><h2>Inventori</h2>' +
                '<p>Kelola varian, pantau ketersediaan, dan catat setiap pergerakan stok.</p></div>' +
                '<span class="inventory-heading-badge">Data tersinkron</span></div>' +
                '<section class="inventory-summary" aria-label="Ringkasan inventori">' +
                '<article class="inventory-summary-card"><span class="inventory-summary-label">Total varian</span>' +
                '<strong>' + variants.length.toLocaleString("id-ID") + '</strong><small>SKU terdaftar</small></article>' +
                '<article class="inventory-summary-card inventory-summary-card--blue"><span class="inventory-summary-label">Total unit tersedia</span>' +
                '<strong>' + totalStock.toLocaleString("id-ID") + '</strong><small>Akumulasi stok semua varian</small></article>' +
                '<article class="inventory-summary-card inventory-summary-card--amber"><span class="inventory-summary-label">Stok menipis</span>' +
                '<strong>' + lowStockCount.toLocaleString("id-ID") + '</strong><small>1–5 unit per varian</small></article>' +
                '<article class="inventory-summary-card inventory-summary-card--red"><span class="inventory-summary-label">Stok habis</span>' +
                '<strong>' + outOfStockCount.toLocaleString("id-ID") + '</strong><small>Perlu segera diisi ulang</small></article>' +
                '</section>' +
                '<div class="inventory-workspace">' +
                '<section class="admin-card inventory-panel"><div class="admin-card-body">' +
                '<div class="inventory-panel-heading"><span class="inventory-panel-icon inventory-panel-icon--gold" aria-hidden="true">＋</span>' +
                '<div><span class="inventory-eyebrow">KATALOG</span><h2>Tambah varian</h2>' +
                '<p>Daftarkan ukuran atau warna baru untuk produk.</p></div></div>' +
                (noProducts ? '<p class="inventory-form-notice">Belum ada produk aktif. Tambahkan produk terlebih dahulu sebelum membuat varian.</p>' : '') +
                '<form id="variantForm" class="inventory-form">' +
                '<label class="inventory-field inventory-field--full"><span>Produk</span><select name="productId" required ' +
                (noProducts ? 'disabled' : '') + '>' +
                (noProducts ? '<option value="">Belum ada produk aktif</option>' :
                    '<option value="">Pilih produk</option>' + productOptions) + '</select></label>' +
                '<div class="inventory-field-grid">' +
                '<label class="inventory-field"><span>Ukuran</span><input name="size" maxlength="20" placeholder="Contoh: 42" required ' +
                (noProducts ? 'disabled' : '') + '></label>' +
                '<label class="inventory-field"><span>Warna</span><input name="color" maxlength="50" placeholder="Contoh: Hitam" required ' +
                (noProducts ? 'disabled' : '') + '></label>' +
                '<label class="inventory-field"><span>Harga (Rp)</span><input name="price" type="number" min="1" step="1" placeholder="0" required ' +
                (noProducts ? 'disabled' : '') + '></label>' +
                '<label class="inventory-field"><span>Stok awal</span><input name="stock" type="number" min="0" max="999999" step="1" value="0" required ' +
                (noProducts ? 'disabled' : '') + '></label></div>' +
                '<button class="inventory-submit" type="submit" ' + (noProducts ? 'disabled' : '') +
                '>Tambah varian <span aria-hidden="true">→</span></button></form>' +
                '<p id="variantMessage" class="admin-message" role="status"></p></div></section>' +
                '<section class="admin-card inventory-panel"><div class="admin-card-body">' +
                '<div class="inventory-panel-heading"><span class="inventory-panel-icon inventory-panel-icon--blue" aria-hidden="true">↕</span>' +
                '<div><span class="inventory-eyebrow">PERGERAKAN STOK</span><h2>Sesuaikan stok</h2>' +
                '<p>Catat stok masuk atau keluar beserta alasannya.</p></div></div>' +
                '<form id="inventoryForm" class="inventory-form">' +
                '<label class="inventory-field inventory-field--full"><span>Varian produk</span><select name="variantId" required ' +
                (noVariants ? 'disabled' : '') + '>' +
                (noVariants ? '<option value="">Belum ada varian</option>' : '<option value="">Pilih varian</option>' + variantOptions) +
                '</select></label><div class="inventory-field-grid">' +
                '<label class="inventory-field"><span>Jenis perubahan</span><select name="type" ' +
                (noVariants ? 'disabled' : '') + '><option value="in">Stok masuk</option><option value="out">Stok keluar</option></select></label>' +
                '<label class="inventory-field"><span>Jumlah unit</span><input name="quantity" type="number" min="1" max="99999" placeholder="Contoh: 10" required ' +
                (noVariants ? 'disabled' : '') + '></label>' +
                '<label class="inventory-field inventory-field--full"><span>Catatan perubahan</span><input name="note" maxlength="255" placeholder="Contoh: Restok dari pemasok" required ' +
                (noVariants ? 'disabled' : '') + '></label></div>' +
                '<button class="inventory-submit inventory-submit--blue" type="submit" ' + (noVariants ? 'disabled' : '') +
                '>Simpan perubahan <span aria-hidden="true">→</span></button></form>' +
                '<p class="inventory-form-hint">Setiap penyesuaian akan tersimpan di log inventori.</p>' +
                '<p class="admin-message" id="adminMessage" role="status"></p></div></section></div>' +
                '<section class="admin-card inventory-table-card"><div class="inventory-table-heading">' +
                '<div><span class="inventory-eyebrow">RINCIAN PERSEDIAAN</span><h2>Daftar varian</h2>' +
                '<p>Telusuri SKU dan kondisi stok produk.</p></div><span class="inventory-result-count" id="inventoryResultCount" aria-live="polite"></span></div>' +
                '<div class="inventory-toolbar"><label class="inventory-search-wrap"><span class="visually-hidden">Cari inventori</span>' +
                '<span class="inventory-search-icon" aria-hidden="true">⌕</span><input class="inventory-search" id="inventorySearch" type="search" ' +
                'placeholder="Cari produk, ukuran, warna, atau SKU..." autocomplete="off"></label>' +
                '<label class="inventory-filter-wrap"><span class="visually-hidden">Filter kondisi stok</span><select id="inventoryStockFilter">' +
                '<option value="all">Semua kondisi stok</option><option value="low">Stok menipis</option>' +
                '<option value="out">Stok habis</option><option value="healthy">Stok aman</option></select></label></div>' +
                '<div class="admin-table-wrap inventory-table-wrap" id="inventoryTableWrap"><table class="admin-table inventory-table">' +
                '<thead><tr><th>Produk</th><th>Varian</th><th>SKU</th><th>Harga</th><th>Stok</th><th>Kondisi</th></tr></thead>' +
                '<tbody id="inventoryTableBody"></tbody></table></div>' +
                '<div class="admin-empty inventory-empty" id="inventoryEmpty" hidden></div></section>';

            function renderInventoryRows() {
                const query = document.getElementById("inventorySearch").value.trim().toLocaleLowerCase("id");
                const filter = document.getElementById("inventoryStockFilter").value;
                const filtered = variants.filter(function (variant) {
                    const stock = Number(variant.stock) || 0;
                    const searchable = [
                        variant.productName,
                        variant.size,
                        variant.color,
                        variant.sku
                    ].join(" ").toLocaleLowerCase("id");
                    const matchesSearch = searchable.includes(query);
                    const matchesFilter = filter === "all" ||
                        (filter === "low" && stock > 0 && stock <= 5) ||
                        (filter === "out" && stock <= 0) ||
                        (filter === "healthy" && stock > 5);
                    return matchesSearch && matchesFilter;
                });
                const tableBody = document.getElementById("inventoryTableBody");
                const tableWrap = document.getElementById("inventoryTableWrap");
                const empty = document.getElementById("inventoryEmpty");
                const count = document.getElementById("inventoryResultCount");
                count.textContent = filtered.length === variants.length
                    ? filtered.length.toLocaleString("id-ID") + " varian"
                    : filtered.length.toLocaleString("id-ID") + " dari " +
                        variants.length.toLocaleString("id-ID") + " varian";
                tableBody.innerHTML = filtered.map(function (variant) {
                    const stock = Math.max(0, Number(variant.stock) || 0);
                    const statusClass = stock === 0 ? "is-out" : stock <= 5 ? "is-low" : "is-healthy";
                    const statusLabel = stock === 0 ? "Habis" : stock <= 5 ? "Menipis" : "Aman";
                    const initial = escape((String(variant.productName || "P").trim().charAt(0) || "P").toLocaleUpperCase("id"));
                    return '<tr><td><div class="inventory-product-cell"><span class="inventory-product-initial">' +
                        initial + '</span><div><strong>' + escape(variant.productName) +
                        '</strong><small>Varian sepatu</small></div></div></td><td><span class="inventory-variant-chip">' +
                        escape(variant.size) + '</span><span class="inventory-color-label">' + escape(variant.color) +
                        '</span></td><td><code class="inventory-sku">' + escape(variant.sku) + '</code></td><td>' +
                        '<strong class="inventory-price">' + money(variant.price) + '</strong></td><td>' +
                        '<span class="inventory-stock-number ' + statusClass + '">' + stock.toLocaleString("id-ID") + '</span></td>' +
                        '<td><span class="inventory-status ' + statusClass + '">' + statusLabel + '</span></td></tr>';
                }).join("");
                tableWrap.hidden = filtered.length === 0;
                empty.hidden = filtered.length !== 0;
                empty.textContent = variants.length === 0
                    ? "Belum ada varian inventori. Tambahkan varian dari formulir di atas."
                    : "Tidak ada varian yang sesuai. Coba ubah kata pencarian atau filter.";
            }
            document.getElementById("inventorySearch").addEventListener("input", renderInventoryRows);
            document.getElementById("inventoryStockFilter").addEventListener("change", renderInventoryRows);
            renderInventoryRows();

            document.getElementById("variantForm").addEventListener("submit", async function (event) {
                event.preventDefault();
                const form = event.currentTarget;
                const button = form.querySelector('button[type="submit"]');
                button.disabled = true;
                try {
                    const result = await window.KnightShopDatabase.createVariant({
                        productId: Number(form.elements.productId.value),
                        size: form.elements.size.value.trim(),
                        color: form.elements.color.value.trim(),
                        price: Number(form.elements.price.value),
                        stock: Number(form.elements.stock.value)
                    });
                    const product = shop.products.find(function (item) {
                        return item.id === result.variant.productId;
                    });
                    if (product) {
                        product.variants = product.variants || [];
                        product.variants.push(result.variant);
                        product.stock += result.variant.stock;
                    }
                    await renderInventory();
                } catch (error) {
                    console.error("Varian produk gagal dibuat:", error);
                    document.getElementById("variantMessage").textContent = error.message;
                    button.disabled = false;
                }
            });
            document.getElementById("inventoryForm").addEventListener("submit", async function (event) {
                event.preventDefault();
                const form = event.currentTarget;
                const button = form.querySelector('button[type="submit"]');
                button.disabled = true;
                try {
                    const result = await window.KnightShopDatabase.adjustInventory({
                        variantId: Number(form.elements.variantId.value),
                        type: form.elements.type.value,
                        quantity: Number(form.elements.quantity.value),
                        note: form.elements.note.value.trim()
                    });
                    const changedVariant = variants.find(function (item) {
                        return item.id === Number(form.elements.variantId.value);
                    });
                    if (changedVariant) {
                        const product = shop.products.find(function (item) {
                            return item.variants && item.variants.some(function (variant) {
                                return variant.id === changedVariant.id;
                            });
                        });
                        if (product) product.stock += result.stock - changedVariant.stock;
                        changedVariant.stock = result.stock;
                    }
                    await renderInventory();
                } catch (error) {
                    console.error("Perubahan stok gagal:", error);
                    document.getElementById("adminMessage").textContent = error.message;
                    button.disabled = false;
                }
            });
        } catch (error) {
            console.error("Inventori gagal dimuat:", error);
            content.innerHTML = '<div class="admin-empty" role="alert">Inventori gagal dimuat: ' + escape(error.message) + '</div>';
        }
    }
    async function renderCustomers(page) {
        const selectedPage = Number(page) > 0 ? Number(page) : 1;
        try {
            const result = await window.KnightShopDatabase.fetchCustomers(selectedPage);
            if (currentSection !== "customers") return;
            const rows = result.customers.map(function (customer) {
                return '<tr><td>' + escape(customer.name) + '</td><td>' + escape(customer.email) +
                    '</td><td>' + escape(customer.phone || "—") + '</td><td>' +
                    (customer.isActive ? '<span class="admin-pill is-done">Aktif</span>' :
                        '<span class="admin-pill is-low">Nonaktif</span>') + '</td><td>' +
                    '<button class="admin-button-secondary" type="button" data-customer-id="' +
                    customer.id + '" data-customer-active="' + (customer.isActive ? "0" : "1") + '">' +
                    (customer.isActive ? "Nonaktifkan" : "Aktifkan") + '</button></td></tr>';
            });
            const pageCount = Math.max(1, Math.ceil(result.total / result.perPage));
            content.innerHTML = '<div class="admin-section-heading"><div><h2>Data Pelanggan</h2><p>' +
                Number(result.total) + ' akun pelanggan terdaftar.</p></div></div>' +
                '<section class="admin-card">' +
                table(["Nama", "Email", "Telepon", "Status", "Aksi"], rows, "Belum ada pelanggan.") +
                '<div class="admin-card-body admin-pagination"><button class="admin-button-secondary" type="button" data-customer-page="' +
                Math.max(1, selectedPage - 1) + '"' + (selectedPage <= 1 ? " disabled" : "") +
                '>Sebelumnya</button><span>Halaman ' + selectedPage + ' dari ' + pageCount +
                '</span><button class="admin-button-secondary" type="button" data-customer-page="' +
                Math.min(pageCount, selectedPage + 1) + '"' + (selectedPage >= pageCount ? " disabled" : "") +
                '>Berikutnya</button></div></section>';
            content.querySelectorAll("[data-customer-id]").forEach(function (button) {
                button.addEventListener("click", async function () {
                    button.disabled = true;
                    try {
                        await window.KnightShopDatabase.setCustomerStatus(
                            Number(button.dataset.customerId),
                            button.dataset.customerActive === "1"
                        );
                        await renderCustomers(selectedPage);
                    } catch (error) {
                        console.error("Status pelanggan gagal diperbarui:", error);
                        window.alert(error.message);
                        button.disabled = false;
                    }
                });
            });
            content.querySelectorAll("[data-customer-page]").forEach(function (button) {
                button.addEventListener("click", function () {
                    renderCustomers(Number(button.dataset.customerPage));
                });
            });
        } catch (error) {
            console.error("Pelanggan gagal dimuat:", error);
            content.innerHTML = '<div class="admin-empty" role="alert">Data pelanggan gagal dimuat: ' + escape(error.message) + '</div>';
        }
    }

    async function renderActivity() {
        try {
            const logs = await window.KnightShopDatabase.fetchActivityLogs();
            if (currentSection !== "activity") return;
            const rows = logs.map(function (log) {
                const date = new Date(String(log.created_at).replace(" ", "T"));
                const dateText = Number.isNaN(date.getTime()) ? "-" : date.toLocaleString("id-ID");
                return '<tr><td>' + escape(dateText) + '</td><td>' +
                    escape(log.user_name || "Akun dihapus") + '</td><td>' +
                    escape(log.action) + '</td><td>' + escape(log.description) + '</td></tr>';
            });
            content.innerHTML = '<div class="admin-section-heading"><div><h2>Log Aktivitas Admin</h2>' +
                '<p>Menampilkan maksimal 100 tindakan penting terbaru.</p></div></div>' +
                '<section class="admin-card">' +
                table(["Waktu", "Admin", "Aksi", "Detail"], rows, "Belum ada aktivitas tercatat.") +
                '</section>';
        } catch (error) {
            console.error("Log aktivitas gagal dimuat:", error);
            content.innerHTML = '<div class="admin-empty" role="alert">Log aktivitas gagal dimuat: ' + escape(error.message) + '</div>';
        }
    }
    function renderOrders() {
        const orders = safeOrders();
        content.innerHTML = '<div class="admin-section-heading"><div><h2>Kelola Pesanan</h2><p>Perbarui status pesanan pelanggan.</p></div></div>' +
            (orderLoadError ? '<p class="admin-note" role="alert">Pesanan MySQL gagal dimuat: ' + escape(orderLoadError) + '</p>' : '') +
            '<section class="admin-card">' + table(
                ["ID Pesanan", "Pelanggan", "Tanggal", "Total", "Status", "Bukti pembayaran"],
                orderRows(orders, true, true),
                "Belum ada pesanan masuk."
            ) + '</section>';
        content.querySelectorAll(".admin-order-status").forEach(function (select) {
            select.addEventListener("change", async function () {
                const previousStatus = orders.find(function (item) {
                    return item.id === select.dataset.orderId;
                });
                const originalStatus = previousStatus && previousStatus.status;
                select.disabled = true;
                try {
                    const order = orderRecords.find(function (item) {
                        return item.id === select.dataset.orderId;
                    });
                    if (!order) throw new Error("Pesanan tidak ditemukan.");
                    await window.KnightShopDatabase.updateOrderStatus(order.id, select.value);
                    order.status = select.value;
                    select.insertAdjacentHTML("afterend", '<span class="admin-pill is-done">Tersimpan</span>');
                    window.setTimeout(function () {
                        const message = select.parentElement.querySelector(".admin-pill");
                        if (message) message.remove();
                    }, 1600);
                } catch (error) {
                    console.error("Status pesanan gagal disimpan ke MySQL:", error);
                    window.alert("Status pesanan gagal disimpan ke MySQL: " + error.message);
                    if (originalStatus) select.value = originalStatus;
                    renderOrders();
                } finally {
                    select.disabled = false;
                }
            });
        });
        content.querySelectorAll(".admin-shipment-form").forEach(function (form) {
            form.addEventListener("submit", async function (event) {
                event.preventDefault();
                const button = form.querySelector('button[type="submit"]');
                button.disabled = true;
                try {
                    const result = await window.KnightShopDatabase.saveShipment({
                        order: form.dataset.shipmentOrder,
                        courier: form.elements.courier.value.trim(),
                        trackingNumber: form.elements.trackingNumber.value.trim()
                    });
                    const order = orderRecords.find(function (item) {
                        return item.id === form.dataset.shipmentOrder;
                    });
                    if (order) order.shipment = result.shipment;
                    await renderOrders();
                } catch (error) {
                    console.error("Informasi pengiriman gagal disimpan:", error);
                    window.alert(error.message || "Informasi pengiriman gagal disimpan.");
                    button.disabled = false;
                }
            });
        });
    }
    function renderPromotions() {
        content.innerHTML = '<div class="admin-section-heading"><div><h2>Promo &amp; Banner</h2><p>Daftar kode promo yang ditampilkan dan digunakan di web toko.</p></div></div>' +
            '<section class="admin-promo-grid">' + promotionList.map(function (promotion) {
                return '<article class="admin-promo"><span class="admin-pill">Promo aktif</span><p><strong>' +
                    escape(promotion[0]) + '</strong></p><p>' + escape(promotion[1]) + '</p></article>';
            }).join("") + '</section><p class="admin-note">Konten promo mengikuti pengaturan promo pada halaman web toko.</p>';
    }
    function reportDate(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "-";
        return date.toLocaleString("id-ID");
    }
    function reportDateKey(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";
        return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")].join("-");
    }
    function reportIsCancelled(order) {
        return ["dibatalkan", "gagal"].includes(String(order.status || "").toLocaleLowerCase("id"));
    }
    function reportRows(headers, records) {
        return table(headers, records.map(function (record) {
            return "<tr>" + record.map(function (value) {
                return "<td>" + escape(value) + "</td>";
            }).join("") + "</tr>";
        }), "Tidak ada data untuk periode ini.");
    }
    function reportSummary(items) {
        return '<div class="admin-stats">' + items.map(function (item) {
            return '<article class="admin-stat"><span class="admin-stat-label">' + escape(item.label) +
                '</span><strong>' + escape(item.value) + '</strong></article>';
        }).join("") + '</div>';
    }
    function renderReports() {
        const reportTypes = {
            sales: "Penjualan (Rentang Tanggal)",
            monthly: "Penjualan Bulanan",
            products: "Produk Terlaris",
            categories: "Kategori Terlaris",
            stock: "Stok Menipis & Habis",
            payments: "Ringkasan Pembayaran",
            customers: "Pelanggan Teratas"
        };
        const now = new Date();
        const currentMonth = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
        content.innerHTML = '<div class="admin-section-heading"><div><h2>Laporan Toko</h2><p>Pilih jenis laporan dan periode. Data bersumber dari pesanan dan katalog MySQL.</p></div></div>' +
            (orderLoadError ? '<p class="admin-note" role="alert">Pesanan MySQL gagal dimuat: ' + escape(orderLoadError) + '</p>' : '') +
            '<section class="admin-card admin-report-controls"><div class="admin-card-body">' +
            '<div class="admin-report-filters"><label>Jenis laporan<select id="reportType">' +
            Object.keys(reportTypes).map(function (key) {
                return '<option value="' + key + '">' + escape(reportTypes[key]) + '</option>';
            }).join("") + '</select></label>' +
            '<div class="admin-report-date-range" id="reportDateRange"><label>Dari tanggal<input id="reportFrom" type="date"></label>' +
            '<label>Sampai tanggal<input id="reportTo" type="date"></label></div>' +
            '<label class="admin-report-month" id="reportMonthField" hidden>Bulan<input id="reportMonth" type="month" value="' + currentMonth + '"></label>' +
            '<div class="admin-report-actions"><button class="admin-button-secondary" id="reportPrint" type="button">Cetak</button>' +
            '<button id="reportCsv" type="button">Unduh CSV</button></div></div>' +
            '<p class="admin-message" id="reportMessage" role="status"></p></div></section>' +
            '<div id="reportResults" aria-live="polite"></div>';

        const typeInput = document.getElementById("reportType");
        const fromInput = document.getElementById("reportFrom");
        const toInput = document.getElementById("reportTo");
        const monthInput = document.getElementById("reportMonth");
        const rangeFields = document.getElementById("reportDateRange");
        const monthField = document.getElementById("reportMonthField");
        const resultContainer = document.getElementById("reportResults");
        const message = document.getElementById("reportMessage");
        let currentReport = null;

        function buildReport() {
            const type = typeInput.value;
            const allOrders = safeOrders();
            let orders = allOrders;
            let period = "Semua tanggal";
            if (type === "monthly") {
                const month = monthInput.value;
                if (!month) return { error: "Pilih bulan untuk menampilkan laporan." };
                orders = allOrders.filter(function (order) {
                    return reportDateKey(order.createdAt).slice(0, 7) === month;
                });
                const parts = month.split("-");
                period = new Date(Number(parts[0]), Number(parts[1]) - 1, 1)
                    .toLocaleDateString("id-ID", { month: "long", year: "numeric" });
            } else if (type !== "stock") {
                const from = fromInput.value;
                const to = toInput.value;
                if (from && to && from > to) return { error: "Tanggal awal tidak boleh melewati tanggal akhir." };
                if (from || to) {
                    orders = allOrders.filter(function (order) {
                        const date = reportDateKey(order.createdAt);
                        return date && (!from || date >= from) && (!to || date <= to);
                    });
                }
                period = (from ? from : "Awal") + " s.d. " + (to ? to : "Sekarang");
            } else {
                period = "Stok terkini";
            }

            const validSales = orders.filter(function (order) {
                return !reportIsCancelled(order);
            });
            const revenue = validSales.reduce(function (sum, order) {
                return sum + (Number(order.total) || 0);
            }, 0);
            const sold = validSales.reduce(function (sum, order) {
                return sum + (Array.isArray(order.items) ? order.items.reduce(function (itemSum, item) {
                    return itemSum + (Number(item.quantity) || 0);
                }, 0) : 0);
            }, 0);
            const orderRecords = orders.map(function (order) {
                return [
                    order.id || "-",
                    order.customer && order.customer.name || "Pelanggan",
                    reportDate(order.createdAt),
                    order.payment || "-",
                    money(order.total),
                    order.status || "Diproses"
                ];
            });
            const result = {
                title: reportTypes[type],
                period: period,
                summary: [],
                headers: [],
                records: []
            };
            if (type === "sales" || type === "monthly") {
                result.summary = [
                    { label: "Total Penjualan", value: money(revenue) },
                    { label: "Jumlah Pesanan", value: String(orders.length) },
                    { label: "Produk Terjual", value: String(sold) },
                    {
                        label: "Pesanan Selesai",
                        value: String(orders.filter(function (order) {
                            return order.status === "Selesai";
                        }).length)
                    }
                ];
                result.headers = ["ID Pesanan", "Pelanggan", "Tanggal Pembelian", "Pembayaran", "Total", "Status Order"];
                result.records = orderRecords;
            } else if (type === "products" || type === "categories") {
                const totals = Object.create(null);
                validSales.forEach(function (order) {
                    (Array.isArray(order.items) ? order.items : []).forEach(function (item) {
                        const product = shop.products.find(function (entry) {
                            return entry.id === Number(item.id);
                        });
                        const name = type === "products" ? item.name || (product && product.name) || "Produk tidak diketahui" :
                            product && product.category || "Kategori tidak diketahui";
                        if (!totals[name]) totals[name] = { quantity: 0, revenue: 0 };
                        const quantity = Number(item.quantity) || 0;
                        totals[name].quantity += quantity;
                        totals[name].revenue += (Number(item.price) || 0) * quantity;
                    });
                });
                const ranked = Object.keys(totals).map(function (name) {
                    return [name, totals[name].quantity, money(totals[name].revenue)];
                }).sort(function (a, b) {
                    return b[1] - a[1];
                });
                result.summary = [
                    { label: "Produk Terjual", value: String(sold) },
                    { label: "Total Penjualan", value: money(revenue) }
                ];
                result.headers = [type === "products" ? "Produk" : "Kategori", "Jumlah Terjual", "Nilai Penjualan"];
                result.records = ranked;
            } else if (type === "stock") {
                const products = shop.products.filter(function (product) {
                    return Number(product.stock) <= 5;
                });
                result.summary = [
                    {
                        label: "Stok Habis",
                        value: String(products.filter(function (product) {
                            return Number(product.stock) <= 0;
                        }).length)
                    },
                    {
                        label: "Stok Menipis",
                        value: String(products.filter(function (product) {
                            return Number(product.stock) > 0;
                        }).length)
                    }
                ];
                result.headers = ["Produk", "Kategori", "Stok", "Kondisi"];
                result.records = products.map(function (product) {
                    return [product.name, product.category, Number(product.stock),
                        Number(product.stock) <= 0 ? "Habis" : "Menipis"];
                });
                result.period = "Stok terkini";
            } else if (type === "payments") {
                const totals = Object.create(null);
                orders.forEach(function (order) {
                    const method = order.payment || "Tidak diketahui";
                    if (!totals[method]) totals[method] = { count: 0, revenue: 0 };
                    totals[method].count += 1;
                    if (!reportIsCancelled(order)) totals[method].revenue += Number(order.total) || 0;
                });
                result.summary = [
                    { label: "Total Pembayaran", value: money(revenue) },
                    { label: "Jumlah Transaksi", value: String(orders.length) }
                ];
                result.headers = ["Metode Pembayaran", "Jumlah Pesanan", "Nilai Pembayaran"];
                result.records = Object.keys(totals).map(function (method) {
                    return [method, totals[method].count, money(totals[method].revenue)];
                }).sort(function (a, b) {
                    return b[1] - a[1];
                });
            } else {
                const customers = Object.create(null);
                orders.forEach(function (order) {
                    const customer = order.customer || {};
                    const key = String(customer.email || customer.name || "Pelanggan").toLocaleLowerCase("id");
                    if (!customers[key]) customers[key] = { name: customer.name || "Pelanggan", count: 0, revenue: 0, lastPurchase: "" };
                    customers[key].count += 1;
                    if (!reportIsCancelled(order)) customers[key].revenue += Number(order.total) || 0;
                    if (reportDateKey(order.createdAt) > customers[key].lastPurchase) {
                        customers[key].lastPurchase = reportDateKey(order.createdAt);
                    }
                });
                result.summary = [
                    { label: "Pelanggan", value: String(Object.keys(customers).length) },
                    { label: "Total Penjualan", value: money(revenue) }
                ];
                result.headers = ["Pelanggan", "Jumlah Pesanan", "Total Belanja", "Pembelian Terakhir"];
                result.records = Object.keys(customers)
                    .map(function (key) {
                        return customers[key];
                    })
                    .sort(function (a, b) {
                        return b.revenue - a.revenue;
                    })
                    .map(function (customer) {
                        return [customer.name, customer.count, money(customer.revenue), customer.lastPurchase || "-"];
                    });
            }
            return result;
        }

        function updateReport() {
            const type = typeInput.value;
            rangeFields.hidden = type === "monthly" || type === "stock";
            monthField.hidden = type !== "monthly";
            const report = buildReport();
            if (report.error) {
                currentReport = null;
                message.textContent = report.error;
                resultContainer.innerHTML = '<div class="admin-empty">' + escape(report.error) + '</div>';
                document.getElementById("reportCsv").disabled = true;
                return;
            }
            currentReport = report;
            message.textContent = "";
            document.getElementById("reportCsv").disabled = false;
            resultContainer.innerHTML = reportSummary(report.summary) +
                '<section class="admin-card"><div class="admin-card-heading"><h2>' + escape(report.title) +
                ' · ' + escape(report.period) + '</h2></div>' +
                reportRows(report.headers, report.records) + '</section>';
        }

        typeInput.addEventListener("change", updateReport);
        fromInput.addEventListener("change", updateReport);
        toInput.addEventListener("change", updateReport);
        monthInput.addEventListener("change", updateReport);
        document.getElementById("reportPrint").addEventListener("click", function () {
            window.print();
        });
        document.getElementById("reportCsv").addEventListener("click", function () {
            if (!currentReport) return;
            try {
                const csvCell = function (value) {
                    let text = String(value == null ? "" : value);
                    if (typeof value === "string" && /^[\s]*[=+\-@]/.test(text)) {
                        text = "'" + text;
                    }
                    return '"' + text.replace(/"/g, '""') + '"';
                };
                const csvRows = [
                    ["Laporan", currentReport.title],
                    ["Periode", currentReport.period],
                    []
                ];
                currentReport.summary.forEach(function (item) {
                    csvRows.push([item.label, item.value]);
                });
                csvRows.push([], currentReport.headers);
                currentReport.records.forEach(function (record) {
                    csvRows.push(record);
                });
                const csv = "\uFEFF" + csvRows.map(function (row) {
                    return row.map(csvCell).join(",");
                }).join("\r\n");
                const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
                const link = document.createElement("a");
                link.href = url;
                link.download = "laporan-knightshop-" + typeInput.value + ".csv";
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.setTimeout(function () {
                    URL.revokeObjectURL(url);
                }, 1000);
            } catch (error) {
                console.error("Laporan CSV tidak dapat dibuat.", error);
                window.alert("Laporan CSV gagal dibuat pada browser ini.");
            }
        });
        updateReport();
    }
    async function renderSettings() {
        try {
            const settings = await window.KnightShopDatabase.fetchSettings();
            content.innerHTML = '<div class="admin-section-heading"><div><h2>Pengaturan Toko</h2><p>Informasi toko tersimpan di MySQL.</p></div></div>' +
                '<section class="admin-card"><div class="admin-card-body"><form class="admin-settings" id="settingsForm">' +
                '<label>Nama toko<input name="storeName" maxlength="100" value="' + escape(settings.store_name || "KNIGHTSHOP") + '" required></label>' +
                '<label>Email kontak<input name="email" type="email" maxlength="120" value="' + escape(settings.store_email || "cs@tokosepatu.com") + '" required></label>' +
                '<label>Ongkos kirim tetap (Rp)<input name="shippingCost" type="number" min="0" max="10000000" step="1" value="' + escape(settings.flat_shipping_cost || "0") + '" required></label>' +
                '<label>Nama bank tujuan<input name="bankName" maxlength="80" value="' + escape(settings.bank_name || "") + '" required></label>' +
                '<label>Nomor rekening<input name="bankAccountNumber" maxlength="64" value="' + escape(settings.bank_account_number || "") + '" required></label>' +
                '<label>Nama pemilik rekening<input name="bankAccountName" maxlength="100" value="' + escape(settings.bank_account_name || "") + '" required></label>' +
                '<button type="submit">Simpan Pengaturan</button><p class="admin-message" id="adminMessage" role="status"></p></form></div></section>';
            document.getElementById("settingsForm").addEventListener("submit", async function (event) {
                event.preventDefault();
                const form = event.currentTarget;
                const button = form.querySelector('button[type="submit"]');
                button.disabled = true;
                try {
                    await window.KnightShopDatabase.saveSettings({
                        storeName: form.elements.storeName.value.trim(),
                        email: form.elements.email.value.trim(),
                        shippingCost: Number(form.elements.shippingCost.value),
                        bankName: form.elements.bankName.value.trim(),
                        bankAccountNumber: form.elements.bankAccountNumber.value.trim(),
                        bankAccountName: form.elements.bankAccountName.value.trim()
                    });
                    document.getElementById("adminMessage").textContent = "Pengaturan berhasil disimpan ke MySQL.";
                } catch (error) {
                    console.error("Pengaturan gagal disimpan ke MySQL:", error);
                    document.getElementById("adminMessage").textContent = error.message;
                } finally {
                    button.disabled = false;
                }
            });
        } catch (error) {
            console.error("Pengaturan MySQL gagal dimuat:", error);
            content.innerHTML = '<div class="admin-empty" role="alert">Pengaturan MySQL gagal dimuat: ' + escape(error.message) + '</div>';
        }
    }
    async function renderReviews() {
        content.innerHTML = '<div class="admin-section-heading"><div><h2>Kritik &amp; Saran Pelanggan</h2>' +
            '<p>Masukan produk dari pelanggan sebagai referensi evaluasi toko.</p></div></div>' +
            '<section class="admin-card"><div class="admin-empty">Memuat masukan pelanggan...</div></section>';
        try {
            const reviews = await window.KnightShopDatabase.fetchAdminReviews();
            if (currentSection !== "reviews") return;
            const rows = reviews.map(function (review) {
                const date = new Date(String(review.createdAt).replace(" ", "T"));
                const dateText = Number.isNaN(date.getTime()) ? "-" : date.toLocaleString("id-ID");
                const approval = review.isApproved
                    ? '<span class="admin-pill is-done">Ditampilkan</span>'
                    : '<span class="admin-pill is-low">Menunggu</span>';
                return '<tr><td>' + escape(dateText) + '</td><td>' + escape(review.customerName) +
                    '</td><td>' + escape(review.productName) + '</td><td><span class="admin-review-rating">★ ' +
                    Number(review.rating) + '/5</span></td><td class="admin-feedback-comment">' +
                    escape(review.comment) + '</td><td>' + approval + '</td></tr>';
            });
            content.innerHTML = '<div class="admin-section-heading"><div><h2>Kritik &amp; Saran Pelanggan</h2>' +
                '<p>Masukan produk dari pelanggan sebagai referensi evaluasi toko.</p></div></div>' +
                '<section class="admin-card">' +
                table(["Tanggal", "Pelanggan", "Produk", "Rating", "Kritik & Saran", "Status"], rows, "Belum ada masukan pelanggan.") +
                '</section>';
        } catch (error) {
            console.error("Kritik dan saran pelanggan gagal dimuat:", error);
            if (currentSection === "reviews") {
                content.innerHTML = '<div class="admin-empty" role="alert">Masukan pelanggan gagal dimuat: ' +
                    escape(error.message) + '</div>';
            }
        }
    }
    const renderers = {
        dashboard: renderDashboard,
        products: renderProducts,
        categories: renderCategories,
        brands: renderBrands,
        inventory: renderInventory,
        orders: renderOrders,
        customers: renderCustomers,
        reviews: renderReviews,
        promotions: renderPromotions,
        reports: renderReports,
        settings: renderSettings,
        activity: renderActivity
    };

    let currentSection = null;

    function openSection(section) {
        if (!renderers[section]) return;
        currentSection = section;
        title.textContent = sections[section];
        document.querySelectorAll(".admin-nav button").forEach(function (button) {
            const active = button.dataset.section === section;
            button.classList.toggle("is-active", active);
            if (active) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });
        renderers[section]();
    }
    window.addEventListener("knightshop-products-loaded", function () {
        if (currentSection && renderers[currentSection]) renderers[currentSection]();
    });

    document.addEventListener("DOMContentLoaded", async function () {
        await window.KnightShopAuth.ready;
        const session = window.KnightShopAuth.requireRole("admin", "admin.php");
        if (!session) return;
        document.getElementById("adminName").textContent = session.name;
        document.querySelector(".admin-avatar").textContent = session.name.trim().charAt(0).toUpperCase() || "A";
        try {
            orderRecords = await window.KnightShopDatabase.fetchOrders();
            orderLoadError = "";
        } catch (error) {
            console.error("Pesanan MySQL gagal dimuat:", error);
            orderRecords = [];
            orderLoadError = error.message;
        }
        document.querySelector(".admin-nav").addEventListener("click", function (event) {
            const button = event.target.closest("[data-section]");
            if (button) openSection(button.dataset.section);
        });
        content.addEventListener("click", function (event) {
            const button = event.target.closest("[data-open-section]");
            if (button) openSection(button.dataset.openSection);
        });
        document.getElementById("adminLogout").addEventListener("click", async function () {
            try {
                await window.KnightShopDatabase.logout();
                localStorage.removeItem("knightshop-session");
                localStorage.removeItem("knightshop-cart-user-" + session.id);
                window.location.href = "index.php";
            } catch (error) {
                console.error("Logout admin gagal:", error);
                window.alert("Tidak dapat keluar dari akun: " + error.message);
            }
        });
        openSection("dashboard");
    });
}());
