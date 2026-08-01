/* Velvet Bean - cart.js
   LocalStorage cart engine. Works on every page:
   add-to-cart buttons use data-name / data-price / data-img.
   Cart state is shared across pages. */

(function() {
    "use strict";

    var KEY = "vb_cart_v1";
    var CURRENCY = "&pound;";

    function readCart() {
        try {
            var raw = localStorage.getItem(KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function writeCart(cart) {
        localStorage.setItem(KEY, JSON.stringify(cart));
        updateBadge();
    }

    function updateBadge() {
        var count = readCart().reduce(function(acc, item) { return acc + item.qty; }, 0);
        var badges = document.querySelectorAll("#cart-count");
        for (var i = 0; i < badges.length; i++) {
            badges[i].textContent = count;
        }
    }

    function addToCart(name, price, img) {
        var cart = readCart();
        var existing = null;
        for (var i = 0; i < cart.length; i++) {
            if (cart[i].name === name) { existing = cart[i]; break; }
        }
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ name: name, price: price, qty: 1, img: img || "images/menu-1.jpg" });
        }
        writeCart(cart);
        return cart;
    }

    function setQty(name, qty) {
        var cart = readCart();
        qty = Math.max(1, parseInt(qty, 10) || 1);
        for (var i = 0; i < cart.length; i++) {
            if (cart[i].name === name) {
                cart[i].qty = qty;
                if (qty <= 0) { cart.splice(i, 1); }
                break;
            }
        }
        writeCart(cart);
        return cart;
    }

    function removeItem(name) {
        var cart = readCart().filter(function(item) { return item.name !== name; });
        writeCart(cart);
        return cart;
    }

    function clearCart() {
        writeCart([]);
    }

    function totals(cart) {
        cart = cart || readCart();
        var subtotal = cart.reduce(function(acc, item) { return acc + (item.price * item.qty); }, 0);
        var delivery = subtotal > 0 && subtotal < 25 ? 3.50 : 0;
        return { subtotal: subtotal, delivery: delivery, total: subtotal + delivery };
    }

    function money(amount) {
        return CURRENCY + amount.toFixed(2);
    }

    /* Wire up "Add to Cart" buttons anywhere on the page */
    function wireButtons() {
        var buttons = document.querySelectorAll(".add-to-cart, a.add-to-cart, button.add-to-cart");
        for (var i = 0; i < buttons.length; i++) {
            var btn = buttons[i];
            if (btn.getAttribute("data-wired")) { continue; }
            if (btn.id === "single-add") { continue; }
            btn.setAttribute("data-wired", "1");
            btn.addEventListener("click", function(e) {
                var self = this;
                var name = self.getAttribute("data-name");
                var price = parseFloat(self.getAttribute("data-price"));
                var img = self.getAttribute("data-img");
                if (!name || isNaN(price)) { return; }
                addToCart(name, price, img);
                var original = self.innerHTML;
                self.innerHTML = "Added <span class='icon-check'></span>";
                self.classList.add("added");
                setTimeout(function() {
                    self.innerHTML = original;
                    self.classList.remove("added");
                }, 1500);
                e.preventDefault();
            });
        }
    }

    /* Product single page: quantity steppers update hidden qty value */
    function wireQuantitySteppers() {
        var minus = document.querySelector(".quantity-left-minus");
        var plus = document.querySelector(".quantity-right-plus");
        var input = document.getElementById("quantity");
        if (!minus || !plus || !input) { return; }
        minus.addEventListener("click", function(e) {
            var val = parseInt(input.value, 10) || 1;
            input.value = Math.max(1, val - 1);
            e.preventDefault();
        });
        plus.addEventListener("click", function(e) {
            var val = parseInt(input.value, 10) || 1;
            input.value = val + 1;
            e.preventDefault();
        });
    }

    /* Cart page: render items from localStorage */
    function renderCart() {
        var tbody = document.getElementById("cart-items");
        var empty = document.getElementById("cart-empty");
        var list = document.getElementById("cart-list");
        if (!tbody) { return; }
        var cart = readCart();
        if (cart.length === 0) {
            empty.style.display = "block";
            list.style.display = "none";
            var wrap = document.querySelector(".cart-wrap");
            if (wrap) { wrap.style.display = "none"; }
            return;
        }
        empty.style.display = "none";
        list.style.display = "block";
        var wrap = document.querySelector(".cart-wrap");
        if (wrap) { wrap.style.display = ""; }
        var html = "";
        for (var i = 0; i < cart.length; i++) {
            var item = cart[i];
            html += '<tr class="text-center">' +
                '<td class="product-remove"><a href="#" class="cart-remove" data-name="' + escapeAttr(item.name) + '"><span class="icon-close"></span></a></td>' +
                '<td class="image-prod"><div class="img" style="background-image:url(' + item.img + ');"></div></td>' +
                '<td class="product-name"><h3>' + escapeHtml(item.name) + '</h3><p>Roasted to order, delivered fresh.</p></td>' +
                '<td class="price">' + money(item.price) + '</td>' +
                '<td class="quantity"><div class="input-group mb-3"><input type="number" name="quantity" class="quantity form-control input-number cart-qty" value="' + item.qty + '" min="1" max="100" data-name="' + escapeAttr(item.name) + '"></div></td>' +
                '<td class="total">' + money(item.price * item.qty) + '</td>' +
                '</tr>';
        }
        tbody.innerHTML = html;
        var t = totals(cart);
        document.getElementById("cart-subtotal").textContent = money(t.subtotal);
        document.getElementById("cart-delivery").textContent = money(t.delivery);
        document.getElementById("cart-total").textContent = money(t.total);
        var removeBtns = tbody.querySelectorAll(".cart-remove");
        for (var r = 0; r < removeBtns.length; r++) {
            removeBtns[r].addEventListener("click", function(e) {
                removeItem(this.getAttribute("data-name"));
                renderCart();
                e.preventDefault();
            });
        }
        var qtyInputs = tbody.querySelectorAll(".cart-qty");
        for (var q = 0; q < qtyInputs.length; q++) {
            qtyInputs[q].addEventListener("change", function() {
                setQty(this.getAttribute("data-name"), this.value);
                renderCart();
            });
        }
    }

    /* Checkout page: render order summary */
    function renderCheckout() {
        var summary = document.getElementById("order-summary");
        if (!summary) { return; }
        var cart = readCart();
        if (cart.length === 0) {
            summary.innerHTML = '<div class="cart-detail cart-total ftco-bg-dark p-3 p-md-4 text-center">' +
                '<h3 class="billing-heading mb-3">Your Order</h3>' +
                '<p class="mb-3">Your cart is empty. Head to the shop and fill it with something roasted this week.</p>' +
                '<p class="mb-0"><a href="shop.html" class="btn btn-primary py-3 px-4">Browse the Shop</a></p></div>';
            return;
        }
        var html = '<div class="cart-detail cart-total ftco-bg-dark p-3 p-md-4"><h3 class="billing-heading mb-4">Your Order</h3>';
        html += '<div class="checkout-items">';
        for (var i = 0; i < cart.length; i++) {
            var item = cart[i];
            html += '<div class="checkout-item d-flex align-items-center mb-3">' +
                '<div class="checkout-item-img" style="background-image:url(' + item.img + ');"></div>' +
                '<div class="checkout-item-name">' + escapeHtml(item.name) + ' <span class="checkout-item-qty">x ' + item.qty + '</span></div>' +
                '<div class="checkout-item-price">' + money(item.price * item.qty) + '</div>' +
                '</div>';
        }
        html += '</div>';
        var t = totals(cart);
        html += '<hr><p class="d-flex"><span>Subtotal</span><span>' + money(t.subtotal) + '</span></p>' +
            '<p class="d-flex"><span>Delivery</span><span>' + (t.delivery === 0 ? '<span class="text-primary">FREE</span>' : money(t.delivery)) + '</span></p>' +
            '<p class="d-flex total-price"><span>Total</span><span>' + money(t.total) + '</span></p>' +
            '<input type="hidden" name="order_total" value="' + money(t.total) + '">' +
            '<input type="hidden" name="order_items" value="' + escapeAttr(cart.map(function(c) { return c.name + " x" + c.qty; }).join(", ")) + '">' +
            '</div>';
        summary.innerHTML = html;
    }

    /* Product single page: use the qty stepper value when adding */
    function wireSingle() {
        var btn = document.getElementById("single-add");
        var qty = document.getElementById("quantity");
        if (!btn || !qty) { return; }
        btn.addEventListener("click", function(e) {
            e.preventDefault();
            var n = parseInt(qty.value, 10) || 1;
            var name = btn.getAttribute("data-name");
            var price = parseFloat(btn.getAttribute("data-price"));
            var img = btn.getAttribute("data-img");
            var cart = readCart();
            for (var i = 0; i < cart.length; i++) {
                if (cart[i].name === name) { cart[i].qty += n; writeCart(cart); return; }
            }
            cart.push({ name: name, price: price, qty: n, img: img });
            writeCart(cart);
        });
    }

    function escapeHtml(str) {
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function escapeAttr(str) {
        return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    }

    document.addEventListener("DOMContentLoaded", function() {
        updateBadge();
        wireButtons();
        wireQuantitySteppers();
        var page = document.body.getAttribute("data-page");
        if (page === "cart") { window.VB_CART.renderCart(); }
        if (page === "checkout") { window.VB_CART.renderCheckout(); }
        if (page === "product") { window.VB_CART.wireSingle(); }
    });

    window.VB_CART = {
        addToCart: addToCart,
        setQty: setQty,
        removeItem: removeItem,
        clearCart: clearCart,
        readCart: readCart,
        totals: totals,
        money: money,
        renderCart: renderCart,
        renderCheckout: renderCheckout,
        wireSingle: wireSingle
    };
})();
