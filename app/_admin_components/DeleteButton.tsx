"use client";

import { ReactNode, useActionState } from "react";
import { deleteScarf, ScarfFormState } from "@/app/_lib/actions";

function DeleteButton({
  id,
  name,
  children,
}: {
  id: number;
  name: string;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(handleDelete, undefined);

  async function handleDelete(
    _prev: ScarfFormState,
    formData: FormData,
  ): Promise<ScarfFormState> {
    if (!confirm(`Obrisati šal ${name}? Ovo ne može da se poništi.`)) {
      return _prev;
    }
    return deleteScarf(formData);
  }
  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <button
        disabled={pending}
        className="block text-center sm:border-l border-primary-800 py-3 sm:py-4 px-6 hover:bg-accent-600 hover:text-primary-900 transition-colors"
      >
        {pending ? "Brisanje..." : children}
      </button>
      {state?.message && (
        <p role="alert" className="text-red-600 text-sm">
          {state.message}
        </p>
      )}
    </form>
  );
}

export default DeleteButton;
