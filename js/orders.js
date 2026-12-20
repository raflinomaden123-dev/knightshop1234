(function () {
    "use strict";

    async function renderOrders() {
        const auth = window.KnightShopAuth;
        const container = document.getElementById("orderHistory");
        await auth.ready;
        const session = auth.requireRole("customer", "orders.php");
        if (!session) {
            return;
        }
        container.textContent = "Memuat histori pesanan dari MySQL...";
        try {
            const orders = await window.KnightShopDatabase.fetchOrders();
            renderOrderList(container, orders, session);
        } catch (error) {
            console.error("Histori MySQL tidak dapat dimuat:", error);
            container.textContent = "Histori MySQL gagal dimuat: " + error.message;
        }
    }

    function renderOrderList(container, orders, session) {
        const mine = orders.filter(function (order) {
            return order && order.customer && order.customer.email === session.email;
        });
        if (!mine.length) {
            container.innerHTML = '<div class="empty-state"><p>Belum ada histori belanja untuk akun ini.</p><a class="btn" href="product.php">Mulai Belanja</a></div>';
            return;
        }
        container.innerHTML = mine.map(function (order) {
            const date = new Date(order.createdAt);
            const formattedDate = Number.isNaN(date.getTime()) ? "-" : date.toLocaleString("id-ID");
            const items = Array.isArray(order.items) ? order.items : [];
            const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
            const actions = (order.canCancel
                ? '<button class="btn order-action" type="button" data-order-action="cancel" data-order-id="' +
                    window.KnightShop.escapeHtml(order.id) + '">Batalkan pesanan</button>'
                : '') + (order.canConfirmDelivery
                ? '<button class="btn order-action" type="button" data-order-action="confirm-delivery" data-order-id="' +
                    window.KnightShop.escapeHtml(order.id) + '">Konfirmasi barang diterima</button>'
                : '');
            const paymentStatusLabels = {
                unpaid: "Belum dibayar",
                waiting_verification: "Menunggu verifikasi",
                verified: "Terverifikasi",
                rejected: "Ditolak"
            };
            const paymentProofForm = order.status === "Menunggu konfirmasi" &&
                order.payment !== "Tunai (COD)" &&
                ["unpaid", "rejected"].includes(order.paymentStatus)
                ? '<form class="payment-proof-form" data-payment-order="' +
                    window.KnightShop.escapeHtml(order.id) + '"><label>Unggah bukti transfer (JPG, PNG, WebP, PDF; maksimal 5 MB)' +
                    '<input type="file" name="proof" accept="image/jpeg,image/png,image/webp,application/pdf" required></label>' +
                    '<button type="submit">Kirim bukti pembayaran</button></form>'
                : '';
            return '<article class="order-card"><div class="order-card-heading"><div><h2>Pesanan ' +
                window.KnightShop.escapeHtml(order.id) + '</h2><p>' + window.KnightShop.escapeHtml(formattedDate) +
                '</p></div><strong>' + window.KnightShop.escapeHtml(order.status || "Diproses") +
                '</strong></div><ul class="order-items">' + items.map(function (item) {
                    return '<li><span>' + window.KnightShop.escapeHtml(item.name) +
                        (item.variant ? ' · ' + window.KnightShop.escapeHtml(item.variant) : '') + ' × ' +
                        Number(item.quantity) + '</span><strong>' +
                        window.KnightShop.formatCurrency(Number(item.price) * Number(item.quantity)) +
                        '</strong></li>';
                }).join("") + '</ul><div class="order-card-total"><span>Pembayaran: ' +
                window.KnightShop.escapeHtml(order.payment) +
                (order.voucherCode && Number(order.discount) > 0
                    ? '<br>Promo ' + window.KnightShop.escapeHtml(order.voucherCode) + ': −' +
                        window.KnightShop.formatCurrency(Number(order.discount))
                    : '') + '</span><strong>Total: ' +
                window.KnightShop.formatCurrency(Number(order.total)) +
                '</strong></div><p>Status pembayaran: ' +
                window.KnightShop.escapeHtml(paymentStatusLabels[order.paymentStatus] || "Belum dibayar") +
                (order.shipment && order.shipment.trackingNumber
                    ? '<br>Kurir: ' + window.KnightShop.escapeHtml(order.shipment.courier) +
                        '<br>Resi: ' + window.KnightShop.escapeHtml(order.shipment.trackingNumber)
                    : '') + '</p>' +
                paymentProofForm +
                (history.length ? '<details class="order-status-history"><summary>Riwayat status</summary><ol>' +
                    history.map(function (entry) {
                        return '<li><strong>' + window.KnightShop.escapeHtml(entry.status) +
                            '</strong> · ' + window.KnightShop.escapeHtml(entry.note) +
                            '<small>' + window.KnightShop.escapeHtml(new Date(entry.createdAt).toLocaleString("id-ID")) +
                            '</small></li>';
                    }).join("") + '</ol></details>' : '') +
                (actions ? '<div class="order-actions">' + actions + '</div>' : '') + '</article>';
        }).join("");
    }

    document.getElementById("orderHistory").addEventListener("click", async function (event) {
        const button = event.target.closest("[data-order-action]");
        if (!button) return;
        const action = button.dataset.orderAction;
        const prompt = action === "cancel"
            ? "Batalkan pesanan ini? Stok produk akan dikembalikan."
            : "Konfirmasi bahwa barang sudah diterima?";
        if (!window.confirm(prompt)) return;
        button.disabled = true;
        try {
            await window.KnightShopDatabase.updateCustomerOrderStatus(button.dataset.orderId, action);
            await renderOrders();
        } catch (error) {
            console.error("Status pesanan pelanggan gagal diperbarui:", error);
            window.alert(error.message || "Status pesanan gagal diperbarui.");
            button.disabled = false;
        }
    });

    document.getElementById("orderHistory").addEventListener("submit", async function (event) {
        const form = event.target.closest(".payment-proof-form");
        if (!form) return;
        event.preventDefault();
        const file = form.elements.proof.files[0];
        if (!file || file.size > 5 * 1024 * 1024) {
            window.alert("Pilih file bukti pembayaran dengan ukuran maksimal 5 MB.");
            return;
        }
        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        try {
            await window.KnightShopDatabase.uploadPaymentProof(form.dataset.paymentOrder, file);
            await renderOrders();
        } catch (error) {
            console.error("Bukti pembayaran gagal diunggah:", error);
            window.alert(error.message || "Bukti pembayaran gagal diunggah.");
            button.disabled = false;
        }
    });

    document.addEventListener("DOMContentLoaded", renderOrders);
}());
