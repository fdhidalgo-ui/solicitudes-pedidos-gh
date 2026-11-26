/* =========================================================
   SOLICITUDES DE PEDIDOS GH - POZUELO
   Archivo: js/validation.js

   MÓDULO 01 - VALIDACIONES DEL FORMULARIO
   ========================================================= */

"use strict";


/* =========================================================
   MÓDULO 01 - UTILIDADES
   ========================================================= */

function cleanValue(value) {
  return String(value || "").trim();
}


function getField(id) {
  return document.getElementById(id);
}


function clearFieldError(field) {

  if (!field) return;

  field.classList.remove("field-error");

  field.removeAttribute("aria-invalid");
}


/* =========================================================
   MÓDULO 02 - MARCAR CAMPOS INCORRECTOS
   ========================================================= */

function markFieldError(field) {

  if (!field) return;

  field.classList.add("field-error");

  field.setAttribute(
    "aria-invalid",
    "true"
  );
}


function clearAllValidationErrors() {

  document
    .querySelectorAll(".field-error")
    .forEach(function (field) {

      clearFieldError(field);

    });

}


/* =========================================================
   MÓDULO 03 - CORREO CORPORATIVO
   ========================================================= */

function validateEmail(email) {

  const value =
    cleanValue(email)
      .toLowerCase();

  if (!value) {

    return {
      valid: false,
      message:
        "Ingrese su correo electrónico corporativo."
    };

  }


  const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


  if (!emailPattern.test(value)) {

    return {
      valid: false,
      message:
        "Ingrese una dirección de correo válida."
    };

  }


  const domain =
    value.split("@")[1];


  const allowedDomains =
    APP_CONFIG.form.allowedEmailDomains;


  if (
    allowedDomains.length > 0 &&
    !allowedDomains.includes(domain)
  ) {

    return {
      valid: false,
      message:
        "Utilice su correo corporativo @pozuelo.cr."
    };

  }


  return {
    valid: true
  };
}


/* =========================================================
   MÓDULO 04 - CAMPO OBLIGATORIO
   ========================================================= */

function validateRequiredField(
  field,
  fieldName
) {

  if (!field) {

    return {
      valid: false,
      message:
        `No se encontró el campo ${fieldName}.`
    };

  }


  const value =
    cleanValue(field.value);


  if (!value) {

    markFieldError(field);

    return {
      valid: false,
      message:
        `Complete el campo "${fieldName}".`
    };

  }


  clearFieldError(field);


  return {
    valid: true
  };
}


/* =========================================================
   MÓDULO 05 - TIPO DE PEDIDO
   ========================================================= */

function getSelectedOrderType() {

  const selected =
    document.querySelector(
      'input[name="tipoPedido"]:checked'
    );


  return selected
    ? selected.value
    : "";
}


function validateOrderType() {

  const selectedType =
    getSelectedOrderType();


  if (!selectedType) {

    return {
      valid: false,
      message:
        "Seleccione si el pedido corresponde a un servicio o a un material."
    };

  }


  return {
    valid: true
  };
}


/* =========================================================
   MÓDULO 06 - NÚMERO DE MATERIAL
   ========================================================= */

function validateMaterialNumber() {

  const orderType =
    getSelectedOrderType();

  const field =
    getField("numeroMaterial");


  /*
   * Si la solicitud es un servicio,
   * el número de material no es obligatorio.
   */

  if (orderType !== "Material") {

    clearFieldError(field);

    return {
      valid: true
    };

  }


  return validateRequiredField(
    field,
    "Número de material"
  );
}


/* =========================================================
   MÓDULO 07 - COTIZACIÓN
   ========================================================= */

function validateQuotationFile() {

  const input =
    getField("cotizacion");


  if (
    !input ||
    !input.files ||
    input.files.length === 0
  ) {

    if (input) {
      markFieldError(input);
    }

    return {
      valid: false,
      message:
        "Adjunte el archivo de cotización."
    };

  }


  const file =
    input.files[0];


  const fileName =
    file.name.toLowerCase();


  const extension =
    fileName.includes(".")
      ? fileName.split(".").pop()
      : "";


  const allowedExtensions =
    APP_CONFIG.upload.allowedExtensions;


  if (
    !allowedExtensions.includes(extension)
  ) {

    markFieldError(input);

    return {
      valid: false,
      message:
        "El tipo de archivo seleccionado no está permitido."
    };

  }


  const maxBytes =
    APP_CONFIG.upload.maxFileSizeMB *
    1024 *
    1024;


  if (file.size > maxBytes) {

    markFieldError(input);

    return {
      valid: false,
      message:
        `La cotización no puede superar ${APP_CONFIG.upload.maxFileSizeMB} MB.`
    };

  }


  /*
   * Evitamos archivos vacíos.
   */

  if (file.size <= 0) {

    markFieldError(input);

    return {
      valid: false,
      message:
        "El archivo seleccionado está vacío."
    };

  }


  clearFieldError(input);


  return {
    valid: true,
    file: file
  };
}


