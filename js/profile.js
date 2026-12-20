(function () {
    "use strict";

    const form = document.getElementById("addressForm");
    const status = document.getElementById("profileStatus");
    let addresses = [];

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[character];
        });
    }

    function showStatus(message, state) {
        status.textContent = message;
        status.dataset.state = state || "";
    }

    function resetAddressForm() {
        form.reset();
        form.elements.id.value = "";
        form.elements.label.value = "Rumah";
        document.getElementById("addressFormHeading").textContent = "Tambah alamat";
        document.getElementById("cancelAddressEdit").hidden = true;
    }

    function renderAddresses() {
        const container = document.getElementById("addressList");
        if (!addresses.length) {
            container.innerHTML = '<p class="empty-state">Belum ada alamat tersimpan.</p>';
            return;
        }
        container.innerHTML = addresses.map(function (address) {
            const fullAddress = [
                address.addressLine,
                address.city,
                address.province,
                address.postalCode
            ].filter(Boolean).join(", ");
            return '<article class="address-item"><div><h3>' +
                escapeHtml(address.label) +
                (address.isDefault ? '<span class="address-badge">Alamat utama</span>' : '') +
                '</h3><p><strong>' + escapeHtml(address.recipientName) +
                '</strong> · ' + escapeHtml(address.phone) + '</p><p>' +
                escapeHtml(fullAddress) +
                '</p></div><div class="address-actions"><button type="button" data-edit-address="' +
                address.id + '">Ubah</button><button type="button" data-delete-address="' +
                address.id + '">Hapus</button></div></article>';
        }).join("");
    }

    async function loadAccount() {
        const auth = window.KnightShopAuth;
        await auth.ready;
        const session = auth.getSession();
        if (!session) {
            window.location.replace(auth.loginUrl("profile.php"));
            return;
        }
        if (session.role !== "customer") {
            document.getElementById("addressSection").hidden = true;
        }
        try {
            const result = await window.KnightShopDatabase.fetchAccount();
            const profileForm = document.getElementById("profileForm");
            profileForm.elements.name.value = result.profile.name || "";
            profileForm.elements.email.value = result.profile.email || "";
            profileForm.elements.phone.value = result.profile.phone || "";
            addresses = result.addresses;
            renderAddresses();
        } catch (error) {
            console.error("Profil KNIGHTSHOP gagal dimuat:", error);
            showStatus(error.message || "Profil gagal dimuat.", "error");
        }
    }

    document.getElementById("profileForm").addEventListener("submit", async function (event) {
        event.preventDefault();
        const profileForm = event.currentTarget;
        const submit = profileForm.querySelector('button[type="submit"]');
        submit.disabled = true;
        try {
            const result = await window.KnightShopDatabase.saveAccountProfile({
                name: profileForm.elements.name.value.trim(),
                email: profileForm.elements.email.value.trim(),
                phone: profileForm.elements.phone.value.trim()
            });
            const session = window.KnightShopAuth.getSession();
            if (session) {
                session.name = result.profile.name;
                session.email = result.profile.email;
                localStorage.setItem("knightshop-session", JSON.stringify(session));
            }
            showStatus("Profil berhasil disimpan.", "success");
        } catch (error) {
            console.error("Profil KNIGHTSHOP gagal disimpan:", error);
            showStatus(error.message || "Profil gagal disimpan.", "error");
        } finally {
            submit.disabled = false;
        }
    });

    document.getElementById("passwordForm").addEventListener("submit", async function (event) {
        event.preventDefault();
        const passwordForm = event.currentTarget;
        const currentPassword = passwordForm.elements.currentPassword.value;
        const newPassword = passwordForm.elements.newPassword.value;
        if (newPassword !== passwordForm.elements.confirmPassword.value) {
            showStatus("Konfirmasi kata sandi baru tidak cocok.", "error");
            passwordForm.elements.confirmPassword.focus();
            return;
        }
        const submit = passwordForm.querySelector('button[type="submit"]');
        submit.disabled = true;
        try {
            await window.KnightShopDatabase.changePassword(currentPassword, newPassword);
            passwordForm.reset();
            showStatus("Kata sandi berhasil diubah.", "success");
        } catch (error) {
            console.error("Kata sandi KNIGHTSHOP gagal diubah:", error);
            showStatus(error.message || "Kata sandi gagal diubah.", "error");
        } finally {
            submit.disabled = false;
        }
    });

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const submit = form.querySelector('button[type="submit"]');
        submit.disabled = true;
        try {
            const result = await window.KnightShopDatabase.saveAddress({
                id: form.elements.id.value || null,
                label: form.elements.label.value.trim(),
                recipientName: form.elements.recipientName.value.trim(),
                phone: form.elements.phone.value.trim(),
                addressLine: form.elements.addressLine.value.trim(),
                city: form.elements.city.value.trim(),
                province: form.elements.province.value.trim(),
                postalCode: form.elements.postalCode.value.trim(),
                isDefault: form.elements.isDefault.checked
            });
            addresses = result.addresses;
            renderAddresses();
            resetAddressForm();
            showStatus("Alamat berhasil disimpan.", "success");
        } catch (error) {
            console.error("Alamat KNIGHTSHOP gagal disimpan:", error);
            showStatus(error.message || "Alamat gagal disimpan.", "error");
        } finally {
            submit.disabled = false;
        }
    });

    document.getElementById("cancelAddressEdit").addEventListener("click", resetAddressForm);
    document.getElementById("addressList").addEventListener("click", async function (event) {
        const editButton = event.target.closest("[data-edit-address]");
        if (editButton) {
            const address = addresses.find(function (item) {
                return item.id === Number(editButton.dataset.editAddress);
            });
            if (!address) return;
            ["id", "label", "recipientName", "phone", "addressLine", "city", "province", "postalCode"]
                .forEach(function (key) {
                    form.elements[key].value = key === "id" ? address.id : address[key];
                });
            form.elements.isDefault.checked = address.isDefault;
            document.getElementById("addressFormHeading").textContent = "Ubah alamat";
            document.getElementById("cancelAddressEdit").hidden = false;
            form.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }
        const deleteButton = event.target.closest("[data-delete-address]");
        if (!deleteButton || !window.confirm("Hapus alamat ini?")) return;
        deleteButton.disabled = true;
        try {
            const result = await window.KnightShopDatabase.deleteAddress(Number(deleteButton.dataset.deleteAddress));
            addresses = result.addresses;
            renderAddresses();
            showStatus("Alamat berhasil dihapus.", "success");
        } catch (error) {
            console.error("Alamat KNIGHTSHOP gagal dihapus:", error);
            showStatus(error.message || "Alamat gagal dihapus.", "error");
            deleteButton.disabled = false;
        }
    });

    document.addEventListener("DOMContentLoaded", loadAccount);
}());
