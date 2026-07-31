/* Velvet Bean - forms.js
   AJAX form handling via FormSubmit (no backend required).
   Forms: .vb-form with data-endpoint="email@example.com"
   Responses rendered into .form-status within the form. */

(function() {
    "use strict";

    function setStatus(form, message, ok) {
        var el = form.querySelector(".form-status");
        if (!el) { return; }
        el.textContent = message;
        el.className = "form-status" + (ok ? " success" : " error");
        el.style.display = "block";
        if (ok) {
            setTimeout(function() { el.style.display = "none"; }, 8000);
        }
    }

    function getFormData(form) {
        var data = {};
        var els = form.querySelectorAll("input, select, textarea");
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el.type === "submit" || el.type === "button" || el.type === "radio" || el.type === "checkbox") { continue; }
            if (!el.name) { continue; }
            data[el.name] = el.value;
        }
        return data;
    }

    document.addEventListener("DOMContentLoaded", function() {
        var forms = document.querySelectorAll(".vb-form");
        for (var i = 0; i < forms.length; i++) {
            var form = forms[i];
            if (form.getAttribute("data-wired")) { continue; }
            form.setAttribute("data-wired", "1");
            form.addEventListener("submit", function(e) {
                e.preventDefault();
                var self = this;
                var endpoint = self.getAttribute("data-endpoint");
                var honey = self.querySelector("input[name='_honey']");
                if (honey && honey.value) { setStatus(self, "Thanks - we will be in touch soon.", true); self.reset(); return; }
                if (!endpoint) { setStatus(self, "Something went wrong. Please try again.", false); return; }
                if (self.getAttribute("data-required") && !self.checkValidity()) {
                    setStatus(self, "Please complete all required fields.", false);
                    return;
                }
                var submit = self.querySelector("input[type='submit']");
                if (submit) { submit.disabled = true; }
                var data = getFormData(self);
                data._subject = "New enquiry via velvetbean.co.uk";
                fetch("https://formsubmit.co/ajax/" + endpoint, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Accept": "application/json" },
                    body: JSON.stringify(data)
                }).then(function(res) {
                    if (res.ok) {
                        setStatus(self, "Thank you - your message has been sent. We reply within one working hour.", true);
                        self.reset();
                        if (window.VB_CART && self.getAttribute("data-clears-cart")) {
                            window.VB_CART.clearCart();
                        }
                    } else {
                        setStatus(self, "Something went wrong. Please email us directly at hello@velvetbean.co.uk.", false);
                    }
                }).catch(function() {
                    setStatus(self, "Something went wrong. Please email us directly at hello@velvetbean.co.uk.", false);
                }).then(function() {
                    if (submit) { submit.disabled = false; }
                });
            });
        }
    });
})();
