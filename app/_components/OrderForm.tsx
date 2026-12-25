"use client";

import { useActionState } from "react";
import { checkout } from "@/app/_lib/actions";

const input =
  "w-full px-4 py-3 rounded-md border border-foreground bg-transparent";

const fields = [
  { name: "name", label: "Ime", type: "text", autoComplete: "given-name" },
  {
    name: "surname",
    label: "Prezime",
    type: "text",
    autoComplete: "family-name",
  },
  {
    name: "address",
    label: "Adresa",
    type: "text",
    autoComplete: "street-address",
  },
  { name: "city", label: "Grad", type: "text", autoComplete: "address-level2" },
  {
    name: "postalCode",
    label: "Poštanski broj",
    type: "text",
    autoComplete: "postal-code",
  },
  { name: "phone", label: "Broj telefona", type: "tel", autoComplete: "tel" },
] as const;

function OrderForm() {
  const [state, formAction, pending] = useActionState(checkout, undefined);

  return (
    <form
      action={formAction}
      className="bg-primary-900 py-8 px-12 text-lg flex gap-6 flex-col"
    >
      {fields.map(({ name, label, type, autoComplete }) => {
        const error = state?.errors[name];

        return (
          <div key={name} className="space-y-2">
            <label htmlFor={name}>{label}</label>
            <input
              id={name}
              name={name}
              type={type}
              autoComplete={autoComplete}
              defaultValue={state?.values[name]}
              aria-invalid={!!error}
              aria-describedby={error ? `${name}-error` : undefined}
              className={input}
              required
            />
            {error && (
              <p
                id={`${name}-error`}
                role="alert"
                className="text-red-600 text-sm"
              >
                {error}
              </p>
            )}
          </div>
        );
      })}

      {state?.message && (
        <p role="alert" className="text-red-600 text-sm">
          {state.message}
        </p>
      )}

      <div className="flex justify-end items-center gap-6">
        <button disabled={pending}>{pending ? "Slanje..." : "Poruči"}</button>
      </div>
    </form>
  );
}

export default OrderForm;
