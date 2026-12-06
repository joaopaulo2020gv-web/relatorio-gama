/**
 * Formata com segurança uma string de data (ex: YYYY-MM-DD) para o padrão pt-BR (DD/MM/YYYY)
 * sem sofrer desvios causados por fuso horário (timezone shifts).
 */
export const formatDateSafe = (dateStr) => {
  if (!dateStr) return '';
  
  // Caso venha um formato de data com 'T' (ex: ISO timestamp)
  const cleanDateStr = dateStr.split('T')[0];
  const parts = cleanDateStr.split('-');
  
  // Se for o formato padrão YYYY-MM-DD, formata de forma síncrona/direta
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  
  // Se for formato DD/MM/YYYY ou similar, retorna ele mesmo
  if (dateStr.includes('/')) {
    return dateStr;
  }
  
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  // Corrige o offset de fuso horário local para evitar desvios de data
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() + userTimezoneOffset);
  return localDate.toLocaleDateString('pt-BR');
};

/**
 * Obtém o ano de forma segura a partir de uma data string.
 */
export const getYearSafe = (dateStr) => {
  if (!dateStr) return new Date().getFullYear();
  
  const cleanDateStr = dateStr.split('T')[0];
  const parts = cleanDateStr.split('-');
  
  if (parts.length === 3 && parts[0].length === 4) {
    return parseInt(parts[0], 10);
  }
  
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return new Date().getFullYear();
  
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() + userTimezoneOffset);
  return localDate.getFullYear();
};
