<?php
declare(strict_types=1);

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
$version = static fn(string $file): string => $file . '?v=' . (is_file(__DIR__ . '/' . $file) ? filemtime(__DIR__ . '/' . $file) : 0);
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0E2A52">
  <meta name="robots" content="noindex">
  <link rel="icon" type="image/png" sizes="32x32" href="assets/icons/favicon-32.png">
  <title>Registro de movilizador · ORA</title>
  <link rel="stylesheet" href="<?= htmlspecialchars($version('assets/registro.css'), ENT_QUOTES, 'UTF-8') ?>">
</head>
<body>
  <main class="reg">
    <img class="reg-logo" src="assets/img/ora-logo-transparent.png" alt="ORA — Organización Renovadora Auténtica">
    <section class="reg-card" id="reg-card">
      <h1>Registro de movilizador</h1>
      <p class="reg-lead" id="reg-lead">Cargando enlace…</p>
      <form id="reg-form" hidden novalidate>
        <input type="text" name="website" class="reg-trap" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label for="reg-name">Nombre y apellido</label>
        <input id="reg-name" name="name" type="text" maxlength="140" autocomplete="name" required>
        <label for="reg-phone">Teléfono</label>
        <input id="reg-phone" name="phone" type="tel" maxlength="20" autocomplete="tel" inputmode="tel" required>
        <label for="reg-email">Correo <small>(opcional)</small></label>
        <input id="reg-email" name="email" type="email" maxlength="190" autocomplete="email">
        <div id="reg-state-group" hidden>
          <label for="reg-state">Estado</label>
          <select id="reg-state" name="stateId"></select>
        </div>
        <label for="reg-municipality">Municipio <small id="reg-municipality-hint" hidden>(opcional)</small></label>
        <select id="reg-municipality" name="municipalityId"></select>
        <label for="reg-parish">Parroquia <small>(opcional)</small></label>
        <select id="reg-parish" name="parishId"><option value="">Sin especificar</option></select>
        <label for="reg-password">Contraseña <small>(mínimo 8 caracteres)</small></label>
        <input id="reg-password" name="password" type="password" minlength="8" maxlength="1024" autocomplete="new-password" required>
        <p class="reg-message" id="reg-message" role="alert"></p>
        <button class="reg-button" type="submit" id="reg-submit">Registrarme</button>
      </form>
      <div id="reg-done" hidden>
        <p class="reg-ok" id="reg-done-text"></p>
        <a class="reg-button" href="portal.php">Entrar al portal</a>
      </div>
    </section>
  </main>
  <script src="<?= htmlspecialchars($version('assets/registro.js'), ENT_QUOTES, 'UTF-8') ?>"></script>
</body>
</html>
