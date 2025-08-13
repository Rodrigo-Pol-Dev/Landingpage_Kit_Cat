export const maskCEP = (value: string): string => {
  return value
    .replace(/\D/g, '') // Remove tudo que não é dígito
    .slice(0, 8) // Máximo 8 dígitos
    .replace(/(\d{5})(\d{1,3})/, '$1-$2'); // Aplica máscara 00000-000
};

export const maskPhoneBR = (value: string): string => {
  const numbers = value.replace(/\D/g, '').slice(0, 11); // Remove não dígitos e limita a 11
  
  if (numbers.length <= 10) {
    // Telefone fixo: (XX) XXXX-XXXX
    return numbers.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  } else {
    // Celular: (XX) XXXXX-XXXX
    return numbers.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
  }
};

export const unmaskValue = (value: string): string => {
  return value.replace(/\D/g, '');
};

export const isValidCEP = (cep: string): boolean => {
  const cleanCep = unmaskValue(cep);
  return cleanCep.length === 8;
};

export const isValidPhone = (phone: string): boolean => {
  const cleanPhone = unmaskValue(phone);
  return cleanPhone.length >= 10 && cleanPhone.length <= 11;
};