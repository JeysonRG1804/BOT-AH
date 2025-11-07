
const { createBot, createProvider, createFlow, addKeyword, EVENTS } = require('@bot-whatsapp/bot')
const QRPortalWeb = require('@bot-whatsapp/portal')
const BaileysProvider = require('@bot-whatsapp/provider/baileys')
const MockAdapter = require('@bot-whatsapp/database/mock')

// Express API para enviar mensajes
const express = require('express');
const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());


// === Helpers (stubs seguros) ===
// Estas funciones son stubs mínimos para evitar ReferenceError en tiempo de ejecución.
// Puedes extenderlas para implementar pausa por usuario en una base de datos si lo deseas.
async function detectarPausaManual(ctx) {
    try {
        // No hacemos nada por ahora; aquí podrías detectar palabras como "pausa" o "hola"
        // y persistir el estado del usuario si lo necesitas.
        return false;
    } catch (e) {
        console.error('Error en detectarPausaManual:', e);
        return false;
    }
}

async function verificarPausaUsuario(ctx, { fallBack } = {}) {
    try {
        // Stub: no bloquea al usuario. Si quieres pausar a un usuario, verifícalo
        // contra una base de datos y llama a fallBack() si está pausado.
        return false;
    } catch (e) {
        console.error('Error en verificarPausaUsuario:', e);
        return false;
    }
}

// Flujo: Menú principal de Personeros
const flowPersoneros = addKeyword(['personeros', 'personero', 'menu personeros'])
    .addAnswer([
        '🇵🇪 ¡Gracias por tu compromiso cDra. Yesmi Katia Ortega Rojas!',
        'Necesitamos guardianes de la democracia en Lima y Callao. La inscripción se realiza únicamente a través de nuestra plataforma web.',
        '',
        'Elige la opción que mejor se adapte a tu interés (responde solo con el número):',
        '1️⃣  IR A INSCRIPCIÓN: Registrarme como Personero de Mesa',
        '2️⃣  Conocer mi Rol: ¿Qué hace un Personero de Mesa?',
        '3️⃣  Requisitos y Próximas Capacitaciones'
    ], { capture: true }, async (ctx, { flowDynamic, fallBack }) => {
        const entrada = (ctx.body || '').trim().toLowerCase();

        if (entrada === '2') {
            await flowDynamic([
                '⚖️ El Personero es el Guardián del Voto: Tu misión es fiscalizar la transparencia electoral durante toda la jornada: Instalación, Sufragio y Escrutinio.',
                'Tu compromiso es vital. Para formalizar tu interés y obtener la credencial, debes registrarte:',
                '➡️ Ir a Inscripción (Opción 1): [PEGAR AQUÍ EL ENLACE EXACTO A LA PÁGINA WEB DE LA DRA. YESMI ORTEGA]',
                'Responde 1 para ir directo al registro.'
            ]);
            return;
        }

        if (entrada === '3') {
            await flowDynamic([
                '🎓 Requisitos Clave: \n1) DNI vigente (Derecho de Sufragio). \n2) Disponibilidad todo el día de las elecciones.',
                'Capacitación: Recibirás el cronograma específico para tu distrito solo después de completar el registro oficial en la web.',
                '¡No esperes más! Regístrate y asegura tu cupo:',
                '➡️ Ir a Inscripción (Opción 1): [PEGAR AQUÍ EL ENLACE EXACTO A LA PÁGINA WEB DE LA DRA. YESMI ORTEGA]',
                'Responde 1 para ir directo al registro.'
            ]);
            return;
        }

        // Si no es una opción válida, pedir que reintente
        await flowDynamic('❌ Opción no válida. Responde 1, 2 o 3.');
        return fallBack();
    })



