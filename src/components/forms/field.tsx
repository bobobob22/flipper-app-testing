import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FieldProps {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string | number;
  min?: string;
  step?: string;
  required?: boolean;
}

/**
 * Pole formularza: Label + Input w jednym komponencie.
 * `required` domyślnie true gdy label kończy się na *.
 */
export function Field({
  label,
  name,
  type = "text",
  placeholder,
  defaultValue,
  min,
  step,
  required,
}: FieldProps) {
  const isRequired = required ?? label.endsWith("*");
  const displayLabel = label.endsWith("*") ? label : label;

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name}>{displayLabel}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        defaultValue={defaultValue}
        required={isRequired}
        min={min}
        step={step}
      />
    </div>
  );
}
