/* =========================================================
   SOLICITUDES DE PEDIDOS GH - POZUELO
   Archivo: js/api.js

   MÓDULO 01 - INTEGRACIÓN CON POWER AUTOMATE
   ========================================================= */

"use strict";


/* =========================================================
   MÓDULO 01 - AUTENTICACIÓN
   Flujo: API - Login Pedidos GH
   ========================================================= */

async function authenticateUser(
  codigo,
  correo
) {

  const endpoint =
    String(
      APP_CONFIG.auth.endpoint || ""
    ).trim();


  if (
    !endpoint ||
    endpoint.includes("PEGA_AQUI")
  ) {

    throw new Error(
      "El servicio de autenticación no está configurado."
    );

  }


  const controller =
    new AbortController();


  const timeout =
    setTimeout(
      function () {

        controller.abort();

      },

      APP_CONFIG.auth.timeoutMs ||
      30000
    );


  try {

    const payload = {

      codigo:
        String(codigo || "")
          .trim(),

      correo:
        String(correo || "")
          .trim()
          .toLowerCase()

    };


    const response =
      await fetch(

        endpoint,

        {

          method:
            "POST",

          headers: {

            "Content-Type":
              "application/json",

            "Accept":
              "application/json"

          },

          body:
            JSON.stringify(payload),

          signal:
            controller.signal

        }

      );


    const result =
      await readApiResponse(
        response
      );


    if (!response.ok) {

      throw new Error(

        getApiErrorMessage(
          result,
          "No fue posible validar el acceso."
        )

      );

    }


    return result;

  }

  catch (error) {

    if (
      error.name ===
      "AbortError"
    ) {

      throw new Error(
        "La validación tardó demasiado. Intente nuevamente."
      );

    }


    throw error;

  }

  finally {

    clearTimeout(timeout);

  }

}


/* =========================================================
   MÓDULO 02 - CONSTRUIR DATOS DEL PEDIDO
   ========================================================= */

function buildRequestData() {

  const file =
    APP_STATE.selectedFile;


  const session =
    APP_STATE.session;


  if (!session) {

    throw new Error(
      "La sesión no está disponible. Inicie sesión nuevamente."
    );

  }


  return {

    timestamp:
      new Date().toISOString(),

    employeeCode:
      String(
        session.codigo || ""
      ).trim(),

    email:
      String(
        session.correo || ""
      )
        .trim()
        .toLowerCase(),

    area:
      cleanValue(
        document
          .getElementById("area")
          .value
      ),

    /*
     * El solicitante se toma de la sesión
     * corporativa, no de un valor manipulable.
     */

    requester:
      String(
        session.nombre || ""
      ).trim(),

    orderType:
      getSelectedOrderType(),

    materialNumber:
      cleanValue(
        document
          .getElementById(
            "numeroMaterial"
          )
          .value
      ),

    creditor:
      cleanValue(
        document
          .getElementById(
            "cedulaAcreedor"
          )
          .value
      ),

    provider:
      cleanValue(
        document
          .getElementById(
            "proveedor"
          )
          .value
      ),

    detail:
      cleanValue(
        document
          .getElementById(
            "detalle"
          )
          .value
      ),

    costCenter:
      cleanValue(
        document
          .getElementById(
            "cecos"
          )
          .value
      ),

    quotation: {

      fileName:
        file
          ? file.name
          : "",

      fileType:
        file
          ? file.type
          : "",

      fileSize:
        file
          ? Number(file.size)
          : 0,

      contentBase64:
        ""

    }

  };

}


/* =========================================================
   MÓDULO 03 - ARCHIVO A BASE64
   ========================================================= */

function fileToBase64(
  file
) {

  return new Promise(
    function (
      resolve,
      reject
    ) {

      if (!file) {

        reject(
          new Error(
            "No se encontró el archivo de cotización."
          )
        );

        return;

      }


      const reader =
        new FileReader();


      reader.onload =
        function () {

          try {

            const result =
              String(
                reader.result || ""
              );


            if (!result) {

              reject(
                new Error(
                  "La cotización no contiene información válida."
                )
              );

              return;

            }


            /*
             * FileReader genera:
             *
             * data:application/pdf;base64,AAAA...
             *
             * Power Automate necesita solamente:
             *
             * AAAA...
             */

            const commaPosition =
              result.indexOf(",");


            const base64 =
              commaPosition >= 0
                ? result.substring(
                    commaPosition + 1
                  )
                : result;


            if (!base64) {

              reject(
                new Error(
                  "No fue posible preparar la cotización."
                )
              );

              return;

            }


            resolve(base64);

          }

          catch (error) {

            reject(error);

          }

        };


      reader.onerror =
        function () {

          reject(
            new Error(
              "No fue posible leer la cotización seleccionada."
            )
          );

        };


      reader.readAsDataURL(
        file
      );

    }
  );

}