const flowOpcion1 = addKeyword([EVENTS.ACTION]).addAnswer(
    ['✅ ¡Excelente! Para iniciar tu registro como Personero de la Dra. Yesmi Katia Ortega Rojas y asegurar tu acreditación, por favor, haz clic en el siguiente enlace y completa el formulario:',
    '➡️ ENLACE DE INSCRIPCIÓN OFICIAL: [PEGAR AQUÍ EL ENLACE EXACTO A LA PÁGINA WEB DE LA DRA. YESMI ORTEGA]',
    'Una vez completado, nos comunicaremos contigo para las coordinaciones. ¡Gracias por defender la democracia!'],
    { capture: true },
    async (ctx, { flowDynamic, gotoFlow }) => {
        if (!['1', '0'].includes(ctx.body)) {
            await flowDynamic('❌ Respuesta no válida, selecciona una de las opciones.');
            return gotoFlow(flowOpcion1);
        }
        switch (ctx.body) {
            case '1':
                return gotoFlow(flowGracias);
            case '0':
                return gotoFlow(menuFlow);
        }
    }
);

// Flujo de agradecimiento para redirigir al usuario después de ciertas opciones
const flowGracias = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '🙏 ¡Gracias por tu interés en Ahora Nación - Base Callao!',
        '✨ Tu participación es fundamental para construir el cambio que el Callao necesita.',
        '🇵🇪 Juntos construimos un mejor futuro para nuestra región.'
    ]
).addAction(async (ctx, { endFlow }) => {
    return endFlow();
});

const flowOpcion2 = addKeyword([EVENTS.ACTION]).addAnswer(
    ['✅ ¡Excelente! Para iniciar tu registro como Personero de la Dra. Yesmi Katia Ortega Rojas y asegurar tu acreditación, por favor, haz clic en el siguiente enlace y completa el formulario:',
    '➡️ ENLACE DE INSCRIPCIÓN OFICIAL: [PEGAR AQUÍ EL ENLACE EXACTO A LA PÁGINA WEB DE LA DRA. YESMI ORTEGA]',
    'Una vez completado, nos comunicaremos contigo para las coordinaciones. ¡Gracias por defender la democracia!'],
    { capture: true },
    async (ctx, { flowDynamic, gotoFlow }) => {
        if (!['1', '0'].includes(ctx.body)) {
            await flowDynamic('❌ Respuesta no válida, selecciona una de las opciones.');
            return gotoFlow(flowOpcion1);
        }
        switch (ctx.body) {
            case '1':
                return gotoFlow(flowGracias);
            case '0':
                return gotoFlow(menuFlow);
        }
    }
);

// Flujo calendario (opcional) — mensaje informativo sobre fechas y volver al menú
const flowAfiliarse = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        'Afiliarte a Ahora Nación Callao es sumarte a un movimiento que promueve la participación ciudadana, la transparencia y el desarrollo del Callao. Juntos construiremos una región más justa, solidaria y con oportunidades para todos.',
        'Puedes ingresar a nuestro portal de afiliaciones para completar tu registro:',
    ]).addAnswer('➡️ ENLACE DE AFILIACIÓN OFICIAL: http://ahoranacioncallao.com/ahoranacion/participa.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias);
    });

const flowPersonero = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '⚖️ Ser personero es defender la democracia desde las urnas. Tu labor es fiscalizar la transparencia electoral durante toda la jornada: Instalación, Sufragio y Escrutinio.',
        'Como personero de Ahora Nación Callao, serás un guardián del voto ciudadano.',
        'Puedes ingresar a nuestro portal de personeros para completar tu registro:',
    ]).addAnswer('➡️ ENLACE DE PERSONERO OFICIAL: http://ahoranacioncallao.com/ahoranacion/participa.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias);
    });

