(function () {
    "use strict";

    let csrfToken = "";

    function request(url, options) {
        const settings = options || {};
        const headers = { "Accept": "application/json" };
        const method = settings.method || "GET";
        const isFormData = settings.body instanceof FormData;
        if (settings.body && !isFormData) headers["Content-Type"] = "application/json";
        if (method === "POST" && csrfToken) headers["X-CSRF-Token"] = csrfToken;
        return fetch(url, {
            method: method,
            credentials: "same-origin",
            headers: headers,
            body: settings.body ? (isFormData ? settings.body : JSON.stringify(settings.body)) : undefined
        }).then(function (response) {
            return response.text().then(function (text) {
                let result;
                try {
                    result = JSON.parse(text);
                } catch (error) {
                    throw new Error("Respons server tidak valid. Pastikan aplikasi dijalankan melalui Apache/PHP.");
                }
                if (!response.ok) {
                    throw new Error(result.error || "Permintaan ke server gagal.");
                }
                if (typeof result.csrfToken === "string") csrfToken = result.csrfToken;
                return result;
            });
        });
    }

    function fetchProducts() {
        return request("products-api.php").then(function (result) {
            if (!Array.isArray(result)) throw new Error("Format katalog MySQL tidak valid.");
            return result;
        });
    }

    function post(url, body) {
        return request(url, { method: "POST", body: body });
    }

    let cartSaveQueue = Promise.resolve();
    let cartLoadPromise = Promise.resolve([]);
    window.KnightShopDatabase = {
        request: request,
        login: function (email, password) {
            return post("auth-api.php", { action: "login", email: email, password: password });
        },
        register: function (name, email, password) {
            return post("auth-api.php", { action: "register", name: name, email: email, password: password });
        },
        logout: function () {
            return post("auth-api.php", { action: "logout" });
        },
        getSession: function () {
            return request("auth-api.php?action=session");
        },
        fetchAccount: function () {
            return request("account-api.php");
        },
        saveAccountProfile: function (profile) {
            return post("account-api.php", Object.assign({ action: "profile" }, profile));
        },
        changePassword: function (currentPassword, newPassword) {
            return post("account-api.php", {
                action: "password",
                currentPassword: currentPassword,
                newPassword: newPassword
            });
        },
        saveAddress: function (address) {
            return post("account-api.php", Object.assign({ action: "address-save" }, address));
        },
        deleteAddress: function (id) {
            return post("account-api.php", { action: "address-delete", id: id });
        },
        fetchProducts: fetchProducts,
        fetchProductReviews: function (productId) {
            return request("reviews-api.php?product_id=" + encodeURIComponent(productId))
                .then(function (result) { return result.reviews; });
        },
        submitProductReview: function (review) {
            return post("reviews-api.php", Object.assign({ action: "submit" }, review));
        },
        fetchAdminReviews: function () {
            return request("reviews-api.php?action=admin")
                .then(function (result) { return result.reviews; });
        },
        createProduct: function (product) {
            return post("products-api.php", product);
        },
        fetchCart: function () {
            cartLoadPromise = request("commerce-api.php?action=cart").then(function (result) {
                return result.items;
            });
            return cartLoadPromise;
        },
        saveCart: function (items, merge) {
            cartSaveQueue = cartSaveQueue.catch(function () {}).then(function () {
                return post("commerce-api.php", { action: "cart", items: items, merge: Boolean(merge) })
                    .then(function (result) { return result.items; });
            });
            return cartSaveQueue;
        },
        createOrder: function (order) {
            return Promise.all([cartSaveQueue, cartLoadPromise]).then(function () {
                return post("commerce-api.php", Object.assign({ action: "order" }, order));
            }).then(function (result) { return result.order; });
        },
        fetchOrders: function () {
            return request("commerce-api.php?action=orders").then(function (result) {
                return result.orders;
            });
        },
        fetchCheckoutOptions: function () {
            return request("commerce-api.php?action=checkout-options");
        },
        updateOrderStatus: function (id, status) {
            return post("commerce-api.php", { action: "order-status", id: id, status: status });
        },
        saveShipment: function (shipment) {
            return post("commerce-api.php", Object.assign({ action: "shipment-update" }, shipment));
        },
        updateCustomerOrderStatus: function (id, statusAction) {
            return post("commerce-api.php", {
                action: "customer-order-status",
                id: id,
                statusAction: statusAction
            });
        },
        uploadPaymentProof: function (id, file) {
            const body = new FormData();
            body.set("order", id);
            body.set("proof", file);
            return request("payment-api.php", { method: "POST", body: body });
        },
        fetchBrands: function () {
            return request("commerce-api.php?action=brands").then(function (result) {
                return result.brands;
            });
        },
        fetchCategories: function () {
            return request("commerce-api.php?action=categories").then(function (result) {
                return result.categories;
            });
        },
        createCategory: function (name) {
            return post("commerce-api.php", { action: "category", name: name });
        },
        disableProduct: function (id) {
            return post("commerce-api.php", { action: "product-disable", id: id });
        },
        deleteCategory: function (id) {
            return post("commerce-api.php", { action: "category-delete", id: id });
        },
        fetchCustomers: function (page) {
            return request("commerce-api.php?action=customers&page=" + encodeURIComponent(page || 1));
        },
        setCustomerStatus: function (id, isActive) {
            return post("commerce-api.php", { action: "customer-status", id: id, isActive: isActive });
        },
        fetchInventory: function () {
            return request("commerce-api.php?action=inventory").then(function (result) {
                return result.variants;
            });
        },
        adjustInventory: function (adjustment) {
            return post("commerce-api.php", Object.assign({ action: "inventory-adjust" }, adjustment));
        },
        createVariant: function (variant) {
            return post("commerce-api.php", Object.assign({ action: "variant-create" }, variant));
        },
        fetchActivityLogs: function () {
            return request("commerce-api.php?action=activity").then(function (result) {
                return result.logs;
            });
        },
        createBrand: function (name) {
            return post("commerce-api.php", { action: "brand", name: name });
        },
        deleteBrand: function (id) {
            return post("commerce-api.php", { action: "brand-delete", id: id });
        },
        fetchSettings: function () {
            return request("commerce-api.php?action=settings").then(function (result) {
                return result.settings;
            });
        },
        saveSettings: function (settings) {
            return post("commerce-api.php", Object.assign({ action: "settings" }, settings));
        }
    };
}());
