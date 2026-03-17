// src/lib/utils.ts

/**
 * Calcula la cantidad de días que faltan desde hoy hasta la fecha del parcial.
 * @param fechaParcial La fecha límite para rendir.
 * @returns El número de días disponibles para estudiar.
 */
export function calcularDiasRestantes(fechaParcial: Date): number {
  const hoy = new Date();
  
  // Reseteamos las horas a cero para que el cálculo sea exacto por días y no por horas
  hoy.setHours(0, 0, 0, 0);
  
  // Nos aseguramos de que la fecha de entrada sea un objeto Date válido
  const fechaObjetivo = new Date(fechaParcial);
  fechaObjetivo.setHours(0, 0, 0, 0);

  const diferenciaEnMilisegundos = fechaObjetivo.getTime() - hoy.getTime();
  const milisegundosPorDia = 1000 * 60 * 60 * 24;

  // Usamos Math.ceil para redondear siempre hacia arriba (si faltan 2.1 días, te da 3 días de estudio)
  const diasRestantes = Math.ceil(diferenciaEnMilisegundos / milisegundosPorDia);

  // Evitamos que devuelva números negativos si el usuario pone una fecha del pasado por error
  return diasRestantes > 0 ? diasRestantes : 0;
}