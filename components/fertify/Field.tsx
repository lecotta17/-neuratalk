"use client";

type Props = {
  label: string;
  name?: string;
  type?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => void;
  as?: "input" | "textarea" | "select";
  options?: { value: string; label: string }[];
  className?: string;
};

export default function Field({
  label,
  name,
  type = "text",
  value,
  defaultValue,
  placeholder,
  required,
  onChange,
  as = "input",
  options,
  className = "",
}: Props) {
  const base =
    "w-full rounded-xl border border-card-border bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-ink/40";

  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="label-caps">{label}</span>
      {as === "textarea" ? (
        <textarea
          name={name}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          onChange={onChange}
          rows={3}
          className={base}
        />
      ) : as === "select" ? (
        <select
          name={name}
          value={value}
          defaultValue={defaultValue}
          required={required}
          onChange={onChange}
          className={base}
        >
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          type={type}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          onChange={onChange}
          className={base}
        />
      )}
    </label>
  );
}
