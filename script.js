// ==UserScript==
// @name         XMLHttpRequest
// @namespace    http://tampermonkey.net/
// @version      2026-09-21
// @description  try to take over the world!
// @author       You
// @match        https://*/*
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 1. Interceptar Fetch
    const originalFetch = window.fetch;
    window.fetch = async function(...args) {
        const response = await originalFetch.apply(this, args);
        const clone = response.clone();

        clone.text().then(text => {
            console.group('[Fetch Interceptado]:', args[0]);
            try {
                console.log('Data (JSON):', JSON.parse(text));
            } catch (e) {
                console.log('Data (Texto):', text);
            }
            console.groupEnd();
        }).catch(err => console.error('Error leyendo fetch:', err));

        return response;
    };

    // 2. Interceptar XMLHttpRequest (XHR / jQuery AJAX)
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(method, url) {
        this._url = url;
        return originalOpen.apply(this, arguments);
    };

    XMLHttpRequest.prototype.send = function() {
    this.addEventListener('load', function() {
        try {
            let contenido = this.responseText;
            if (!contenido) return;

            // Intentamos formatear con sangría si es JSON, sino lo dejamos como texto plano
            try {
                const jsonParsed = JSON.parse(contenido);
                contenido = JSON.stringify(jsonParsed, null, 2);
            } catch (e) {
                // Si no es JSON, se conserva el texto tal cual
            }

            // Crear el Blob de texto
            const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);

            // Crear un elemento <a> invisible para disparar la descarga
            const a = document.createElement('a');
            a.href = url;

            // Generar un nombre único basado en la hora actual
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            a.download = `xhr_response_${timestamp}.txt`;

            // Disparar la descarga y limpiar recursos
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (err) {
            console.error('Error descargando el archivo XHR:', err);
        }
    });

    return originalSend.apply(this, arguments);
};
})();
