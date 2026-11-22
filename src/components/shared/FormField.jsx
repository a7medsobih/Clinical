// A form field: the label above, the input (children) and the error under it.
// Example:
//   <FormField label="E-mail" id="email" error={errors.email}>
//     <Input id="email" ... />
//   </FormField>
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

export default function FormField({ label, id, error, hint, required, children, className }) {
  return (
    <Field data-invalid={Boolean(error)} className={className}>
      <FieldLabel htmlFor={id} className="text-slate-700">
        {label}
        {required && <span className="text-red-600">*</span>}
      </FieldLabel>
      {children}
      {hint && !error && <FieldDescription>{hint}</FieldDescription>}
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}
