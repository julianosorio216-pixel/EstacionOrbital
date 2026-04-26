
export function buscarModulo(recursos, nombreModulo, tipoRecurso) {
  for (let i = 0; i < recursos.length; i++) {
    if (recursos[i].modulo === nombreModulo && recursos[i].tipo === tipoRecurso) {
      return i;
    }
  }
  return -1;
}


export function agregarElemento(arreglo, elemento) {
  arreglo[arreglo.length] = elemento;
  return arreglo.length;
}


export function estaBajoCritico(recurso) {
  return recurso.cantidad < recurso.umbralCritico;
}


export function formatearNumero(num) {
  return Math.round(num * 100) / 100;
}


export function imprimirSeparador(titulo) {
  console.log("=".repeat(60));
  if (titulo) {
    console.log("   " + titulo.toUpperCase());
    console.log("=".repeat(60));
  }
}

export function imprimirSubSeparador(titulo) {
  console.log("-".repeat(60));
  if (titulo) {
    console.log("  >> " + titulo);
    console.log("-".repeat(60));
  }
}