/* =========================================================
   MÓDULO 08 - VALIDACIÓN PASO 1
   ========================================================= */

function validateStep1() {

  clearAllValidationErrors();


  const correo =
    getField("correo");

  const area =
    getField("area");

  const solicitante =
    getField("solicitante");


  const emailResult =
    validateEmail(correo.value);


  if (!emailResult.valid) {

    markFieldError(correo);

    correo.focus();

    return emailResult;
  }


  clearFieldError(correo);


  const areaResult =
    validateRequiredField(
      area,
      "Área"
    );


  if (!areaResult.valid) {

    area.focus();

    return areaResult;
  }


  const requesterResult =
    validateRequiredField(
      solicitante,
      "Solicitante"
    );


  if (!requesterResult.valid) {

    solicitante.focus();

    return requesterResult;
  }


  return {
    valid: true
  };
}


/* =========================================================
   MÓDULO 09 - VALIDACIÓN PASO 2
   ========================================================= */

function validateStep2() {

  clearAllValidationErrors();


  const typeResult =
    validateOrderType();


  if (!typeResult.valid) {

    return typeResult;
  }


  const materialResult =
    validateMaterialNumber();


  if (!materialResult.valid) {

    getField(
      "numeroMaterial"
    ).focus();

    return materialResult;
  }


  const creditorResult =
    validateRequiredField(

      getField("cedulaAcreedor"),

      "Cédula jurídica y/o número de acreedor"

    );


  if (!creditorResult.valid) {

    getField(
      "cedulaAcreedor"
    ).focus();

    return creditorResult;
  }


  const providerResult =
    validateRequiredField(

      getField("proveedor"),

      "Proveedor"

    );


  if (!providerResult.valid) {

    getField(
      "proveedor"
    ).focus();

    return providerResult;
  }


  return {
    valid: true
  };
}


/* =========================================================
   MÓDULO 10 - VALIDACIÓN PASO 3
   ========================================================= */

function validateStep3() {

  clearAllValidationErrors();


  const detailResult =
    validateRequiredField(
      getField("detalle"),
      "Detalle"
    );


  if (!detailResult.valid) {

    getField(
      "detalle"
    ).focus();

    return detailResult;
  }


  const cecosResult =
    validateRequiredField(
      getField("cecos"),
      "CECOS"
    );


  if (!cecosResult.valid) {

    getField(
      "cecos"
    ).focus();

    return cecosResult;
  }


  const fileResult =
    validateQuotationFile();


  if (!fileResult.valid) {

    return fileResult;
  }


  return {
    valid: true,
    file: fileResult.file
  };
}


/* =========================================================
   MÓDULO 11 - VALIDACIÓN POR PASO
   ========================================================= */

function validateCurrentStep(step) {

  switch (step) {

    case 1:
      return validateStep1();

    case 2:
      return validateStep2();

    case 3:
      return validateStep3();

    case 4:
      return {
        valid: true
      };

    default:
      return {
        valid: false,
        message:
          "Se produjo un error al validar el formulario."
      };

  }
}


/* =========================================================
   MÓDULO 12 - VALIDACIÓN COMPLETA ANTES DE ENVIAR
   ========================================================= */

function validateCompleteForm() {

  const validations = [

    validateStep1(),

    validateStep2(),

    validateStep3()

  ];


  const invalid =
    validations.find(
      function (result) {
        return !result.valid;
      }
    );


  if (invalid) {

    return invalid;
  }


  return {
    valid: true
  };
}


/* =========================================================
   MÓDULO 13 - LIMPIAR ERROR AL CORREGIR CAMPO
   ========================================================= */

document.addEventListener(
  "input",
  function (event) {

    const field =
      event.target;


    if (
      field.classList &&
      field.classList.contains(
        "field-error"
      )
    ) {

      clearFieldError(field);

    }

  }
);


document.addEventListener(
  "change",
  function (event) {

    const field =
      event.target;


    if (
      field.classList &&
      field.classList.contains(
        "field-error"
      )
    ) {

      clearFieldError(field);

    }

  }
);
