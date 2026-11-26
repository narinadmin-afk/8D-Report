import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

interface FieldShellProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function FieldShell({
  label,
  htmlFor,
  hint,
  required,
  children,
  className,
}: FieldShellProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label-base">
        {label}
        {required ? <span className="ml-1 text-rose-500">*</span> : null}
      </label>
      {children}
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  containerClassName?: string;
  required?: boolean;
}

export function TextField({
  label,
  hint,
  containerClassName,
  required,
  id,
  className,
  ...props
}: TextFieldProps) {
  const inputId = id ?? props.name ?? `field-${label.replace(/\s+/g, "-")}`;
  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      required={required}
      className={containerClassName}
    >
      <input id={inputId} className={`input-base ${className ?? ""}`} {...props} />
    </FieldShell>
  );
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  containerClassName?: string;
  required?: boolean;
}

export function TextAreaField({
  label,
  hint,
  containerClassName,
  required,
  id,
  className,
  rows = 3,
  ...props
}: TextAreaFieldProps) {
  const inputId = id ?? props.name ?? `field-${label.replace(/\s+/g, "-")}`;
  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      required={required}
      className={containerClassName}
    >
      <textarea
        id={inputId}
        rows={rows}
        className={`input-base resize-y leading-relaxed ${className ?? ""}`}
        {...props}
      />
    </FieldShell>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  containerClassName?: string;
  required?: boolean;
  options: { value: string; label: string }[];
}

export function SelectField({
  label,
  hint,
  containerClassName,
  required,
  options,
  id,
  className,
  ...props
}: SelectFieldProps) {
  const inputId = id ?? props.name ?? `field-${label.replace(/\s+/g, "-")}`;
  return (
    <FieldShell
      label={label}
      htmlFor={inputId}
      hint={hint}
      required={required}
      className={containerClassName}
    >
      <select id={inputId} className={`input-base pr-8 ${className ?? ""}`} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
