export function Field({
  label,
  name,
  required,
  placeholder,
  type = 'text',
  full,
  pattern,
}: {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
  type?: string;
  full?: boolean;
  pattern?: string;
}) {
  return (
    <div className={`field ${full ? 'full' : ''}`}>
      <label htmlFor={name}>
        {label}
        {required ? ' *' : ''}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        pattern={pattern}
        placeholder={placeholder}
        data-testid={`input-${name}`}
      />
    </div>
  );
}
