/* =========================================================
   SOLICITUDES DE PEDIDOS GH - POZUELO
   Archivo: js/config.js

   IMPORTANTE:
   EXISTEN 2 FLUJOS DIFERENTES DE POWER AUTOMATE.
   NO INTERCAMBIAR SUS URL.
   ========================================================= */

"use strict";


/* =========================================================
   MÓDULO 01 - CONFIGURACIÓN GENERAL
   ========================================================= */

const APP_CONFIG = {


  /* =======================================================
     APLICACIÓN
     ======================================================= */

  app: {

    name:
      "Solicitudes de Pedidos GH",

    area:
      "Gestión Humana",

    company:
      "Pozuelo",

    version:
      "2.1.0"

  },


  /* =======================================================
     FORMULARIO
     ======================================================= */

  form: {

    totalSteps:
      4,

    maxDetalleCharacters:
      1000,

    allowedEmailDomains: [
      "pozuelo.cr"
    ],

    areas: [
      "Comunicaciones",
      "Servicios al Colaborador",
      "Seguridad y Salud en el Trabajo",
      "Gestión de terceros",
      "Bienestar",
      "GH Comercial",
      "GH Operaciones",
      "GH Soporte"
    ]

  },


  /* =======================================================
     COTIZACIONES
     ======================================================= */

  upload: {

    maxFileSizeMB:
      10,

    allowedExtensions: [
      "pdf",
      "png",
      "jpg",
      "jpeg",
      "xlsx",
      "xls",
      "doc",
      "docx"
    ]

  },


  /* =======================================================
     SESIÓN

     La sesión visual dura 30 minutos.
     El backend vuelve a validar al usuario al registrar.
     ======================================================= */

  session: {

    enabled:
      true,

    expirationMinutes:
      30,

    storageKey:
      "pedidosGHSession"

  },


  /* =======================================================
     MÓDULO 02 - API LOGIN
     =======================================================

     FLUJO POWER AUTOMATE:

     API - Login Pedidos GH

     ESTE FLUJO ESPERA:

     {
       "codigo": "...",
       "correo": "..."
     }

     ======================================================= */

  auth: {

    endpoint:
      "https://d1f2cb956cafe9a6afb305a7663cbd.eb.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/31/workflows/a9d7be4755d84eceb8f2eda73d93af79/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=1myvuvuAZ1OUASFkKlJl1ztizzsa4aeINEzpL1luhs0",

    timeoutMs:
      30000

  },


  /* =======================================================
     MÓDULO 03 - API REGISTRAR PEDIDO
     =======================================================

     FLUJO POWER AUTOMATE:

     API - Registrar Pedido GH

     ESTE FLUJO ESPERA:

     {
       "employeeCode": "...",
       "email": "...",
       "area": "...",
       "requester": "...",
       "orderType": "...",
       ...
     }

     ======================================================= */

  api: {

    enabled:
      true,

    endpoint:
      "https://d1f2cb956cafe9a6afb305a7663cbd.eb.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/24/workflows/7ac71164b7ae43fd88db0b217cfb3211/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=IcchBfEwd_o3wrLt0Au_DG_5HytoDihDxRGdjXEBB2o",

    timeoutMs:
      60000

  }

};


/* =========================================================
   MÓDULO 04 - ESTADO DE LA APLICACIÓN
   ========================================================= */

const APP_STATE = {

  currentStep:
    1,

  authenticated:
    false,

  submitting:
    false,

  selectedFile:
    null,

  session:
    null

};


/* =========================================================
   MÓDULO 05 - UTILIDADES
   ========================================================= */

function getConfig() {

  return APP_CONFIG;

}


function getAppState() {

  return APP_STATE;

}