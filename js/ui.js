/* =========================================================
   SOLICITUDES DE PEDIDOS GH
   js/ui.js
   ========================================================= */

"use strict";


function getUIElements() {

  return {

    loginView:
      document.getElementById(
        "loginView"
      ),

    appView:
      document.getElementById(
        "appView"
      ),

    loginMessage:
      document.getElementById(
        "loginMessage"
      ),

    steps:
      document.querySelectorAll(
        ".form-step"
      ),

    btnNext:
      document.getElementById(
        "btnNext"
      ),

    btnPrev:
      document.getElementById(
        "btnPrev"
      ),

    btnSubmit:
      document.getElementById(
        "btnSubmit"
      ),

    progressFill:
      document.getElementById(
        "progressFill"
      ),

    progressBar:
      document.querySelector(
        ".progress-bar"
      ),

    stepIndicator:
      document.getElementById(
        "stepIndicator"
      ),

    progressPercent:
      document.getElementById(
        "progressPercent"
      ),

    message:
      document.getElementById(
        "formMessage"
      )

  };

}


/* =========================================================
   LOGIN UI
   ========================================================= */

function showLoginView() {

  const ui =
    getUIElements();


  ui.loginView.hidden =
    false;


  ui.appView.hidden =
    true;

}


function showApplicationView(
  session
) {

  const ui =
    getUIElements();


  ui.loginView.hidden =
    true;


  ui.appView.hidden =
    false;


  document.getElementById(
    "sessionUserName"
  ).textContent =
    session.nombre;


  document.getElementById(
    "correo"
  ).value =
    session.correo;


  document.getElementById(
    "solicitante"
  ).value =
    session.nombre;


  showStep(1);

}


function showLoginMessage(
  message,
  type = "error"
) {

  const element =
    document.getElementById(
      "loginMessage"
    );


  element.textContent =
    message;


  element.className =
    `login-message ${type}`;


  element.hidden =
    false;

}


function hideLoginMessage() {

  const element =
    document.getElementById(
      "loginMessage"
    );


  element.hidden =
    true;


  element.textContent =
    "";

}


/* =========================================================
   PASOS
   ========================================================= */

function showStep(stepNumber) {

  const ui =
    getUIElements();


  APP_STATE.currentStep =
    stepNumber;


  ui.steps.forEach(
    function (step) {

      step.classList.toggle(

        "active",

        Number(
          step.dataset.step
        ) === stepNumber

      );

    }
  );


  updateNavigation();

  updateProgress();

  hideMessage();


  if (stepNumber === 4) {

    updateSummary();

  }


  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}


function updateNavigation() {

  const ui =
    getUIElements();

  const current =
    APP_STATE.currentStep;

  const total =
    APP_CONFIG.form.totalSteps;


  ui.btnPrev.hidden =
    current === 1;


  ui.btnNext.hidden =
    current === total;


  ui.btnSubmit.hidden =
    current !== total;

}


function updateProgress() {

  const ui =
    getUIElements();

  const current =
    APP_STATE.currentStep;

  const total =
    APP_CONFIG.form.totalSteps;

  const percentage =
    Math.round(
      current /
      total *
      100
    );


  ui.progressFill.style.width =
    `${percentage}%`;


  ui.stepIndicator.textContent =
    `Paso ${current} de ${total}`;


  ui.progressPercent.textContent =
    `${percentage}%`;


  ui.progressBar.setAttribute(
    "aria-valuenow",
    String(percentage)
  );

}


/* =========================================================
   MENSAJES
   ========================================================= */

function showMessage(
  message,
  type = "error"
) {

  const element =
    document.getElementById(
      "formMessage"
    );


  element.textContent =
    message;


  element.className =
    `form-message ${type}`;


  element.hidden =
    false;

}


function hideMessage() {

  const element =
    document.getElementById(
      "formMessage"
    );


  element.hidden =
    true;

  element.textContent =
    "";

}


/* =========================================================
   NAVEGACIÓN
   ========================================================= */

function goToNextStep() {

  const result =
    validateCurrentStep(
      APP_STATE.currentStep
    );


  if (!result.valid) {

    showMessage(
      result.message
    );

    return;

  }


  showStep(
    APP_STATE.currentStep + 1
  );

}