/* =========================================================
   MÓDULO 04 - CONSTRUIR PAYLOAD COMPLETO
   ========================================================= */

async function buildApiPayload() {

  const data =
    buildRequestData();


  if (!APP_STATE.selectedFile) {

    throw new Error(
      "Debe adjuntar una cotización."
    );

  }


  data.quotation.contentBase64 =
    await fileToBase64(
      APP_STATE.selectedFile
    );


  return data;

}


/* =========================================================
   MÓDULO 05 - REGISTRAR PEDIDO
   Flujo: API - Registrar Pedido GH
   ========================================================= */

async function sendRequestToApi() {

  /*
   * MODO PRUEBA
   */

  if (
    APP_CONFIG.api.enabled !== true
  ) {

    console.info(
      "Pedidos GH ejecutándose en modo de prueba."
    );


    return {

      success:
        true,

      testMode:
        true,

      message:
        "Formulario validado correctamente."

    };

  }


  const endpoint =
    String(
      APP_CONFIG.api.endpoint || ""
    ).trim();


  if (
    !endpoint ||
    endpoint.includes("PEGA_AQUI")
  ) {

    throw new Error(
      "El servicio de registro de pedidos no está configurado."
    );

  }


  /*
   * Construimos PRIMERO el payload.
   *
   * Esto incluye la cotización Base64.
   */

  const payload =
    await buildApiPayload();


  /*
   * DEBUG SEGURO:
   *
   * No imprimimos contentBase64 ni endpoint.
   */

  console.info(
    "Enviando Pedido GH:",
    {
      employeeCode:
        payload.employeeCode,

      email:
        payload.email,

      area:
        payload.area,

      orderType:
        payload.orderType,

      provider:
        payload.provider,

      costCenter:
        payload.costCenter,

      quotationName:
        payload.quotation.fileName,

      quotationSize:
        payload.quotation.fileSize
    }
  );


  const controller =
    new AbortController();


  const timeout =
    setTimeout(
      function () {

        controller.abort();

      },

      APP_CONFIG.api.timeoutMs ||
      60000
    );


  try {

    /*
     * IMPORTANTE:
     *
     * Power Automate espera POST.
     * Se fuerza explícitamente aquí.
     */

    const response =
      await fetch(

        endpoint,

        {

          method:
            "POST",

          headers: {

            "Content-Type":
              "application/json",

            "Accept":
              "application/json"

          },

          body:
            JSON.stringify(
              payload
            ),

          signal:
            controller.signal

        }

      );


    const result =
      await readApiResponse(
        response
      );


    /*
     * Si Power Automate devuelve
     * 400 / 403 / 500 / etc.,
     * conservamos el mensaje real.
     */

    if (!response.ok) {

      console.error(
        "Power Automate respondió:",
        response.status,
        result
      );


      throw new Error(

        getApiErrorMessage(

          result,

          `Power Automate respondió con estado ${response.status}.`

        )

      );

    }


    return result;

  }

  catch (error) {

    if (
      error.name ===
      "AbortError"
    ) {

      throw new Error(
        "El registro tardó demasiado. Verifique antes de volver a enviar para evitar duplicados."
      );

    }


    throw error;

  }

  finally {

    clearTimeout(timeout);

  }

}


/* =========================================================
   MÓDULO 06 - LEER RESPUESTA HTTP
   ========================================================= */

async function readApiResponse(
  response
) {

  const text =
    await response.text();


  if (!text) {

    return {};

  }


  try {

    return JSON.parse(
      text
    );

  }

  catch {

    /*
     * Por si Power Automate devuelve
     * texto en lugar de JSON.
     */

    return {

      message:
        text

    };

  }

}


/* =========================================================
   MÓDULO 07 - EXTRAER MENSAJE DE ERROR
   ========================================================= */

function getApiErrorMessage(
  result,
  fallback
) {

  if (!result) {

    return fallback;

  }


  if (
    typeof result.message ===
    "string" &&
    result.message.trim()
  ) {

    return result.message;

  }


  if (
    result.error &&
    typeof result.error.message ===
    "string" &&
    result.error.message.trim()
  ) {

    return result.error.message;

  }


  return fallback;

}


/* =========================================================
   MÓDULO 08 - NORMALIZAR RESPUESTA DE PEDIDOS
   ========================================================= */

function normalizeApiResponse(
  response
) {

  if (!response) {

    return {

      success:
        false,

      message:
        "No se recibió respuesta del servicio."

    };

  }


  if (
    response.success === true
  ) {

    return {

      success:
        true,

      testMode:
        response.testMode === true,

      message:
        response.message ||
        "Solicitud registrada correctamente.",

      requestId:
        response.requestId ||
        null

    };

  }


  return {

    success:
      false,

    message:
      getApiErrorMessage(
        response,
        "No fue posible registrar la solicitud."
      )

  };

}