const flowEstatuto = addKeyword([EVENTS.ACTION])
    .addAnswer([
        '📜 El Estatuto de Ahora Nación Callao establece los principios, deberes y derechos que guían nuestra acción política.',
        'Es la base que asegura una gestión democrática, participativa y comprometida con los valores de transparencia y justicia.',
        '',
        '📄 Te enviaremos el documento en un momento...'
    ])
    .addAction(async (ctx, { gotoFlow }) => {
        try {
            const pdfUrl = __dirname + '/pdf/ESTATUTO-AN.pdf';
            // Asegurar que el JID esté en el formato correcto
            let jid = ctx.from;
            if (!jid.includes('@')) {
                jid = jid + '@s.whatsapp.net';
            }
            
            await adapterProvider.vendor.sendMessage(jid, {
                document: { url: pdfUrl },
                fileName: 'Estatuto-Ahora-Nacion-Callao.pdf',
                mimetype: 'application/pdf',
            });
            
            console.log(`✅ PDF Estatuto enviado a ${jid}`);
        } catch (err) {
            console.error('❌ Error enviando PDF Estatuto:', err);
        }
        
        return gotoFlow(flowGracias);
    });

const flowIdeario = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '“El Ideario de Ahora Nación Callao se basa en la justicia social, la igualdad de oportunidades y el respeto por la dignidad humana.\nCreemos en un Callao con progreso, solidaridad y participación activa de sus ciudadanos.”:',
    ]).addAnswer('➡️ ENLACE DE IDEARIO OFICIAL: http://ahoranacioncallao.com/ahoranacion/ideario.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias);
    });

const flowOrganizacion = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '“Nuestra organización se estructura en comités distritales y vecinales, integrados por ciudadanos comprometidos con el cambio.\nTrabajamos unidos para fortalecer la participación y la representación de cada chalaco.”',
    ]).addAnswer('➡️ ENLACE DE ORGANIZACIÓN OFICIAL: http://ahoranacioncallao.com/ahoranacion/organizacion.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias);
    });

const flowLiderazgo = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '“Ahora Nación Callao impulsa un liderazgo ético, transparente y comprometido con el servicio a la comunidad. Formamos líderes que inspiran con su ejemplo y trabajan por el bienestar y desarrollo del Callao.”',
    ]).addAnswer('➡️ ENLACE DE LIDERAZGO OFICIAL: http://ahoranacioncallao.com/ahoranacion/participa.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias);
    });

const menuFlow = addKeyword([EVENTS.ACTION]).addAnswer(
    ['🇵🇪 ¡Gracias por tu compromiso con HORA NACION - BASE CALLAO!',
        'Necesitamos guardianes de la democracia en Lima y Callao.',
        '',
        'Elige la opción que mejor se adapte a tu interés (responde solo con el número):',
        '1️⃣ Afiliarse: "Únete a nuestra fuerza ciudadana, sé parte del cambio."',
        '2️⃣ Ser personero: "Defiende la democracia, participa como personero."',
        '3️⃣ Estatuto: "Reglamento que guía nuestra acción política y ética."',
        '4️⃣ Ideario: "Creemos en justicia, desarrollo y unión para el Callao."',
        '5️⃣ Organización: "Nos organizamos en bases vecinales y equipos distritales."',
        '6️⃣ Liderazgo: "Formamos líderes comprometidos con el progreso chalaco."',
        '',
        '¿Deseas volver al menú principal?',
        'Escribe *MENÚ* para ver nuevamente las opciones disponibles'],
    { capture: true },
    async (ctx, { flowDynamic, gotoFlow }) => {
        if (!['1', '2', '3', '4', '5', '6'].includes(ctx.body)) {
            await flowDynamic('❌ Respuesta no válida, selecciona una de las opciones.');
            return gotoFlow(menuFlow);
        }
        switch (ctx.body) {
            case '1':
                return gotoFlow(flowAfiliarse);
            case '2':
                return gotoFlow(flowPersonero);
            case '3':
                return gotoFlow(flowEstatuto);
            case '4':
                return gotoFlow(flowIdeario);
            case '5':
                return gotoFlow(flowOrganizacion);
            case '6':
                return gotoFlow(flowLiderazgo);
            case 'MENÚ':
                return gotoFlow(menuFlow);
        }
    }
);