function goToPreviousStep() {

  if (
    APP_STATE.currentStep > 1
  ) {

    showStep(
      APP_STATE.currentStep - 1
    );

  }

}


/* =========================================================
   SERVICIO / MATERIAL
   ========================================================= */

function updateOrderTypeUI() {

  const type =
    getSelectedOrderType();


  const group =
    document.getElementById(
      "numeroMaterialGroup"
    );


  const input =
    document.getElementById(
      "numeroMaterial"
    );


  if (type === "Material") {

    group.hidden =
      false;

    input.required =
      true;

  }

  else {

    group.hidden =
      true;

    input.required =
      false;

    input.value =
      "";

  }

}


/* =========================================================
   DETALLE
   ========================================================= */

function updateDetailCounter() {

  const input =
    document.getElementById(
      "detalle"
    );


  document.getElementById(
    "detalleCounter"
  ).textContent =
    `${input.value.length} / ${APP_CONFIG.form.maxDetalleCharacters}`;

}


/* =========================================================
   COTIZACIÓN
   ========================================================= */

function updateSelectedFile() {

  const input =
    document.getElementById(
      "cotizacion"
    );


  const display =
    document.getElementById(
      "selectedFile"
    );


  if (
    !input.files ||
    input.files.length === 0
  ) {

    APP_STATE.selectedFile =
      null;

    display.hidden =
      true;

    return;

  }


  const file =
    input.files[0];


  APP_STATE.selectedFile =
    file;


  display.textContent =
    `✓ ${file.name} (${(
      file.size /
      1024 /
      1024
    ).toFixed(2)} MB)`;


  display.hidden =
    false;

}


/* =========================================================
   RESUMEN
   ========================================================= */

function setSummaryValue(
  id,
  value
) {

  document.getElementById(
    id
  ).textContent =
    cleanValue(value) || "-";

}


function updateSummary() {

  setSummaryValue(
    "summaryCorreo",
    document.getElementById(
      "correo"
    ).value
  );


  setSummaryValue(
    "summaryArea",
    document.getElementById(
      "area"
    ).value
  );


  setSummaryValue(
    "summarySolicitante",
    document.getElementById(
      "solicitante"
    ).value
  );


  setSummaryValue(
    "summaryTipo",
    getSelectedOrderType()
  );


  setSummaryValue(
    "summaryProveedor",
    document.getElementById(
      "proveedor"
    ).value
  );


  setSummaryValue(
    "summaryCecos",
    document.getElementById(
      "cecos"
    ).value
  );


  setSummaryValue(

    "summaryCotizacion",

    APP_STATE.selectedFile
      ? APP_STATE.selectedFile.name
      : "-"

  );

}


/* =========================================================
   LOADING
   ========================================================= */

function showLoading(
  title,
  message
) {

  const overlay =
    document.getElementById(
      "loadingOverlay"
    );


  document.getElementById(
    "loadingTitle"
  ).textContent =
    title;


  document.getElementById(
    "loadingMessage"
  ).textContent =
    message;


  overlay.classList.add(
    "active"
  );

}


function hideLoading() {

  document.getElementById(
    "loadingOverlay"
  ).classList.remove(
    "active"
  );

}


/* =========================================================
   INICIALIZACIÓN UI
   ========================================================= */

function initializeUI() {

  document.getElementById(
    "btnNext"
  ).addEventListener(
    "click",
    goToNextStep
  );


  document.getElementById(
    "btnPrev"
  ).addEventListener(
    "click",
    goToPreviousStep
  );


  document
    .querySelectorAll(
      'input[name="tipoPedido"]'
    )
    .forEach(
      function (radio) {

        radio.addEventListener(
          "change",
          updateOrderTypeUI
        );

      }
    );


  document.getElementById(
    "detalle"
  ).addEventListener(
    "input",
    updateDetailCounter
  );


  document.getElementById(
    "cotizacion"
  ).addEventListener(
    "change",
    updateSelectedFile
  );


  updateDetailCounter();

  updateOrderTypeUI();

}