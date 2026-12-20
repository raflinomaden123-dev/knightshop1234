(function () {
    "use strict";

    const projectRoot = new URL("../", document.currentScript.src);
    const products = [
        {
            id: 1,
            name: "Smartphone Knight X",
            category: "Elektronik",
            price: 2499000,
            rating: 4.8,
            stock: 12,
            image: "assets/products/phone.jpg",
            description: "Smartphone dengan layar jernih, desain modern, dan performa andal untuk kegiatan sehari-hari."
        },
        {
            id: 2,
            name: "Kaos Casual Knight",
            category: "Fashion",
            price: 149000,
            rating: 4.7,
            stock: 24,
            image: "assets/products/shirt.jpg",
            description: "Kaos casual berbahan nyaman dengan potongan santai untuk aktivitas harian."
        },
        {
            id: 3,
            name: "Headphone Gaming Pro",
            category: "Gaming",
            price: 459000,
            rating: 4.9,
            stock: 9,
            image: "assets/products/headphones.jpg",
            description: "Headphone nyaman dengan suara jernih untuk bermain game dan menikmati musik."
        },
        {
            id: 4,
            name: "Lampu Meja Minimalis",
            category: "Perlengkapan Rumah",
            price: 229000,
            rating: 3.1,
            stock: 16,
            image: "assets/products/lamp.jpg",
            description: "Lampu meja bergaya minimalis untuk menerangi ruang kerja atau kamar."
        },
        {
            id: 5,
            name: "Smartwatch Active",
            category: "Elektronik",
            price: 899000,
            rating: 4.7,
            stock: 10,
            image: "assets/products/smartwatch.jpg",
            description: "Jam pintar untuk melihat notifikasi dan memantau aktivitas harian."
        },
        {
            id: 6,
            name: "Kamera Mirrorless Compact",
            category: "Elektronik",
            price: 4299000,
            rating: 4.8,
            stock: 5,
            image: "assets/products/camera.jpg",
            description: "Kamera ringkas untuk mengabadikan momen perjalanan dan kegiatan sehari-hari."
        },
        {
            id: 7,
            name: "Sneakers Casual",
            category: "Fashion",
            price: 799000,
            rating: 4.8,
            stock: 14,
            image: "assets/products/sneakers.jpg",
            description: "Sepatu casual bergaya sporty untuk menemani aktivitas harian."
        },
        {
            id: 8,
            name: "Tas Ransel Harian",
            category: "Fashion",
            price: 349000,
            rating: 4.6,
            stock: 18,
            image: "assets/products/backpack.jpg",
            description: "Tas ransel serbaguna untuk kuliah, kerja, atau bepergian."
        },
        {
            id: 9,
            name: "Mouse Gaming RGB",
            category: "Gaming",
            price: 299000,
            rating: 2.4,
            stock: 20,
            image: "assets/products/gaming-mouse.jpg",
            description: "Mouse gaming ergonomis untuk komputer dan bermain game."
        },
        {
            id: 10,
            name: "Controller Wireless",
            category: "Gaming",
            price: 749000,
            rating: 4.8,
            stock: 8,
            image: "assets/products/controller.jpg",
            description: "Controller nirkabel untuk pengalaman bermain yang lebih leluasa."
        },
        {
            id: 11,
            name: "Tumbler Stainless",
            category: "Perlengkapan Rumah",
            price: 129000,
            rating: 3.4,
            stock: 30,
            image: "assets/products/tumbler.jpg",
            description: "Botol minum praktis untuk rumah, kampus, atau perjalanan."
        },
        {
            id: 12,
            name: "Tanaman Hias Indoor",
            category: "Perlengkapan Rumah",
            price: 99000,
            rating: 4.6,
            stock: 11,
            image: "assets/products/plant.jpg",
            description: "Tanaman hias untuk memberi sentuhan hijau di rumah atau ruang kerja."
        },
        {
            id: 13,
            name: "Tablet Knight Tab 10",
            category: "Elektronik",
            price: 3299000,
            rating: 4.7,
            stock: 7,
            image: "assets/products/tablet.jpg",
            description: "Tablet layar besar untuk belajar, bekerja, membaca, dan menikmati hiburan."
        },
        {
            id: 14,
            name: "Speaker Bluetooth Portable",
            category: "Elektronik",
            price: 389000,
            rating: 4.5,
            stock: 15,
            image: "assets/products/speaker.jpg",
            description: "Speaker portabel dengan koneksi Bluetooth untuk mendengarkan musik di rumah maupun saat bepergian."
        },
        {
            id: 15,
            name: "Hoodie Casual Knight",
            category: "Fashion",
            price: 279000,
            rating: 4.6,
            stock: 20,
            image: "assets/products/hoodie.jpg",
            description: "Hoodie nyaman untuk aktivitas santai dengan desain kasual yang mudah dipadukan."
        },
        {
            id: 16,
            name: "Jam Tangan Minimalis",
            category: "Fashion",
            price: 459000,
            rating: 4.3,
            stock: 12,
            image: "assets/products/watch.jpg",
            description: "Jam tangan bergaya minimalis sebagai pelengkap penampilan sehari-hari."
        },
        {
            id: 17,
            name: "Keyboard Gaming Mechanical",
            category: "Gaming",
            price: 689000,
            rating: 4.7,
            stock: 10,
            image: "assets/products/keyboard.jpg",
            description: "Keyboard mekanikal untuk bermain game dan mengetik dengan respons tombol yang nyaman."
        },
        {
            id: 18,
            name: "Kursi Gaming Ergonomis",
            category: "Gaming",
            price: 1899000,
            rating: 4.4,
            stock: 6,
            image: "assets/products/gaming-chair.jpg",
            description: "Kursi gaming dengan sandaran tinggi untuk membantu menjaga kenyamanan saat bermain atau bekerja."
        },
        {
            id: 19,
            name: "Jam Dinding Minimalis",
            category: "Perlengkapan Rumah",
            price: 179000,
            rating: 4.2,
            stock: 14,
            image: "assets/products/wall-clock.jpg",
            description: "Jam dinding sederhana untuk melengkapi ruang keluarga, kamar, atau ruang kerja."
        },
        {
            id: 20,
            name: "Organizer Meja Serbaguna",
            category: "Perlengkapan Rumah",
            price: 89000,
            rating: 4.5,
            stock: 22,
            image: "assets/products/organizer.jpg",
            description: "Organizer untuk merapikan perlengkapan tulis dan barang kecil di meja kerja."
        },
        {
            id: 21,
            name: "Laptop KnightBook 14",
            category: "Elektronik",
            price: 7499000,
            rating: 4.8,
            stock: 8,
            image: "assets/products/laptop.webp",
            imageCredit: "System76 — GPLv3",
            imageSource: "https://commons.wikimedia.org/wiki/File:System76_product_darp8.webp",
            description: "Laptop ringan untuk belajar, bekerja, dan menjalankan aktivitas digital sehari-hari."
        },
        {
            id: 22,
            name: "Power Bank 20000 mAh",
            category: "Elektronik",
            price: 329000,
            rating: 4.6,
            stock: 17,
            image: "assets/products/power-bank.jpg",
            imageCredit: "Dinkun Chen — CC BY-SA 4.0",
            imageSource: "https://commons.wikimedia.org/wiki/File:SONY_CP-VC10_POWER_BANK.jpg",
            description: "Power bank berkapasitas besar untuk mengisi daya perangkat saat bepergian."
        },
        {
            id: 23,
            name: "Jaket Windbreaker",
            category: "Fashion",
            price: 389000,
            rating: 4.7,
            stock: 13,
            image: "assets/products/windbreaker.jpg",
            imageCredit: "Ingolfson — domain publik",
            imageSource: "https://commons.wikimedia.org/wiki/File:Windbreaker_Jacket,_Hood_Outside.jpg",
            description: "Jaket ringan bergaya kasual untuk aktivitas luar ruangan dan perjalanan."
        },
        {
            id: 24,
            name: "Celana Chino Casual",
            category: "Fashion",
            price: 299000,
            rating: 4.5,
            stock: 16,
            image: "assets/products/chino.jpg",
            imageCredit: "Kuha455405 — CC BY-SA 3.0",
            imageSource: "https://commons.wikimedia.org/wiki/File:Chino_pants.jpg",
            description: "Celana chino nyaman yang mudah dipadukan untuk gaya santai maupun semi-formal."
        },
        {
            id: 25,
            name: "Mikrofon USB Gaming",
            category: "Gaming",
            price: 549000,
            rating: 4.7,
            stock: 9,
            image: "assets/products/microphone.jpg",
            imageCredit: "Evan-Amos — domain publik",
            imageSource: "https://commons.wikimedia.org/wiki/File:USB-Microphone.jpg",
            description: "Mikrofon USB untuk komunikasi dalam game, streaming, dan rapat daring."
        },
        {
            id: 26,
            name: "Mousepad Gaming XL",
            category: "Gaming",
            price: 159000,
            rating: 4.4,
            stock: 21,
            image: "assets/products/mousepad.jpg",
            imageCredit: "ILMur — CC BY-SA 3.0",
            imageSource: "https://commons.wikimedia.org/wiki/File:Mousepad_designed_as_a_carpet.jpg",
            description: "Mousepad berukuran besar dengan permukaan halus untuk pergerakan mouse yang leluasa."
        },
        {
            id: 27,
            name: "Rak Dinding Serbaguna",
            category: "Perlengkapan Rumah",
            price: 219000,
            rating: 4.5,
            stock: 10,
            image: "assets/products/wall-shelf.jpg",
            imageCredit: "katherine raz — CC BY 2.0",
            imageSource: "https://commons.wikimedia.org/wiki/File:Danish_modern_wall_shelf_(3364857538).jpg",
            description: "Rak dinding praktis untuk menyimpan dan menata dekorasi atau barang kecil."
        },
        {
            id: 28,
            name: "Bantal Sofa Dekoratif",
            category: "Perlengkapan Rumah",
            price: 119000,
            rating: 4.3,
            stock: 18,
            image: "assets/products/cushion.jpg",
            imageCredit: "Dawid Skalec — CC BY-SA 4.0",
            imageSource: "https://commons.wikimedia.org/wiki/File:Decorative_pillows_for_the_couch.JPG",
            description: "Bantal dekoratif yang menambah kenyamanan dan warna pada ruang keluarga."
        }
    ];
    const productCategories = ["Sneakers", "Running", "Formal", "Boots"];

    function readStorage(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : value;
        } catch (error) {
            console.error("Penyimpanan browser tidak dapat dibaca.", error);
            return fallback;
        }
    }

    function cartStorageKey() {
        const session = window.KnightShopAuth && window.KnightShopAuth.getSession();
        return session ? "knightshop-cart-user-" + session.id : "knightshop-cart";
    }

    function readCart() {
        try {
            const raw = readStorage(cartStorageKey(), "[]");
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) throw new Error("Format keranjang tidak valid.");
            return parsed.filter(function (item) {
                const product = item && products.find(function (entry) { return entry.id === item.id; });
                if (!product || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
                    return false;
                }
                if (item.variantId) {
                    const variant = (product.variants || []).find(function (entry) {
                        return entry.id === Number(item.variantId);
                    });
                    return Boolean(variant && item.quantity <= variant.stock);
                }
                return item.quantity <= product.stock;
            });
        } catch (error) {
            console.error("Keranjang tidak dapat dibaca.", error);
            return [];
        }
    }

    function saveCart(cart) {
        try {
            const session = window.KnightShopAuth && window.KnightShopAuth.getSession();
            const storageKey = session ? "knightshop-cart-user-" + session.id : "knightshop-cart";
            localStorage.setItem(storageKey, JSON.stringify(cart));
            if (session && session.role === "customer" && window.KnightShopDatabase) {
                window.KnightShopDatabase.saveCart(cart).then(function (savedCart) {
                    localStorage.setItem(storageKey, JSON.stringify(savedCart));
                    updateCartCount();
                    window.dispatchEvent(new Event("knightshop-cart-loaded"));
                }).catch(function (error) {
                    console.error("Keranjang gagal disimpan ke MySQL:", error);
                    window.alert("Keranjang gagal disimpan ke MySQL: " + error.message);
                });
            }
            return true;
        } catch (error) {
            console.error("Keranjang tidak dapat disimpan.", error);
            alert("Keranjang tidak dapat disimpan di browser ini.");
            return false;
        }
    }

    function saveVoucherCode(code) {
        try {
            if (code) localStorage.setItem("knightshop-voucher", code);
            else localStorage.removeItem("knightshop-voucher");
            return true;
        } catch (error) {
            console.error("Voucher tidak dapat disimpan.", error);
            return false;
        }
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
    }

    function productRating(product) {
        const rating = Number(product.rating);
        if (product.ratingSource === "customer") {
            return '<p class="product-rating" aria-label="Rating pelanggan ' + rating.toFixed(1) + ' dari 5">★ ' +
                rating.toFixed(1) + ' <small>(' + Number(product.reviewCount) + ' ulasan)</small></p>';
        }
        if (product.ratingSource === "demo") {
            return '<p class="product-rating" aria-label="Rating contoh ' + rating.toFixed(1) + ' dari 5">★ ' +
                rating.toFixed(1) + ' <small>Contoh, bukan ulasan pelanggan</small></p>';
        }
        return '<p class="product-rating">Belum ada ulasan</p>';
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
        });
    }

    function productImage(product, className, loading) {
        const classAttribute = className
            ? ' class="' + escapeHtml(className) + '"'
            : "";
        const loadingAttribute = loading
            ? ' loading="' + escapeHtml(loading) + '"'
            : "";
        const source = new URL(product.image, projectRoot).href;
        const fallback = new URL("assets/products/image-unavailable.svg", projectRoot).href;
        return '<img' + classAttribute + ' src="' + escapeHtml(source) + '" alt="' +
            escapeHtml(product.name) + '" decoding="async"' + loadingAttribute +
            ' onerror="this.onerror=null;this.src=\'' + escapeHtml(fallback) + '\'">';
    }

    function productImageCredit(product) {
        if (!product.imageCredit || !product.imageSource) return "";
        return '<p class="photo-credit"><a href="' +
            escapeHtml(product.imageSource) +
            '" target="_blank" rel="noopener noreferrer">Foto: ' +
            escapeHtml(product.imageCredit) +
            "</a></p>";
    }

    function updateCartCount() {
        const element = document.getElementById("cartCount");
        if (element)         element.textContent = String(readCart().reduce(function (sum, item) {
            return sum + item.quantity;
        }, 0));
    }

    function showCartFeedback(product, variant) {
        let feedback = document.getElementById("cartFeedback");
        if (!feedback) {
            feedback = document.createElement("div");
            feedback.id = "cartFeedback";
            feedback.className = "cart-feedback";
            feedback.setAttribute("role", "status");
            feedback.setAttribute("aria-live", "polite");
            document.body.appendChild(feedback);
        }

        const message = document.createElement("span");
        message.textContent = product.name +
            (variant ? " · ukuran " + variant.size + " / " + variant.color : "") +
            " berhasil ditambahkan ke keranjang.";

        const link = document.createElement("a");
        link.href = "cart.php";
        link.textContent = "Lihat keranjang dan lanjut ke pembayaran";

        feedback.replaceChildren(message, link);
    }

    function addToCart(productId, selectedVariantId) {
        const product = products.find(function (item) { return item.id === Number(productId); });
        if (!product) {
            alert("Produk tidak ditemukan.");
            return;
        }
        const variants = (product.variants || []).filter(function (variant) {
            return Number(variant.stock) > 0;
        });
        let variant = null;
        if (variants.length) {
            variant = variants.find(function (entry) {
                return entry.id === Number(selectedVariantId);
            });
            if (!variant && variants.length === 1) variant = variants[0];
            if (!variant) {
                window.location.href = "detail.php?id=" + encodeURIComponent(product.id);
                return;
            }
        }
        const cart = readCart();
        const item = cart.find(function (entry) {
            return variant
                ? Number(entry.variantId) === variant.id
                : !entry.variantId && entry.id === product.id;
        });
        const stock = variant ? variant.stock : product.stock;
        if (item && item.quantity >= Math.min(stock, 99)) {
            alert("Jumlah sudah mencapai stok yang tersedia.");
            return;
        }
        if (item) item.quantity += 1;
        else if (stock > 0) {
            const cartItem = { id: product.id, quantity: 1 };
            if (variant) {
                cartItem.variantId = variant.id;
                cartItem.size = variant.size;
                cartItem.color = variant.color;
                cartItem.price = variant.price;
            }
            cart.push(cartItem);
        }
        else {
            alert("Produk sedang habis.");
            return;
        }
        if (saveCart(cart)) {
            updateCartCount();
            showCartFeedback(product, variant);
        }
    }

    function updateCartQuantity(productId, change, variantId) {
        const cart = readCart();
        const item = cart.find(function (entry) {
            return variantId
                ? Number(entry.variantId) === Number(variantId)
                : entry.id === Number(productId);
        });
        const product = products.find(function (entry) { return entry.id === Number(productId); });
        if (!item || !product || !Number.isInteger(change)) return false;
        const next = item.quantity + change;
        const variant = variantId && (product.variants || []).find(function (entry) {
            return entry.id === Number(variantId);
        });
        const stock = variant ? variant.stock : product.stock;
        if (next > Math.min(stock, 99)) return false;
        const updated = cart.filter(function (entry) {
            return variantId ? Number(entry.variantId) !== Number(variantId) || next > 0 :
                entry.id !== item.id || next > 0;
        });
        if (next > 0) {
            updated.find(function (entry) {
                return variantId ? Number(entry.variantId) === Number(variantId) : entry.id === item.id;
            }).quantity = next;
        }
        if (!saveCart(updated)) return false;
        updateCartCount();
        return true;
    }

    function get1111Campaign() {
        const now = new Date();
        let year = now.getFullYear();
        let startsAt = new Date(year, 10, 11, 0, 0, 0);
        let endsAt = new Date(year, 10, 11, 23, 59, 59, 999);
        if (now > endsAt) {
            year += 1;
            startsAt = new Date(year, 10, 11, 0, 0, 0);
            endsAt = new Date(year, 10, 11, 23, 59, 59, 999);
        }
        return { startsAt: startsAt, endsAt: endsAt, isActive: now >= startsAt && now <= endsAt };
    }

    window.KnightShop = {
        products: products, productCategories: productCategories,
        readCart: readCart, saveCart: saveCart, saveVoucherCode: saveVoucherCode,
        getVoucherCode: function () { return readStorage("knightshop-voucher", ""); },
        get1111Campaign: get1111Campaign,
        formatCurrency: formatCurrency, productRating: productRating, escapeHtml: escapeHtml, productImage: productImage,
        productImageCredit: productImageCredit,
        updateCartCount: updateCartCount, addToCart: addToCart, updateCartQuantity: updateCartQuantity
    };
    function setCatalogStatus(message) {
        const status = document.getElementById("catalogStatus");
        if (status) {
            status.textContent = message;
            status.hidden = !message;
        }
    }

    if (window.KnightShopDatabase) {
        products.splice(0, products.length);
        setCatalogStatus("Memuat katalog dari MySQL...");
        window.KnightShopDatabase.fetchProducts().then(function (databaseProducts) {
            products.splice(0, products.length);
            const categories = [];
            databaseProducts.forEach(function (product) {
                if (product.category && !categories.includes(String(product.category))) {
                    categories.push(String(product.category));
                }
                products.push({
                    id: Number(product.id),
                    name: String(product.name),
                    category: String(product.category),
                    price: Number(product.price),
                    rating: Number(product.rating),
                    ratingSource: String(product.ratingSource),
                    reviewCount: Number(product.reviewCount),
                    isFeatured: Boolean(product.isFeatured),
                    stock: Number(product.stock),
                    image: String(product.image),
                    description: String(product.description),
                    imageCredit: String(product.imageCredit || ""),
                    imageSource: String(product.imageSource || ""),
                    variants: Array.isArray(product.variants) ? product.variants.map(function (variant) {
                        return {
                            id: Number(variant.id),
                            size: String(variant.size),
                            color: String(variant.color),
                            price: Number(variant.price),
                            stock: Number(variant.stock)
                        };
                    }) : []
                });
            });
            productCategories.splice(0, productCategories.length, ...categories);
            setCatalogStatus(products.length ? "" : "Belum ada produk aktif di database.");
            window.dispatchEvent(new Event("knightshop-products-loaded"));
        }).catch(function (error) {
            products.splice(0, products.length);
            setCatalogStatus(error.message);
            console.error("Katalog MySQL gagal dimuat.", error);
            window.dispatchEvent(new Event("knightshop-products-loaded"));
        });
    }
    window.addToCart = addToCart;
    document.addEventListener("DOMContentLoaded", updateCartCount);
    window.addEventListener("knightshop-session-loaded", function () {
        updateCartCount();
        const session = window.KnightShopAuth && window.KnightShopAuth.getSession();
        if (!session || session.role !== "customer" || !window.KnightShopDatabase) {
            window.dispatchEvent(new Event("knightshop-cart-loaded"));
            return;
        }
        window.KnightShopDatabase.fetchCart().then(function (cart) {
            localStorage.setItem("knightshop-cart-user-" + session.id, JSON.stringify(cart));
            updateCartCount();
            window.dispatchEvent(new Event("knightshop-cart-loaded"));
        }).catch(function (error) {
            console.error("Keranjang MySQL gagal dimuat:", error);
            window.dispatchEvent(new CustomEvent("knightshop-storage-error", {
                detail: { message: "Keranjang MySQL gagal dimuat: " + error.message }
            }));
        });
    });
    window.addEventListener("storage", function (event) {
        if (event.key === "knightshop-cart" ||
            (event.key && event.key.indexOf("knightshop-cart-user-") === 0)) {
            updateCartCount();
        }
    });
}());
