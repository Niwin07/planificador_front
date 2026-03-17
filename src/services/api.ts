// src/services/api.ts
import { MateriaInput, PlanDeEstudio } from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function generarPlanEstudio(datos: MateriaInput): Promise<PlanDeEstudio> {
  const formData = new FormData();

  formData.append('tituloMateria', datos.tituloMateria);
  formData.append('contenidosSolicitados', datos.contenidosSolicitados);
  // El back espera un string de fecha, mandamos YYYY-MM-DD
  formData.append('fechaParcial', datos.fechaParcial.toISOString().split('T')[0]);

  if (datos.archivoPDF) {
    formData.append('archivoPDF', datos.archivoPDF);
  }

  const respuesta = await fetch(`${API_URL}/api/generar-plan`, {
    method: 'POST',
    body: formData,
    // NO pongas Content-Type acá — fetch lo setea solo con el boundary correcto
  });

  const data = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(data.error || 'Error al comunicarse con el servidor.');
  }

  return data;
}