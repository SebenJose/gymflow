// Marca de ordem de bytes: sem ela o Excel lê o CSV em UTF-8 como Latin-1 e quebra os acentos.
const UTF8_BOM = '﻿';

/** Baixa um texto gerado no navegador como arquivo, sem passar pela API. */
export function downloadTextFile(fileName: string, content: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([UTF8_BOM, content], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
