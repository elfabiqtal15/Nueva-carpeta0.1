/**
 * OMNI-BUSINESS STRATEGIST ELITE - ENGINE 2026
 * Full Stable Integration - Gemini 3 Edition
 */

const CONFIG = {
    // 1. REEMPLAZA ESTA CLAVE POR LA NUEVA QUE GENERES
    API_KEY: "AIzaSyAEZK69e1q_k2Q5RVulwByHJeICXG5dYxw", 
    
    // 2. Modelo confirmado por tu captura de pantalla
    MODEL: "gemini-3-flash-preview", 
    
    URL_BASE: "https://generativelanguage.googleapis.com/v1beta/models/",
    COOLDOWN_TIME: 60 // Aumentado a 60s para recuperarse mejor del error 429
};

// Memoria del sistema con instrucciones de experto
let chatMemory = [
    {
        role: "user",
        parts: [{ text: `SYSTEM INSTRUCTION: Act as Omni-Business Strategist Elite. 
        Focus: ROI, Porter's 5 Forces, Blue Ocean Strategy, Pareto Principle.
        Response Format: 1. Diagnosis, 2. Master Strategy, 3. Tactics (1,2,3), 4. Success KPIs.
        Strict Rule: Warning on safety/financial risks. Professional & Visionary tone.` }]
    },
    {
        role: "model",
        parts: [{ text: "Protocolos Gemini 3 activos. Sistema de consultoría estratégica en línea." }]
    }
];

/**
 * Función Principal: Ejecuta la consulta a la API
 */
async function consultarEstrategia() {
    const dom = {
        input: document.getElementById('inputNegocio'),
        pantalla: document.getElementById('resultado'),
        btn: document.getElementById('btnConsultar'),
        historial: document.getElementById('historialList')
    };

    const consulta = dom.input.value.trim();
    
    // Validaciones de seguridad: evita campos vacíos o clics repetidos
    if (!consulta || dom.btn.disabled) return;

    // Bloquear interfaz y mostrar carga
    toggleUI(dom, false);
    dom.pantalla.innerHTML = `<div class="status-msg">🚀 Conectando con Núcleo Gemini 3...</div>`;

    try {
        const url = `${CONFIG.URL_BASE}${CONFIG.MODEL}:generateContent?key=${CONFIG.API_KEY}`;
        
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                contents: [...chatMemory, { role: "user", parts: [{ text: consulta }] }] 
            })
        });

        // Manejo específico del error 429 (Límite de peticiones)
        if (response.status === 429) {
            handleError({ code: 429, message: "Límite excedido" }, dom);
            return;
        }

        const data = await response.json();

        // Manejo de errores devueltos por la API (como el 404)
        if (data.error) {
            handleError(data.error, dom);
            return;
        }

        // Procesar éxito
        if (data.candidates && data.candidates[0].content) {
            const rawText = data.candidates[0].content.parts[0].text;
            
            // Actualizar memoria para mantener el contexto
            chatMemory.push({ role: "user", parts: [{ text: consulta }] });
            chatMemory.push({ role: "model", parts: [{ text: rawText }] });

            // Mostrar resultado con formato limpio
            dom.pantalla.innerText = formatResponse(rawText);
            actualizarHistorial(consulta, dom.historial);
            dom.input.value = "";
        }

    } catch (err) {
        console.error("Error crítico:", err);
        dom.pantalla.innerText = "❌ Fallo de conexión: Revisa tu internet o la API Key.";
    } finally {
        // Solo reactivar el botón si no estamos en tiempo de enfriamiento (cooldown)
        if (!dom.btn.innerText.includes("s...")) {
            toggleUI(dom, true);
        }
    }
}

/**
 * UTILERÍAS DEL SISTEMA
 */

function toggleUI(dom, active) {
    if (!dom.btn) return;
    dom.btn.disabled = !active;
    dom.btn.style.opacity = active ? "1" : "0.5";
    dom.btn.innerText = active ? "Ejecutar Análisis" : "Procesando...";
}

function formatResponse(text) {
    return text
        .replace(/\*\*/g, '') 
        .replace(/###/g, '■')
        .replace(/- /g, '• ')
        .trim();
}

function handleError(error, dom) {
    const code = error.code || 0;
    
    if (code === 429 || error.status === "RESOURCE_EXHAUSTED") {
        dom.pantalla.innerHTML = `<div style="color: #fbbf24;">⚠️ CAPACIDAD SATURADA: Google solicita una pausa. Reiniciando en el temporizador...</div>`;
        iniciarEnfriamiento(CONFIG.COOLDOWN_TIME, dom.btn);
    } else if (code === 404) {
        dom.pantalla.innerText = `❌ ERROR 404: El modelo '${CONFIG.MODEL}' no fue encontrado. Verifica la URL o versión en CONFIG.`;
        toggleUI(dom, true);
    } else {
        dom.pantalla.innerText = `❌ Error ${code}: ${error.message}`;
        toggleUI(dom, true);
    }
}

function iniciarEnfriamiento(segundos, btn) {
    let cuenta = segundos;
    btn.disabled = true;
    
    const timer = setInterval(() => {
        btn.innerText = `Protocolo en ${cuenta}s...`;
        cuenta--;

        if (cuenta < 0) {
            clearInterval(timer);
            btn.disabled = false;
            btn.innerText = "Ejecutar Análisis";
        }
    }, 1000);
}

function actualizarHistorial(texto, container) {
    if (!container) return;
    const item = document.createElement('div');
    item.className = 'historial-item';
    item.innerText = texto.length > 30 ? texto.substring(0, 30) + "..." : texto;
    container.prepend(item);
}