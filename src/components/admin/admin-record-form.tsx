'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import {
  saveRecord,
  type AdminActionResult,
} from '@/app/mon-espace/(dashboard)/actions';
import {
  contentMutationSchema,
  type ContentMutationInput,
  type ContentTable,
} from '@/app/mon-espace/(dashboard)/schemas';
import type { AdminField } from './field-types';

type FormValue = string | number | boolean | null | string[];

const resourceMimeTypes = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'image/jpeg',
  'image/png',
  'image/webp',
];

type AdminRecordFormProps = {
  table: ContentTable;
  recordId?: string;
  record?: object | null;
  fields: AdminField[];
  onCancel: () => void;
  onSaved: (message: string) => void;
};

function getDefaultValue(record: object | null | undefined, field: AdminField) {
  const raw: unknown = record
    ? Object.getOwnPropertyDescriptor(record, field.name)?.value
    : undefined;

  if (field.kind === 'checkbox') {
    return typeof raw === 'boolean'
      ? raw
      : typeof field.defaultValue === 'boolean'
        ? field.defaultValue
        : false;
  }
  if (field.kind === 'lines') {
    return Array.isArray(raw) && raw.every((item) => typeof item === 'string')
      ? raw.join('\n')
      : typeof raw === 'string'
        ? raw
        : '';
  }
  if (raw === null || raw === undefined) {
    if (field.kind === 'number' && field.optional) return null;
    return (
      field.defaultValue ??
      (field.kind === 'select' ? field.options?.[0]?.value : undefined) ??
      ''
    );
  }
  if (
    typeof raw === 'string' ||
    typeof raw === 'number' ||
    typeof raw === 'boolean'
  ) {
    return raw;
  }
  return '';
}