const flowPrincipal = addKeyword(EVENTS.WELCOME)
    .addAnswer([
        '👋 Bienvenido(a) al bot de AHORA NACIÓN *BASE CALLAO*. Nuestro compromiso es contigo y con el futuro.',
        '¿Quieres conocer cómo sumarte a nuestro movimiento?'
    ]).addAnswer(' ', {
        media: __dirname + '/img/inicio.png'
    })
    .addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(menuFlow);
    });


let adapterProvider;

const main = async () => {
    const adapterDB = new MockAdapter()
    const adapterFlow = createFlow([flowPrincipal, menuFlow, flowPersoneros,  flowGracias, flowAfiliarse, flowPersonero, flowEstatuto, flowIdeario, flowOrganizacion, flowLiderazgo])
    adapterProvider = createProvider(BaileysProvider)

    createBot({
        flow: adapterFlow,
        provider: adapterProvider,
        database: adapterDB,
    })

    QRPortalWeb({ port: 3004 })
}

main()

// Endpoint para enviar mensajes por WhatsApp para Afiliados
app.post('/api/enviar-mensaje-afiliados', async (req, res) => {
    const { numero, nombre } = req.body || {};
    console.log('👉 Body recibido en /api/enviar-mensaje:', req.body);
    if (!numero || !nombre) {
        return res.status(400).json({ error: 'Faltan datos' });
    }

    const jid = numero.replace(/\D/g, '') + '@s.whatsapp.net';
    const hora = new Date().toLocaleTimeString();
    console.log('Hora:', hora);
    console.log('Body recibido:', req.body);

    try {
        // Enviar mensaje personalizado para Personeros
        const mensaje = `🙏 ¡Gracias ${nombre}! Tu registro como personero ha sido recibido con éxito.\n
        Un asesor se comunicará contigo pronto para completar las coordinaciones. Por favor, ten a mano tu DNI.\n`;
        await adapterProvider.sendText(jid, mensaje);
        console.log(`✅ Mensaje enviado a ${jid}`);
        return res.status(200).json({ status: 'Mensaje enviado' });
    } catch (err) {
        console.error('❌ Error enviando mensaje:', err);
        return res.status(500).json({ error: 'Error interno al enviar mensaje' });
    }
});

// Endpoint para enviar mensajes por WhatsApp
app.post('/api/enviar-mensaje-afiliados', async (req, res) => {
    const { numero, nombre } = req.body || {};
    console.log('👉 Body recibido en /api/enviar-mensaje:', req.body);
    if (!numero || !nombre) {
        return res.status(400).json({ error: 'Faltan datos' });
    }

    const jid = numero.replace(/\D/g, '') + '@s.whatsapp.net';
    const hora = new Date().toLocaleTimeString();
    console.log('Hora:', hora);
    console.log('Body recibido:', req.body);

    try {
        // Enviar mensaje personalizado
        const mensaje = `🙏 ¡Gracias ${nombre}! Tu registro como personero ha sido recibido con éxito.\n
        Un asesor se comunicará contigo pronto para completar las coordinaciones. Por favor, ten a mano tu DNI.\n`;
        await adapterProvider.sendText(jid, mensaje);
        console.log(`✅ Mensaje enviado a ${jid}`);
        return res.status(200).json({ status: 'Mensaje enviado' });
    } catch (err) {
        console.error('❌ Error enviando mensaje:', err);
        return res.status(500).json({ error: 'Error interno al enviar mensaje' });
    }
});

// Endpoint de prueba
app.post('/api/test', async (req, res) => {
    console.log('📥 Datos recibidos desde Google Apps Script:', req.body);
    res.status(200).json({
        success: true,
        received: req.body
    });
});

// Iniciar servidor Express en el puerto 3003
app.listen(3005, () => {
    console.log('Servidor para appscript escuchando en puerto 3005');
});
