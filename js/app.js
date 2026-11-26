/* =========================================================
   SOLICITUDES DE PEDIDOS GH
   Archivo: js/app.js

   MÓDULO 01 - CONTROL PRINCIPAL
   ========================================================= */

"use strict";


document.addEventListener(
  "DOMContentLoaded",
  initializeApplication
);


function initializeApplication() {

  initializeUI();


  document
    .getElementById("loginForm")
    .addEventListener(
      "submit",
      handleLogin
    );


  document
    .getElementById("pedidoForm")
    .addEventListener(
      "submit",
      handleOrderSubmit
    );


  document
    .getElementById("btnLogout")
    .addEventListener(
      "click",
      logout
    );


  restoreSession();

}


/* =========================================================
   MÓDULO 02 - LOGIN
   ========================================================= */

async function handleLogin(event) {

  event.preventDefault();

  hideLoginMessage();


  const codigo =
    document
      .getElementById("loginCodigo")
      .value
      .trim();


  const correo =
    document
      .getElementById("loginCorreo")
      .value
      .trim()
      .toLowerCase();


  if (!codigo || !correo) {

    showLoginMessage(
      "Ingrese código de colaborador y correo corporativo."
    );

    return;

  }


  const emailValidation =
    validateEmail(correo);


  if (!emailValidation.valid) {

    showLoginMessage(
      emailValidation.message
    );

    return;

  }


  const button =
    document.getElementById("btnLogin");


  button.disabled = true;


  try {

    showLoading(
      "Validando acceso",
      "Consultando información corporativa..."
    );


    const result =
      await authenticateUser(
        codigo,
        correo
      );


    hideLoading();


    if (result.authorized !== true) {

      showLoginMessage(
        result.message ||
        "Código de empleado o correo no válido."
      );

      return;

    }


    createSession(result);

    prepareAuthenticatedUser();

    showApplicationView(
      APP_STATE.session
    );

  }

  catch (error) {

    hideLoading();


    showLoginMessage(
      error.message ||
      "No fue posible validar el acceso."
    );

  }

  finally {

    button.disabled = false;

  }

}


/* =========================================================
   MÓDULO 03 - CREAR SESIÓN
   ========================================================= */

function createSession(result) {

  const expiration =
    Date.now() +
    (
      APP_CONFIG.session.expirationMinutes *
      60 *
      1000
    );


  const session = {

    codigo:
      String(result.codigo),

    correo:
      String(result.correo)
        .trim()
        .toLowerCase(),

    nombre:
      String(result.nombre)
        .trim(),

    expiresAt:
      expiration

  };


  APP_STATE.session =
    session;


  APP_STATE.authenticated =
    true;


  sessionStorage.setItem(
    APP_CONFIG.session.storageKey,
    JSON.stringify(session)
  );

}


/* =========================================================
   MÓDULO 04 - RESTAURAR SESIÓN
   ========================================================= */

function restoreSession() {

  const stored =
    sessionStorage.getItem(
      APP_CONFIG.session.storageKey
    );


  if (!stored) {

    showLoginView();

    return;

  }


  try {

    const session =
      JSON.parse(stored);


    if (
      !session.expiresAt ||
      Date.now() > session.expiresAt
    ) {

      clearSession();

      showLoginView();

      return;

    }


    APP_STATE.session =
      session;


    APP_STATE.authenticated =
      true;


    prepareAuthenticatedUser();


    showApplicationView(session);

  }

  catch (error) {

    console.error(
      "No fue posible restaurar la sesión:",
      error
    );


    clearSession();

    showLoginView();

  }

}


/* =========================================================
   MÓDULO 05 - DATOS DEL USUARIO AUTENTICADO
   ========================================================= */

function prepareAuthenticatedUser() {

  if (!APP_STATE.session) {

    return;

  }


  const correo =
    document.getElementById("correo");


  const solicitante =
    document.getElementById("solicitante");


  const sessionName =
    document.getElementById("sessionUserName");


  if (correo) {

    correo.value =
      APP_STATE.session.correo;

  }


  if (solicitante) {

    solicitante.value =
      APP_STATE.session.nombre;

  }


  if (sessionName) {

    sessionName.textContent =
      APP_STATE.session.nombre;

  }

}


/* =========================================================
   MÓDULO 06 - CERRAR SESIÓN
   ========================================================= */

function clearSession() {

  sessionStorage.removeItem(
    APP_CONFIG.session.storageKey
  );


  APP_STATE.session =
    null;


  APP_STATE.authenticated =
    false;

}


function logout() {

  clearSession();


  resetOrderForm(
    false
  );


  document
    .getElementById("loginForm")
    .reset();


  showLoginView();

}


/* =========================================================
   MÓDULO 07 - ENVÍO DEL PEDIDO
   ========================================================= */

