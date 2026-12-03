(function () {
  "use strict";
  var token = new URLSearchParams(window.location.search).get("t") || "";
  var lead = document.getElementById("reg-lead");
  var form = document.getElementById("reg-form");
  var message = document.getElementById("reg-message");
  var municipality = document.getElementById("reg-municipality");
  var parish = document.getElementById("reg-parish");
  var submit = document.getElementById("reg-submit");
  var csrf = "";
  var municipalities = [];

  function option(value, text) {
    var item = document.createElement("option");
    item.value = value;
    item.textContent = text;
    return item;
  }

  function fillParishes() {
    parish.innerHTML = "";
    parish.appendChild(option("", "Sin especificar"));
    var selected = municipalities.filter(function (item) { return String(item.id) === municipality.value; })[0];
    ((selected && selected.parroquias) || []).forEach(function (item) {
      parish.appendChild(option(String(item.id), item.nombre));
    });
  }

  function fail(text) {
    lead.textContent = text;
    form.hidden = true;
  }

  if (!/^[a-f0-9]{40}$/.test(token)) {
    fail("El enlace de registro no es válido. Pide uno nuevo a tu movilizador.");
    return;
  }

  fetch("api.php?action=registration-info&t=" + encodeURIComponent(token), { credentials: "same-origin" })
    .then(function (response) {
      return response.json().then(function (body) {
        if (!response.ok) throw new Error(body.error || "No se pudo cargar el enlace.");
        return body;
      });
    })
    .then(function (info) {
      csrf = info.csrf;
      municipalities = info.municipalities || [];
      lead.textContent = "Te registras con " + info.leader + (info.organization ? " (" + info.organization + ")" : "") +
        " · " + (info.level === "estadal" ? "Estado " : "Municipio ") + info.territory + ". Elige tu municipio y, si lo sabes, tu parroquia.";
      municipality.innerHTML = "";
      if (municipalities.length !== 1) municipality.appendChild(option("", "Selecciona un municipio"));
      municipalities.forEach(function (item) { municipality.appendChild(option(String(item.id), item.nombre)); });
      fillParishes();
      form.hidden = false;
    })
    .catch(function (error) { fail(error.message); });

  municipality.addEventListener("change", fillParishes);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    message.textContent = "";
    var data = {
      token: token,
      name: form.elements.name.value,
      phone: form.elements.phone.value,
      email: form.elements.email.value,
      password: form.elements.password.value,
      municipalityId: municipality.value,
      parishId: parish.value,
      website: form.elements.website.value
    };
    if (!data.name.trim() || !data.phone.trim() || !data.municipalityId || data.password.length < 8) {
      message.textContent = "Completa nombre, teléfono, municipio y una contraseña de al menos 8 caracteres.";
      return;
    }
    submit.disabled = true;
    fetch("api.php?action=registration-submit", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
      body: JSON.stringify(data)
    })
      .then(function (response) {
        return response.json().then(function (body) {
          if (!response.ok) throw new Error(body.error || "No se pudo completar el registro.");
          return body;
        });
      })
      .then(function (result) {
        form.hidden = true;
        lead.textContent = "¡Listo!";
        document.getElementById("reg-done-text").textContent = result.message;
        document.getElementById("reg-done").hidden = false;
      })
      .catch(function (error) { message.textContent = error.message; })
      .then(function () { submit.disabled = false; });
  });
})();
