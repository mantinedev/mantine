import { use } from 'react';
import { InputWrapperContext } from '../../components/Input';

interface InputsGroupFieldsetProps {
  children: React.ReactNode;
  role: 'radiogroup' | 'group';
  invalid?: boolean;
  required?: boolean;
  readOnly?: boolean;
}

export function InputsGroupFieldset({
  children,
  role,
  invalid,
  required,
  readOnly,
}: InputsGroupFieldsetProps) {
  const ctx = use(InputWrapperContext);

  if (!ctx) {
    return <>{children}</>;
  }

  return (
    <div
      role={role}
      aria-labelledby={ctx.labelId}
      aria-describedby={ctx.describedBy}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      aria-readonly={role === 'radiogroup' && readOnly ? true : undefined}
    >
      {children}
    </div>
  );
}
