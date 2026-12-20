(function () {
    "use strict";

    const SESSION_KEY = "knightshop-session";
    const database = window.KnightShopDatabase;
    let session = null;
    let initializationError = null;

    function readCachedSession() {
        try {
            const cached = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
            if (!cached || typeof cached.name !== "string" ||
                typeof cached.email !== "string" || !["admin", "customer"].includes(cached.role)) {
                return null;
            }
            return cached;
        } catch (error) {
            console.error("Data sesi lokal tidak valid:", error);
            return null;
        }
    }

    function setSession(user) {
        session = user && typeof user.name === "string" &&
            typeof user.email === "string" && ["admin", "customer"].includes(user.role)
            ? { id: Number(user.id), name: user.name, email: user.email, role: user.role }
            : null;
        try {
            if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
            else localStorage.removeItem(SESSION_KEY);
        } catch (error) {
            console.error("Sesi tidak dapat disimpan di browser:", error);
        }
        return session;
    }

    session = readCachedSession();
    const ready = database.getSession().then(function (result) {
        return setSession(result.user);
    }).catch(function (error) {
        initializationError = error;
        console.error("Sesi MySQL tidak dapat diverifikasi:", error);
        setSession(null);
        return null;
    });

    function loginUrl(destination) {
        const target = destination === "checkout.php" || destination === "orders.php" ||
            destination === "add-product.php" || destination === "admin.php" ||
            destination === "profile.php"
            ? destination
            : "index.php";
        return "login.php?next=" + encodeURIComponent(target);
    }

    function getLoginDestination(user) {
        const requested = new URLSearchParams(window.location.search).get("next");
        if (user.role === "admin") {
            return requested === "add-product.php" || requested === "profile.php" ? requested : "admin.php";
        }
        return requested === "checkout.php" || requested === "orders.php" ||
            requested === "profile.php" ? requested : "index.php";
    }

    function showMessage(message, state) {
        const element = document.getElementById("authMessage");
        if (!element) return;
        element.textContent = message;
        element.dataset.state = state || "";
    }

    function setPasswordVisibility(toggle, visible) {
        const passwordInput = document.getElementById(toggle.getAttribute("aria-controls"));
        if (!passwordInput) return;
        passwordInput.type = visible ? "text" : "password";
        toggle.setAttribute("aria-pressed", String(visible));
        toggle.setAttribute("aria-label", visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi");
    }

    function initializePasswordToggles() {
        document.querySelectorAll(".password-toggle").forEach(function (toggle) {
            toggle.addEventListener("click", function () {
                const passwordInput = document.getElementById(toggle.getAttribute("aria-controls"));
                if (!passwordInput) return;
                setPasswordVisibility(toggle, passwordInput.type === "password");
            });
        });
    }

    function hideAllPasswords() {
        document.querySelectorAll(".password-toggle").forEach(function (toggle) {
            setPasswordVisibility(toggle, false);
        });
    }

    async function mergeGuestCart() {
        if (!session || session.role !== "customer") return;
        let items;
        try {
            items = JSON.parse(localStorage.getItem("knightshop-cart") || "[]");
        } catch (error) {
            throw new Error("Keranjang sementara tidak valid. Periksa isi keranjang sebelum melanjutkan.");
        }
        if (!Array.isArray(items)) throw new Error("Format keranjang sementara tidak valid.");
        if (!items.length) return;
        const saved = await database.saveCart(items, true);
        localStorage.setItem("knightshop-cart-user-" + session.id, JSON.stringify(saved));
        localStorage.removeItem("knightshop-cart");
        window.dispatchEvent(new Event("knightshop-cart-loaded"));
    }

    function updateAuthLink() {
        const link = document.getElementById("authLink");
        document.querySelectorAll("#accountLink").forEach(function (accountLink) {
            accountLink.hidden = !session;
        });
        document.querySelectorAll('a[href="add-product.php"], a[href="admin.php"]').forEach(function (adminLink) {
            adminLink.hidden = !session || session.role !== "admin";
        });
        if (!link || !session) return;
        link.textContent = "Keluar (" + session.name + ")";
        link.href = "#";
        link.setAttribute("aria-label", "Keluar dari akun " + session.name);
        link.addEventListener("click", async function (event) {
            event.preventDefault();
            link.setAttribute("aria-busy", "true");
            try {
                await database.logout();
                if (session) localStorage.removeItem("knightshop-cart-user-" + session.id);
                setSession(null);
                window.location.reload();
            } catch (error) {
                console.error("Logout MySQL gagal:", error);
                window.alert("Tidak dapat keluar dari akun: " + error.message);
                link.removeAttribute("aria-busy");
            }
        });
    }

    function initializeAuthForm() {
        const loginForm = document.getElementById("loginForm");
        const registerForm = document.getElementById("registerForm");
        if (!loginForm || !registerForm) return;

        const title = document.getElementById("authTitle");
        const description = document.getElementById("authDescription");
        const switchPrompt = document.getElementById("switchPrompt");
        const switchButton = document.getElementById("switchAuthMode");
        let registering = false;

        switchButton.addEventListener("click", function () {
            hideAllPasswords();
            registering = !registering;
            loginForm.hidden = registering;
            registerForm.hidden = !registering;
            title.textContent = registering ? "Buat akun baru" : "Selamat datang kembali";
            description.textContent = registering ? "Daftar untuk mulai berbelanja." : "Masuk untuk melanjutkan belanja.";
            switchPrompt.textContent = registering ? "Sudah punya akun?" : "Belum punya akun?";
            switchButton.textContent = registering ? "Masuk" : "Daftar";
            showMessage("", "");
        });

        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            showMessage("Memeriksa akun MySQL...", "");
            const email = loginForm.elements.email.value.trim().toLocaleLowerCase("id");
            const password = loginForm.elements.password.value;
            const submitButton = loginForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            loginForm.setAttribute("aria-busy", "true");
            try {
                const result = await database.login(email, password);
                const user = setSession(result.user);
                await mergeGuestCart();
                showMessage("Login berhasil. Mengalihkan...", "success");
                window.setTimeout(function () {
                    window.location.href = getLoginDestination(user);
                }, 700);
            } catch (error) {
                console.error("Login MySQL gagal:", error);
                showMessage(error.message || "Login gagal. Periksa koneksi MySQL dan coba kembali.", "error");
            } finally {
                submitButton.disabled = false;
                loginForm.removeAttribute("aria-busy");
            }
        });

        registerForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            showMessage("Membuat akun di MySQL...", "");
            const name = registerForm.elements.name.value.trim();
            const email = registerForm.elements.email.value.trim().toLocaleLowerCase("id");
            const password = registerForm.elements.password.value;
            const submitButton = registerForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            registerForm.setAttribute("aria-busy", "true");
            try {
                const result = await database.register(name, email, password);
                const user = setSession(result.user);
                await mergeGuestCart();
                showMessage("Akun berhasil dibuat. Mengalihkan...", "success");
                window.setTimeout(function () {
                    window.location.href = getLoginDestination(user);
                }, 700);
            } catch (error) {
                console.error("Registrasi MySQL gagal:", error);
                showMessage(error.message || "Pendaftaran gagal. Periksa koneksi MySQL dan coba kembali.", "error");
            } finally {
                submitButton.disabled = false;
                registerForm.removeAttribute("aria-busy");
            }
        });
    }

    window.KnightShopAuth = {
        ready: ready,
        getSession: function () { return session; },
        loginUrl: loginUrl,
        requireRole: function (role, destination) {
            if (!session) {
                window.location.replace(loginUrl(destination));
                return null;
            }
            if (session.role !== role) {
                window.location.replace(session.role === "admin" ? "admin.php" : "index.php");
                return null;
            }
            return session;
        }
    };

    document.addEventListener("DOMContentLoaded", function () {
        initializePasswordToggles();
        ready.then(function () {
            updateAuthLink();
            initializeAuthForm();
            if (initializationError) {
                showMessage("Koneksi sesi ke MySQL gagal: " + initializationError.message, "error");
            }
            window.dispatchEvent(new Event("knightshop-session-loaded"));
        });
    });
}());
