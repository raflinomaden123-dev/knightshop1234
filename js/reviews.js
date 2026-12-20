(function () {
    "use strict";

    const shop = window.KnightShop;
    const database = window.KnightShopDatabase;
    const productId = Number(new URLSearchParams(location.search).get("id"));
    const feedbackSection = document.getElementById("productFeedback");
    const feedbackList = document.getElementById("feedbackList");
    const formContainer = document.getElementById("feedbackFormContainer");

    function formatDate(value) {
        const date = new Date(String(value).replace(" ", "T"));
        return Number.isNaN(date.getTime()) ? shop.escapeHtml(value) : date.toLocaleString("id-ID");
    }

    function renderReviews(reviews) {
        if (!reviews.length) {
            feedbackList.innerHTML = '<p class="feedback-empty">Belum ada masukan untuk produk ini. Jadilah yang pertama berbagi.</p>';
            return;
        }
        feedbackList.innerHTML = reviews.map(function (review) {
            const rating = Number(review.rating);
            return '<article class="feedback-item"><div class="feedback-item-heading"><strong>' +
                shop.escapeHtml(review.customerName) + '</strong><span class="feedback-rating" aria-label="Rating ' +
                rating + ' dari 5">★ ' + rating + '/5</span></div><p class="feedback-date">' +
                formatDate(review.createdAt) + '</p><p class="feedback-comment">' +
                shop.escapeHtml(review.comment) + '</p></article>';
        }).join("");
    }

    async function loadReviews() {
        feedbackList.innerHTML = '<p class="feedback-empty">Memuat masukan...</p>';
        try {
            const reviews = await database.fetchProductReviews(productId);
            if (!Array.isArray(reviews)) throw new Error("Format masukan produk tidak valid.");
            renderReviews(reviews);
        } catch (error) {
            console.error("Masukan produk gagal dimuat:", error);
            feedbackList.innerHTML = '<p class="feedback-error" role="alert">Masukan gagal dimuat: ' +
                shop.escapeHtml(error.message) + '</p>';
        }
    }

    function renderForm(session) {
        if (!session) {
            formContainer.innerHTML = '<p class="feedback-login-note">Masuk sebagai pelanggan untuk mengirim penilaian dan saran.</p>' +
                '<a class="btn" href="login.php">Masuk untuk memberi masukan</a>';
            return;
        }
        if (session.role !== "customer") {
            formContainer.innerHTML = '<p class="feedback-login-note">Kritik dan saran hanya dapat dikirim saat masuk sebagai pelanggan.</p>';
            return;
        }

        formContainer.innerHTML = '<form id="productFeedbackForm" class="feedback-form">' +
            '<label for="feedbackName">Nama pelanggan</label>' +
            '<input id="feedbackName" name="displayName" type="text" maxlength="80" autocomplete="name" required value="' +
            shop.escapeHtml(session.name) + '">' +
            '<p class="feedback-name-note">Nama ini akan ditampilkan bersama kritik dan saran Anda.</p>' +
            '<label for="feedbackRating">Rating produk</label>' +
            '<select id="feedbackRating" name="rating" required>' +
            '<option value="5">5 — Sangat baik</option><option value="4">4 — Baik</option>' +
            '<option value="3">3 — Cukup</option><option value="2">2 — Kurang</option>' +
            '<option value="1">1 — Perlu banyak perbaikan</option></select>' +
            '<label for="feedbackComment">Kritik dan saran</label>' +
            '<textarea id="feedbackComment" name="comment" rows="5" maxlength="1500" required ' +
            'placeholder="Ceritakan pengalaman dan saran perbaikan Anda (maksimal 1.500 karakter)."></textarea>' +
            '<button type="submit">Kirim Masukan</button>' +
            '<p id="feedbackMessage" class="feedback-message" role="status" aria-live="polite"></p></form>';

        const form = document.getElementById("productFeedbackForm");
        form.addEventListener("submit", async function (event) {
            event.preventDefault();
            const button = form.querySelector('button[type="submit"]');
            const message = document.getElementById("feedbackMessage");
            button.disabled = true;
            form.setAttribute("aria-busy", "true");
            message.textContent = "Menyimpan masukan...";
            message.dataset.state = "";
            try {
                await database.submitProductReview({
                    productId: productId,
                    displayName: form.elements.displayName.value.trim(),
                    rating: Number(form.elements.rating.value),
                    comment: form.elements.comment.value.trim()
                });
                form.reset();
                message.textContent = "Terima kasih. Masukan Anda tersimpan dan akan membantu evaluasi produk.";
                message.dataset.state = "success";
                await loadReviews();
            } catch (error) {
                console.error("Masukan produk gagal disimpan:", error);
                message.textContent = error.message || "Masukan gagal disimpan. Silakan coba kembali.";
                message.dataset.state = "error";
            } finally {
                button.disabled = false;
                form.removeAttribute("aria-busy");
            }
        });
    }

    document.addEventListener("DOMContentLoaded", async function () {
        if (!feedbackSection || !feedbackList || !formContainer) return;
        if (!Number.isSafeInteger(productId) || productId < 1) {
            feedbackList.innerHTML = '<p class="feedback-error" role="alert">Produk yang diminta tidak valid.</p>';
            formContainer.textContent = "Masukan tidak dapat dikirim.";
            return;
        }
        await window.KnightShopAuth.ready;
        renderForm(window.KnightShopAuth.getSession());
        await loadReviews();
    });
}());