function hasExpectedSignature(type: string, bytes: Uint8Array) {
  if (
    type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    type ===
      'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
    type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ) {
    return bytes[0] === 0x50 && bytes[1] === 0x4b;
  }
  if (type === 'text/plain') return true;
  if (type === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (type === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (type === 'image/webp') {
    return (
      String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
      String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
    );
  }
  return (
    type === 'application/pdf' &&
    String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-'
  );
}

export function AdminRecordForm({
  table,
  recordId,
  record,
  fields,
  onCancel,
  onSaved,
}: AdminRecordFormProps) {
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const formValues: ContentMutationInput['values'] = {};
  fields.forEach((field) => {
    formValues[field.name] = getDefaultValue(record, field);
  });
  const defaultValues: ContentMutationInput = { table, values: formValues };
  const {
    clearErrors,
    formState: { errors, isSubmitting },
    getFieldState,
    getValues,
    handleSubmit,
    register,
    setError,
    setValue,
    watch,
  } = useForm<ContentMutationInput>({
    resolver: zodResolver(contentMutationSchema),
    defaultValues,
  });
  const resourceType = watch('values.type');
  const formValuesNow = watch('values');

  useEffect(() => {
    if (table !== 'ressources') return;
    if (resourceType === 'lien') {
      setValue('values.fichier_path', '');
    } else if (resourceType === 'fichier') {
      setValue('values.url', '');
    }
  }, [resourceType, setValue, table]);

  const submit = handleSubmit(async (values) => {
    clearErrors('root');
    let result: AdminActionResult;
    try {
      result = await saveRecord(values, recordId);
    } catch (error) {
      console.error(
        'Admin record save action failed.',
        error instanceof Error ? error.name : typeof error,
      );
      setError('root', {
        message: 'Enregistrement impossible. Vérifiez la connexion puis réessayez.',
      });
      return;
    }

    if (result.success) {
      onSaved(result.message);
    } else {
      setError('root', { message: result.message });
    }
  });

  async function uploadFile(field: AdminField, file: File | undefined) {
    if (!field.uploadKind || !file) return;

    const allowedTypes =
      field.uploadKind === 'image'
        ? ['image/jpeg', 'image/png', 'image/webp']
        : field.uploadKind === 'attestation'
          ? ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
          : field.uploadKind === 'resource'
            ? resourceMimeTypes
          : ['application/pdf'];
    const maxSize =
      field.uploadKind === 'image'
        ? 512000
        : field.uploadKind === 'resource'
          ? 20 * 1024 * 1024
          : 5242880;
    if (!allowedTypes.includes(file.type) || file.size === 0 || file.size > maxSize) {
      setUploadError(
        field.uploadKind === 'image'
          ? 'Choisissez une image JPG, PNG ou WebP de 500 Ko maximum.'
          : field.uploadKind === 'attestation'
            ? 'Choisissez un PDF, JPG, PNG ou WebP de 5 Mo maximum.'
            : field.uploadKind === 'resource'
              ? 'Choisissez un fichier autorisé de 20 Mo maximum.'
              : 'Choisissez un document PDF de 5 Mo maximum.',
      );
      return;
    }

    setUploadingField(field.name);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const signature = new Uint8Array(
        await file.slice(0, 12).arrayBuffer(),
      );
      if (!hasExpectedSignature(file.type, signature)) {
        setUploadError('Le contenu du fichier ne correspond pas à son format.');
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) {
        setUploadError('Votre session a expiré. Reconnectez-vous puis réessayez.');
        return;
      }

      const bucket =
        field.uploadKind === 'image'
          ? 'images'
          : field.uploadKind === 'attestation'
            ? 'attestations'
            : field.uploadKind === 'resource'
              ? 'ressources'
            : 'documents';
      const extensionByType: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'application/pdf': 'pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
          'docx',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation':
          'pptx',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
          'xlsx',
        'text/plain': 'txt',
      };
      const path = `${user.id}/${crypto.randomUUID()}.${extensionByType[file.type]}`;
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, file, { contentType: file.type, upsert: false });

      if (uploadError) {
        setUploadError('Le fichier n’a pas pu être envoyé. Vérifiez vos droits puis réessayez.');
        return;
      }

      const current = getValues('values')[field.name];
      let nextValue: FormValue;
      if (
        field.uploadKind === 'attestation' ||
        field.uploadKind === 'resource'
      ) {
        nextValue = path;
      } else {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        nextValue =
          field.kind === 'lines'
            ? [typeof current === 'string' ? current.trim() : '', data.publicUrl]
                .filter(Boolean)
                .join('\n')
            : data.publicUrl;
      }
      setValue('values', {
        ...getValues('values'),
        [field.name]: nextValue,
      });
      setUploadSuccess(`${field.label} : fichier envoyé.`);
    } catch {
      setUploadError('Le fichier n’a pas pu être envoyé. Réessayez.');
    } finally {
      setUploadingField(null);
    }
  }

  async function openPrivateFile(
    path: string,
    bucket: 'attestations' | 'ressources',
  ) {
    const openedWindow = window.open('about:blank', '_blank');
    if (!openedWindow) {
      setUploadError('Autorisez les fenêtres contextuelles pour ouvrir le fichier.');
      return;
    }
    openedWindow.opener = null;
    setUploadError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, 60);
      if (error || !data?.signedUrl) {
        openedWindow.close();
        setUploadError('Le fichier n’a pas pu être ouvert. Vérifiez vos droits puis réessayez.');
        return;
      }
      openedWindow.location.href = data.signedUrl;
    } catch (error) {
      openedWindow.close();
      console.error(
        'Private file preview failed.',
        error instanceof Error ? error.name : typeof error,
      );
      setUploadError('Le fichier n’a pas pu être ouvert. Réessayez.');
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit} noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => {
          if (
            table === 'ressources' &&
            ((field.name === 'url' && resourceType !== 'lien') ||
              (field.name === 'fichier_path' && resourceType !== 'fichier'))
          ) {
            return null;
          }
          const fieldPath = `values.${field.name}` as `values.${string}`;
          const fieldValue = formValuesNow[field.name];
          const error = getFieldState(fieldPath).error;
          const sharedProps = {
            id: field.name,
            maxLength: field.maxLength,
            'aria-invalid': Boolean(error),
            'aria-describedby': error ? `${field.name}-error` : undefined,
          };

          return (
            <div
              key={field.name}
              className={
                field.kind === 'textarea' || field.kind === 'lines'
                  ? 'space-y-2 sm:col-span-2'
                  : 'space-y-2'
              }
            >
              {field.kind === 'checkbox' ? (
                <div className="flex items-center gap-3 rounded-xl border border-edge p-3">
                  <input
                    id={field.name}
                    type="checkbox"
                    className="h-4 w-4 rounded border-input accent-ember-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    {...register(fieldPath)}
                  />
                  <Label htmlFor={field.name}>{field.label}</Label>
                </div>
              ) : (
                <>
                  <Label htmlFor={field.name}>
                    {field.label}
                    {field.required && (
                      <span className="text-muted-foreground"> (obligatoire)</span>
                    )}
                  </Label>
                  {field.kind === 'textarea' || field.kind === 'lines' ? (
                    <Textarea
                      {...sharedProps}
                      rows={field.kind === 'lines' ? 4 : 5}
                      placeholder={
                        field.kind === 'lines'
                          ? 'Une valeur par ligne'
                          : undefined
                      }
                      {...register(fieldPath)}
                    />
                  ) : field.kind === 'select' ? (
                    <select
                      {...sharedProps}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      {...register(fieldPath)}
                    >
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      {...sharedProps}
                      type={field.kind}
                      readOnly={field.readOnly}
                      min={field.kind === 'number' ? field.min : undefined}
                      max={field.kind === 'number' ? field.max : undefined}
                      step={field.kind === 'number' ? 1 : undefined}
                      {...register(
                        fieldPath,
                        field.kind === 'number'
                          ? {
                              setValueAs: (value: string) =>
                                value === '' ? null : Number(value),
                            }
                          : undefined,
                      )}
                    />
                  )}
                  {field.uploadKind && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">
                        {field.uploadKind === 'image'
                          ? 'JPG, PNG ou WebP · 500 Ko maximum'
                          : field.uploadKind === 'attestation'
                            ? 'PDF, JPG, PNG ou WebP · 5 Mo maximum'
                            : field.uploadKind === 'resource'
                              ? 'PDF, Word, PowerPoint, Excel, texte, JPG, PNG ou WebP · 20 Mo maximum'
                              : 'PDF · 5 Mo maximum'}
                      </p>
                      <Input
                        type="file"
                        accept={
                          field.uploadKind === 'image'
                            ? 'image/jpeg,image/png,image/webp'
                            : field.uploadKind === 'attestation'
                              ? 'application/pdf,image/jpeg,image/png,image/webp'
                              : field.uploadKind === 'resource'
                                ? resourceMimeTypes.join(',')
                                : 'application/pdf'
                        }
                        aria-label={`Importer : ${field.label}`}
                        disabled={uploadingField === field.name}
                        onChange={(event) =>
                          uploadFile(field, event.currentTarget.files?.[0])
                        }
                      />
                      {(field.uploadKind === 'attestation' ||
                        field.uploadKind === 'resource') &&
                        typeof fieldValue === 'string' &&
                        fieldValue && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              openPrivateFile(
                                fieldValue,
                                field.uploadKind === 'resource'
                                  ? 'ressources'
                                  : 'attestations',
                              )
                            }
                          >
                            {field.uploadKind === 'resource'
                              ? 'Ouvrir'
                              : 'Voir l’attestation'}
                          </Button>
                        )}
                      {uploadingField === field.name && (
                        <p className="text-sm text-muted-foreground" role="status">
                          Envoi en cours…
                        </p>
                      )}
                    </div>
                  )}
                  {error?.message && (
                    <p
                      id={`${field.name}-error`}
                      className="text-sm text-destructive"
                      role="alert"
                    >
                      {error.message}
                    </p>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {uploadError && (
        <p className="text-sm text-destructive" role="alert">
          {uploadError}
        </p>
      )}
      {uploadSuccess && (
        <p className="text-sm text-foreground" role="status">
          {uploadSuccess}
        </p>
      )}
      {errors.root?.message && (
        <p className="text-sm text-destructive" role="alert">
          {errors.root.message}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3 border-t border-edge pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" disabled={isSubmitting || uploadingField !== null}>
          {isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </div>
    </form>
  );
}
