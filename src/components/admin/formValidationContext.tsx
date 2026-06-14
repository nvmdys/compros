/** Context validasi form — field bisa didaftarkan, lalu divalidasi sekaligus. */

import { createContext, useContext } from 'react';

type FormValidationContextType = {
  registerField: (name: string, value: unknown, required?: boolean) => void;
  validate: () => string | null;
};

export const FormValidationContext = createContext<FormValidationContextType | null>(null);

export const useFormValidation = () => {
  const ctx = useContext(FormValidationContext);
  if (!ctx) throw new Error('FormValidationContext tidak ditemukan');
  return ctx;
};