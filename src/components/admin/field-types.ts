export type AdminFieldKind =
  | 'text'
  | 'email'
  | 'tel'
  | 'url'
  | 'date'
  | 'textarea'
  | 'lines'
  | 'number'
  | 'checkbox'
  | 'select';

export type AdminField = {
  name: string;
  label: string;
  kind: AdminFieldKind;
  required?: boolean;
  maxLength?: number;
  optional?: boolean;
  min?: number;
  max?: number;
  defaultValue?: string | number | boolean | null;
  uploadKind?: 'image' | 'document' | 'attestation' | 'resource';
  readOnly?: boolean;
  options?: { value: string; label: string }[];
};
