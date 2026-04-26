
import {
  buscarModulo,
  agregarElemento,
  estaBajoCritico,
  formatearNumero,
  imprimirSeparador,
  imprimirSubSeparador,
} from "./utils.js";


const recursos = [
  { modulo: "Alpha",   tipo: "Oxigeno",  cantidad: 320,  umbralCritico: 200 },
  { modulo: "Alpha",   tipo: "Agua",     cantidad: 150,  umbralCritico: 100 },
  { modulo: "Alpha",   tipo: "Energia",  cantidad: 500,  umbralCritico: 300 },
  { modulo: "Beta",    tipo: "Oxigeno",  cantidad: 180,  umbralCritico: 200 },
  { modulo: "Beta",    tipo: "Biomasa",  cantidad: 90,   umbralCritico: 60  },
  { modulo: "Beta",    tipo: "Energia",  cantidad: 420,  umbralCritico: 300 },
  { modulo: "Gamma",   tipo: "Oxigeno",  cantidad: 500,  umbralCritico: 200 },
  { modulo: "Gamma",   tipo: "Agua",     cantidad: 310,  umbralCritico: 100 },
  { modulo: "Gamma",   tipo: "Biomasa",  cantidad: 45,   umbralCritico: 60  },
  { modulo: "Delta",   tipo: "Oxigeno",  cantidad: 250,  umbralCritico: 200 },
  { modulo: "Delta",   tipo: "Agua",     cantidad: 80,   umbralCritico: 100 },
  { modulo: "Delta",   tipo: "Energia",  cantidad: 290,  umbralCritico: 300 },
  { modulo: "Epsilon", tipo: "Oxigeno",  cantidad: 400,  umbralCritico: 200 },
  { modulo: "Epsilon", tipo: "Biomasa",  cantidad: 130,  umbralCritico: 60  },
  { modulo: "Epsilon", tipo: "Energia",  cantidad: 350,  umbralCritico: 300 },
];


const eventos = [
  { modulo: "Alpha",   tipo: "Oxigeno",  consumo: 140 },  // quedará en 180 → bajo umbral
  { modulo: "Alpha",   tipo: "Agua",     consumo: 70  },  // quedará en 80 → bajo umbral
  { modulo: "Beta",    tipo: "Oxigeno",  consumo: 50  },  // ya estaba bajo; peor aún
  { modulo: "Beta",    tipo: "Biomasa",  consumo: 110 },  // déficit: solo tiene 90
  { modulo: "Gamma",   tipo: "Biomasa",  consumo: 80  },  // déficit: solo tiene 45
  { modulo: "Gamma",   tipo: "Agua",     consumo: 90  },  // quedará en 220 → OK
  { modulo: "Delta",   tipo: "Agua",     consumo: 60  },  // déficit: solo tiene 80, necesita 60 pero quedará en 20 → bajo umbral
  { modulo: "Delta",   tipo: "Energia",  consumo: 50  },  // quedará en 240 → bajo umbral (ya estaba)
  { modulo: "Epsilon", tipo: "Oxigeno",  consumo: 180 },  // quedará en 220 → OK
  { modulo: "Epsilon", tipo: "Energia",  consumo: 200 },  // quedará en 150 → bajo umbral
];


let alertasTransferencia = [];
let modulosBajoCritico   = [];


imprimirSeparador("ESTACIÓN NEXUS — MOTOR DE SOPORTE VITAL");
console.log("  Iniciando procesamiento de eventos de consumo...\n");

for (let i = 0; i < eventos.length; i++) {
  const evento = eventos[i];
  const idx    = buscarModulo(recursos, evento.modulo, evento.tipo);

  console.log(
    `[Evento ${i + 1}] Módulo "${evento.modulo}" | Recurso: ${evento.tipo} | Consumo requerido: ${evento.consumo}`
  );

  if (idx === -1) {
    console.warn(
      `  ⚠ ADVERTENCIA: No se encontró el recurso "${evento.tipo}" en módulo "${evento.modulo}".`
    );
    console.log("");
    continue;
  }

  const recurso    = recursos[idx];
  const disponible = recurso.cantidad;

  if (disponible >= evento.consumo) {
    
    recursos[idx].cantidad = formatearNumero(disponible - evento.consumo);
    console.log(
      `  ✔ Consumo cubierto. Antes: ${disponible} → Después: ${recursos[idx].cantidad}`
    );
  } else {
    
    const deficit = formatearNumero(evento.consumo - disponible);
    recursos[idx].cantidad = 0; // Se consume todo lo disponible

    const alerta = {
      modulo:     evento.modulo,
      tipo:       evento.tipo,
      solicitado: evento.consumo,
      disponible: disponible,
      deficit:    deficit,
    };
    agregarElemento(alertasTransferencia, alerta);

    console.warn(
      `  ✘ DÉFICIT DETECTADO. Disponible: ${disponible} | Solicitado: ${evento.consumo} | Déficit: ${deficit}`
    );
    console.warn(
      `  → Alerta de Transferencia Requerida registrada para "${evento.modulo}" (${evento.tipo}).`
    );
  }

  console.log("");
}


for (let i = 0; i < recursos.length; i++) {
  if (estaBajoCritico(recursos[i])) {
    agregarElemento(modulosBajoCritico, {
      modulo:        recursos[i].modulo,
      tipo:          recursos[i].tipo,
      cantidad:      recursos[i].cantidad,
      umbralCritico: recursos[i].umbralCritico,
      diferencia:    formatearNumero(recursos[i].umbralCritico - recursos[i].cantidad),
    });
  }
}


imprimirSeparador("REPORTE GENERAL DE DIAGNÓSTICO");


imprimirSubSeparador("1. Estado Final de Recursos");
console.table(recursos);


imprimirSubSeparador("2. Módulos en Peligro (bajo umbral crítico)");

if (modulosBajoCritico.length === 0) {
  console.log("  ✔ Todos los módulos operan dentro de parámetros seguros.");
} else {
  console.log(`  ⚠ Se detectaron ${modulosBajoCritico.length} recurso(s) en estado crítico:\n`);
  for (let i = 0; i < modulosBajoCritico.length; i++) {
    const m = modulosBajoCritico[i];
    console.warn(
      `  [CRÍTICO] ${m.modulo} | ${m.tipo} → Actual: ${m.cantidad} | Umbral: ${m.umbralCritico} | Déficit vs umbral: ${m.diferencia}`
    );
  }
}

console.log("");


imprimirSubSeparador("3. Alertas de Transferencia Requerida");

if (alertasTransferencia.length === 0) {
  console.log("  ✔ No se registraron alertas de transferencia.");
} else {
  console.log(
    `  🚨 Se registraron ${alertasTransferencia.length} alerta(s) de transferencia no cubierta(s):\n`
  );
  for (let i = 0; i < alertasTransferencia.length; i++) {
    const a = alertasTransferencia[i];
    console.error(
      `  [ALERTA ${i + 1}] Módulo: "${a.modulo}" | Recurso: ${a.tipo}` +
      ` | Solicitado: ${a.solicitado} | Disponible: ${a.disponible} | Déficit: ${a.deficit}`
    );
  }
}

console.log("");
imprimirSeparador("FIN DEL DIAGNÓSTICO — ESTACIÓN NEXUS");