async function handleOrderSubmit(event) {

  event.preventDefault();


  /*
   * Evita doble clic durante procesamiento.
   */

  if (APP_STATE.submitting) {

    return;

  }


  /*
   * Comprueba que exista sesión.
   */

  if (
    !APP_STATE.authenticated ||
    !APP_STATE.session
  ) {

    clearSession();

    showLoginView();

    return;

  }


  /*
   * Comprueba expiración.
   */

  if (
    APP_STATE.session.expiresAt <
    Date.now()
  ) {

    clearSession();

    showLoginView();

    return;

  }


  const validation =
    validateCompleteForm();


  if (!validation.valid) {

    showMessage(
      validation.message,
      "error"
    );

    return;

  }


  const submitButton =
    document.getElementById(
      "btnSubmit"
    );


  APP_STATE.submitting =
    true;


  submitButton.disabled =
    true;


  try {

    showLoading(
      "Procesando solicitud",
      "Guardando información. No cierre esta ventana."
    );


    const rawResponse =
      await sendRequestToApi();


    const response =
      normalizeApiResponse(
        rawResponse
      );


    hideLoading();


    if (!response.success) {

      throw new Error(
        response.message ||
        "No fue posible registrar la solicitud."
      );

    }


    /*
     * Si accidentalmente volvemos a modo prueba,
     * no reiniciamos como si fuera producción.
     */

    if (response.testMode) {

      showMessage(
        "Formulario validado correctamente. El envío está en modo de prueba.",
        "success"
      );

      return;

    }


    /*
     * ÉXITO REAL
     */

    await handleSuccessfulSubmission();

  }

  catch (error) {

    hideLoading();


    console.error(
      "Error durante el envío:",
      error
    );


    showMessage(
      error.message ||
      "No fue posible procesar la solicitud.",
      "error"
    );

  }

  finally {

    APP_STATE.submitting =
      false;


    submitButton.disabled =
      false;

  }

}


/* =========================================================
   MÓDULO 08 - ENVÍO EXITOSO
   ========================================================= */

async function handleSuccessfulSubmission() {

  /*
   * Mostramos confirmación primero.
   */

  showMessage(
    "✅ Solicitud registrada correctamente. Preparando una nueva solicitud...",
    "success"
  );


  /*
   * Espera corta para que la persona
   * pueda ver la confirmación.
   */

  await wait(
    1800
  );


  /*
   * Reinicia únicamente datos del pedido.
   * La sesión permanece activa.
   */

  resetOrderForm(
    true
  );


  /*
   * Volvemos al inicio.
   */

  showStep(1);


  /*
   * Mensaje útil después del reinicio.
   */

  showMessage(
    "✅ Solicitud anterior registrada. Puede ingresar una nueva solicitud.",
    "success"
  );

}


/* =========================================================
   MÓDULO 09 - REINICIAR FORMULARIO
   ========================================================= */

function resetOrderForm(
  keepAuthenticatedUser = true
) {

  const form =
    document.getElementById(
      "pedidoForm"
    );


  if (!form) {

    return;

  }


  /*
   * Limpia todos los campos.
   */

  form.reset();


  /*
   * Limpia estado interno.
   */

  APP_STATE.currentStep =
    1;


  APP_STATE.selectedFile =
    null;


  /*
   * Limpia errores.
   */

  clearAllValidationErrors();


  /*
   * Restablece elementos condicionales.
   */

  updateOrderTypeUI();

  updateSelectedFile();

  updateDetailCounter();


  /*
   * Si sigue autenticado, volvemos a colocar
   * correo y nombre corporativos.
   */

  if (
    keepAuthenticatedUser &&
    APP_STATE.session
  ) {

    prepareAuthenticatedUser();

  }

}


/* =========================================================
   MÓDULO 10 - UTILIDAD DE ESPERA
   ========================================================= */

function wait(milliseconds) {

  return new Promise(
    function (resolve) {

      setTimeout(
        resolve,
        milliseconds
      );

    }
  );

}


/* =========================================================
   MÓDULO 11 - PROTECCIÓN AL CERRAR PÁGINA
   ========================================================= */

window.addEventListener(
  "beforeunload",
  function (event) {

    if (APP_STATE.submitting) {

      event.preventDefault();

      event.returnValue = "";

    }

  }
);


/* =========================================================
   MÓDULO 12 - ERRORES GLOBALES
   ========================================================= */

window.addEventListener(
  "error",
  function (event) {

    console.error(
      "Error de aplicación:",
      event.error ||
      event.message
    );

  }
);


window.addEventListener(
  "unhandledrejection",
  function (event) {

    console.error(
      "Error asíncrono:",
      event.reason
    );

  }
);