import { z } from 'zod';

// Id vindo da URL: fora do formato a API responderia 400, então a tela trata antes de consultar.
export const idSchema = z.guid();
