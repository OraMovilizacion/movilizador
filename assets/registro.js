(function () {
  "use strict";
  var token = new URLSearchParams(window.location.search).get("t") || "";
  var lead = document.getElementById("reg-lead");
  var form = document.getElementById("reg-form");
  var message = document.getElementById("reg-message");
  var stateGroup = document.getElementById("reg-state-group");
  var stateSelect = document.getElementById("reg-state");
  var municipality = document.getElementById("reg-municipality");
  var municipalityHint = document.getElementById("reg-municipality-hint");
  var parish = document.getElementById("reg-parish");
  var submit = document.getElementById("reg-submit");
  var csrf = "";
  var openScope = false; // enlace nacional o de organización: se elige también el estado

  function option(value, text) {
    var item = document.createElement("option");
    item.value = value;
    item.textContent = text;
    return item;
  }

  function fill(select, items, placeholder) {
    select.innerHTML = "";
    if (placeholder) select.appendChild(option("", placeholder));
    items.forEach(function (item) { select.appendChild(option(String(item.id), item.nombre)); });
  }

  function places(parentId) {
    if (!parentId) return Promise.resolve([]);
    return fetch("api.php?action=registration-places&t=" + encodeURIComponent(token) + "&parent=" + encodeURIComponent(parentId), { credentials: "same-origin" })
      .then(function (response) { return response.json(); })
      .then(function (body) { return body.items || []; })
      .catch(function () { return []; });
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
      openScope = info.level === "nacional" || info.level === "organizacion";
      var who = info.leader ? "con " + info.leader + (info.organization ? " (" + info.organization + ")" : "") : "en " + (info.organization || "la organización");
      var where = info.level === "estadal" ? " · Estado " + info.territory : info.level === "municipal" ? " · Municipio " + info.territory : "";
      lead.textContent = "Te registras " + who + where + ". " + (openScope ? "Elige tu estado y, si lo sabes, tu municipio y parroquia." : "Elige tu municipio y, si lo sabes, tu parroquia.");
      if (openScope) {
        stateGroup.hidden = false;
        municipalityHint.hidden = false;
        fill(stateSelect, info.options, "Selecciona un estado");
        fill(municipality, [], "Sin especificar");
      } else {
        fill(municipality, info.options, info.options.length === 1 ? null : "Selecciona un municipio");
        if (info.options.length === 1) municipality.dispatchEvent(new Event("change"));
      }
      fill(parish, [], "Sin especificar");
      form.hidden = false;
    })
    .catch(function (error) { fail(error.message); });

  stateSelect.addEventListener("change", function () {
    fill(parish, [], "Sin especificar");
    places(stateSelect.value).then(function (items) { fill(municipality, items, "Sin especificar"); });
  });

  municipality.addEventListener("change", function () {
    places(municipality.value).then(function (items) { fill(parish, items, "Sin especificar"); });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    message.textContent = "";
    var data = {
      token: token,
      name: form.elements.name.value,
      phone: form.elements.phone.value,
      email: form.elements.email.value,
      password: form.elements.password.value,
      stateId: openScope ? stateSelect.value : "",
      municipalityId: municipality.value,
      parishId: parish.value,
      website: form.elements.website.value
    };
    if (!data.name.trim() || !data.phone.trim() || (openScope ? !data.stateId : !data.municipalityId) || data.password.length < 8) {
      message.textContent = "Completa nombre, teléfono, " + (openScope ? "estado" : "municipio") + " y una contraseña de al menos 8 caracteres.";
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
