(function () {
    "use strict";

    const shop = window.KnightShop;
    const PROMOTIONS = {
        KNIGHT100: { type: "percent", value: 0.10, maxDiscount: 100000, minSubtotal: 300000 },
        HEMAT50: { type: "fixed", value: 50000, minSubtotal: 500000 },
        NEWUSER15: { type: "percent", value: 0.15, maxDiscount: 75000, minSubtotal: 250000 },
        BELANJA20: { type: "percent", value: 0.20, maxDiscount: 150000, minSubtotal: 1000000 },
        WEEKEND10: { type: "percent", value: 0.10, maxDiscount: 50000, minSubtotal: 200000 },
        FLASH25: { type: "fixed", value: 25000, minSubtotal: 150000 },
        FLASH1111: { type: "percent", value: 0.25, maxDiscount: 150000, minSubtotal: 250000, eventOnly: true }
    };
    let savedAddresses = [];
    let shippingCost = 0;
    let checkoutOptionsReady = false;
    let checkoutOptions = {};

    function getItems() {
        return shop.readCart().map(function (item) {
            const product = shop.products.find(function (entry) { return entry.id === item.id; });
            return product ? {
                product: product,
                quantity: item.quantity,
                price: Number(item.price) || product.price,
                variant: item.size ? "Ukuran " + item.size + " / " + (item.color || "") : ""
            } : null;
        }).filter(Boolean);
    }
    function discountFor(subtotal, code) {
        if (!code) return { amount: 0, message: "", valid: true };
        const normalizedCode = code.trim().toUpperCase();
        const promotion = PROMOTIONS[normalizedCode];
        if (!promotion) return { amount: 0, message: "Kode promo tidak valid.", valid: false, code: "" };
        if (promotion.eventOnly && !shop.get1111Campaign().isActive) {
            return { amount: 0, message: "Voucher FLASH1111 hanya berlaku pada 11 November.", valid: false, code: "" };
        }
        if (subtotal < promotion.minSubtotal) {
            return {
                amount: 0,
                message: "Minimal belanja untuk promo ini " + shop.formatCurrency(promotion.minSubtotal) + ".",
                valid: true,
                code: normalizedCode
            };
        }
        const amount = promotion.type === "fixed" ? promotion.value :
            Math.min(Math.floor(subtotal * promotion.value), promotion.maxDiscount);
        return {
            amount: amount,
            message: "Promo " + normalizedCode + " berhasil diterapkan.",
            valid: true,
            code: normalizedCode
        };
    }
    function renderSummary() {
        const items = getItems();
        const summary = document.getElementById("checkoutSummary");
        const submit = document.getElementById("checkoutOrderButton");
        if (!items.length) {
            summary.innerHTML = '<div class="checkout-summary-heading"><span>RINGKASAN BELANJA</span>' +
                '<h2>Pesanan kamu</h2></div><p>Keranjang masih kosong. ' +
                '<a href="product.php">Pilih produk</a>.</p>';
            submit.disabled = true;
            return;
        }
        submit.disabled = !checkoutOptionsReady;
        const input = document.getElementById("voucherCode");
        const subtotal = items.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
        const voucher = discountFor(subtotal, input.value);
        document.getElementById("voucherMessage").textContent = voucher.message;
        document.getElementById("voucherMessage").classList.toggle("is-error",
            !voucher.valid || Boolean(voucher.code && !voucher.amount));
        document.getElementById("voucherMessage").classList.toggle("is-success", voucher.amount > 0);
        shop.saveVoucherCode(voucher.valid ? voucher.code : "");
        summary.innerHTML = '<div class="checkout-summary-heading"><span>RINGKASAN BELANJA</span>' +
            '<h2>Pesanan kamu</h2></div><ul class="summary-list">' + items.map(function (item) {
            return '<li><span>' + shop.escapeHtml(item.product.name) +
                (item.variant ? ' · ' + shop.escapeHtml(item.variant) : '') + ' × ' + item.quantity +
                '</span><strong>' + shop.formatCurrency(item.price * item.quantity) + '</strong></li>';
        }).join("") + '</ul><div class="summary-calculation"><p><span>Subtotal</span><strong>' +
            shop.formatCurrency(subtotal) + '</strong></p>' +
            (voucher.amount ? '<p class="discount-row"><span>Diskon</span><strong>−' + shop.formatCurrency(voucher.amount) +
                '</strong></p>' : '') + '<p><span>Ongkos kirim</span><strong>' +
            shop.formatCurrency(shippingCost) + '</strong></p><p class="summary-total"><strong>Total</strong><strong>' +
            shop.formatCurrency(subtotal - voucher.amount + shippingCost) + '</strong></p></div>';
    }
    function applyVoucher() {
        renderSummary();
    }

    function updatePaymentMethod() {
        const selected = document.querySelector('input[name="paymentType"]:checked');
        const nonCashMethods = document.getElementById("nonCashMethods");
        const instructions = document.getElementById("paymentInstructions");
        const isNonCash = Boolean(selected && selected.value === "noncash");
        document.querySelectorAll(".payment-type-card").forEach(function (card) {
            card.classList.toggle("is-selected", card.querySelector("input").checked);
        });
        nonCashMethods.hidden = !isNonCash;
        if (!isNonCash) {
            instructions.textContent = "Pembayaran dilakukan tunai kepada kurir saat pesanan diterima.";
            return;
        }
        const method = document.getElementById("paymentMethod").value;
        if (method.indexOf("Transfer Bank") === 0) {
            const bankDetails = checkoutOptions.bankName && checkoutOptions.bankAccountNumber
                ? checkoutOptions.bankName + " · " + checkoutOptions.bankAccountNumber +
                    (checkoutOptions.bankAccountName ? " a.n. " + checkoutOptions.bankAccountName : "")
                : "Hubungi admin untuk mendapatkan rekening tujuan.";
            instructions.textContent = "Transfer ke " + bankDetails +
                ". Unggah bukti transfer di halaman Histori Belanja.";
            return;
        }
        instructions.textContent = "Pembayaran " + method +
            " diproses manual. Tunggu instruksi admin, lalu unggah bukti pembayaran di halaman Histori Belanja.";
    }
    async function placeOrder() {
        const submit = document.getElementById("checkoutOrderButton");
        if (submit.disabled) return;
        const items = getItems();
        if (!items.length) { alert("Keranjang masih kosong."); return; }
        const session = window.KnightShopAuth.requireRole("customer", "checkout.php");
        if (!session) {
            return;
        }
        const name = document.getElementById("name").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const address = document.getElementById("address").value.trim();
        if (!name || !phone || !address) { alert("Lengkapi nama, nomor HP, dan alamat."); return; }
        if (!/^(?:\+62|62|0)8[1-9][0-9]{7,11}$/.test(phone.replace(/[\s()-]/g, ""))) {
            alert("Masukkan nomor HP Indonesia yang valid.");
            document.getElementById("phone").focus();
            return;
        }
        const paymentType = document.querySelector('input[name="paymentType"]:checked');
        const method = paymentType.value === "cash" ? "Tunai (COD)" :
            document.getElementById("paymentMethod").value;
        const voucherCode = document.getElementById("voucherCode").value;
        const subtotal = items.reduce(function (sum, item) { return sum + item.price * item.quantity; }, 0);
        const voucher = discountFor(subtotal, voucherCode);
        if (!voucher.valid) { renderSummary(); return; }
        submit.disabled = true;
        const message = document.getElementById("orderMessage");
        message.textContent = "Menyimpan pesanan ke MySQL...";
        let order;
        try {
            order = await window.KnightShopDatabase.createOrder({
                name: name,
                phone: phone,
                address: address,
                payment: method,
                voucherCode: voucher.code || "",
            });
        } catch (error) {
            console.error("Pesanan gagal disimpan ke MySQL:", error);
            message.textContent = error.message || "Pesanan gagal disimpan. Silakan coba kembali.";
            submit.disabled = false;
            return;
        }
        shop.saveCart([]);
        shop.saveVoucherCode("");
        shop.updateCartCount();
        message.textContent = "Pesanan " + order.id + " tersimpan di database MySQL dengan metode " + method + ".";
        if (paymentType.value === "noncash") message.textContent += " Tunggu instruksi resmi sebelum membayar.";
        document.getElementById("orderHistoryLink").hidden = false;
        renderSummary();
    }

    function selectSavedAddress() {
        const selectedId = Number(document.getElementById("savedAddressSelect").value);
        const address = savedAddresses.find(function (item) {
            return item.id === selectedId;
        });
        if (!address) return;
        document.getElementById("name").value = address.recipientName;
        document.getElementById("phone").value = address.phone;
        document.getElementById("address").value = [
            address.addressLine,
            address.city,
            address.province,
            address.postalCode
        ].filter(Boolean).join(", ");
    }

    async function loadSavedAddresses() {
        const select = document.getElementById("savedAddressSelect");
        const status = document.getElementById("savedAddressStatus");
        try {
            const result = await window.KnightShopDatabase.fetchAccount();
            savedAddresses = result.addresses;
            select.innerHTML = '<option value="">Isi alamat baru</option>' +
                savedAddresses.map(function (address) {
                    return '<option value="' + address.id + '">' +
                        shop.escapeHtml(address.label) + ' — ' +
                        shop.escapeHtml(address.recipientName) + '</option>';
                }).join("");
            const defaultAddress = savedAddresses.find(function (address) {
                return address.isDefault;
            });
            if (defaultAddress) {
                select.value = String(defaultAddress.id);
                selectSavedAddress();
            }
            if (!savedAddresses.length) {
                status.textContent = "Belum ada alamat tersimpan. Anda dapat mengelolanya dari Akun Saya.";
            }
        } catch (error) {
            console.error("Alamat tersimpan gagal dimuat:", error);
            status.textContent = "Alamat tersimpan tidak dapat dimuat. Silakan isi alamat secara manual.";
        }
    }

    async function loadCheckoutOptions() {
        const status = document.getElementById("savedAddressStatus");
        try {
            const options = await window.KnightShopDatabase.fetchCheckoutOptions();
            checkoutOptions = options;
            shippingCost = Number(options.shippingCost);
            if (!Number.isFinite(shippingCost) || shippingCost < 0) {
                throw new Error("Biaya pengiriman dari server tidak valid.");
            }
            checkoutOptionsReady = true;
            renderSummary();
        } catch (error) {
            console.error("Biaya checkout gagal dimuat:", error);
            status.textContent = "Biaya pengiriman gagal dimuat. Muat ulang halaman sebelum membuat pesanan.";
            document.getElementById("checkoutOrderButton").disabled = true;
        }
    }

    window.applyVoucher = applyVoucher;
    window.placeOrder = placeOrder;
    document.addEventListener("DOMContentLoaded", async function () {
        await window.KnightShopAuth.ready;
        const session = window.KnightShopAuth.requireRole("customer", "checkout.php");
        if (!session) {
            return;
        }
        document.getElementById("name").value = session.name;
        document.getElementById("voucherCode").value = shop.getVoucherCode();
        document.getElementById("savedAddressSelect").addEventListener("change", selectSavedAddress);
        await Promise.all([loadSavedAddresses(), loadCheckoutOptions()]);
        document.getElementById("voucherCode").addEventListener("input", renderSummary);
        document.querySelectorAll('input[name="paymentType"]').forEach(function (radio) {
            radio.addEventListener("change", updatePaymentMethod);
        });
        document.getElementById("paymentMethod").addEventListener("change", updatePaymentMethod);
        updatePaymentMethod();
        renderSummary();
    });
    window.addEventListener("knightshop-products-loaded", renderSummary);
    window.addEventListener("knightshop-cart-loaded", renderSummary);
}());
