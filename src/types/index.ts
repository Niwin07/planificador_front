// src/types/index.ts

// Lo que el frontend le manda al backend
export interface MateriaInput {
  tituloMateria: string;
  contenidosSolicitados: string;
  fechaParcial: Date;
  archivoPDF?: File;
}

// Lo que el backend devuelve (alineado con el schema de Prisma)
export interface DiaCronograma {
  id: number;
  diaNumero: number;
  fechaAsignada: string;
  temasALeer: string;
  paginasAsignadas: string;
  horasEstimadas: number;
  planDeEstudioId: number;
}

export interface PlanDeEstudio {
  id: number;
  tituloMateria: string;
  contenidosSolicitados: string;
  fechaParcial: string;
  diasTotales: number;
  cronograma: DiaCronograma[];
  createdAt: string;
}