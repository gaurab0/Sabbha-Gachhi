import { useId, useState } from "react";

interface PasswordInputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder?: string;
  hint?: string;
  minLength?: number;
  invalid?: boolean;
  describedBy?: string;
}

/**
 * Password field shared by login and signup. The toggle is a real button with
 * aria-pressed, and the hint text is wired through aria-describedby so screen
 * readers announce the requirement together with the field.
 */
export function PasswordInput({
  label = "Password",
  value,
  onChange,
  autoComplete,
  placeholder,
  hint,
  minLength,
  invalid = false,
  describedBy,
}: PasswordInputProps) {
  const generatedId = useId();
  const inputId = `password-${generatedId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const described = [describedBy, hintId].filter(Boolean).join(" ") || undefined;
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className="label" htmlFor={inputId}>
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          className="input pr-16"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          aria-invalid={invalid || undefined}
          aria-describedby={described}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-2.5 my-auto h-11 rounded-[var(--radius-control)] px-2.5 font-sans text-[0.75rem] font-semibold text-text/72 transition-colors hover:text-primary"
          onClick={() => setVisible((current) => !current)}
          aria-pressed={visible}
          aria-label={visible ? "Hide password" : "Show password"}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
    </div>
  );
}
