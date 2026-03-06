"use client";

export function ConfirmForm({
  children,
  className,
  confirmMessage,
  formAction,
}: {
  children: React.ReactNode;
  className?: string;
  confirmMessage: string;
  formAction: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      {children}
    </form>
  );
}
