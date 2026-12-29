"use client";

import { useActionState } from "react";
import {
  createScarf,
  updateScarf,
  type ScarfFormState,
} from "@/app/_lib/actions";
import { shrinkImage } from "@/app/_lib/shrink-image";
import type { ScarfType } from "@/app/_types/scarf";

const input =
  "w-full px-4 py-3 rounded-md border border-foreground bg-transparent";

// With a scarf the form edits it, without one it adds a new scarf.
function ScarfForm({ scarf }: { scarf?: ScarfType }) {
  const [state, formAction, pending] = useActionState(save, undefined);
  const errors = state?.errors;

  async function save(
    _prev: ScarfFormState,
    formData: FormData,
  ): Promise<ScarfFormState> {
    const image = formData.get("image");

    // When no photo is chosen, the browser sends an empty file
    if (image instanceof File && image.size > 0) {
      try {
        formData.set("image", await shrinkImage(image));
      } catch {
        return {
          errors: {
            image:
              "Slika ne može da se otvori. Izaberite JPG, PNG ili WebP sliku.",
          },
        };
      }
    }

    return scarf ? updateScarf(formData) : createScarf(formData);
  }

  return (
    <form
      action={formAction}
      // React clears the form after every save. After an error everything has
      // to stay, and a chosen photo can't be put back by code.
      onReset={(event) => event.preventDefault()}
      className="flex flex-col gap-4 w-full max-w-lg"
    >
      {scarf && <input type="hidden" name="id" value={scarf.id} />}

      <div className="space-y-2">
        <label htmlFor="name">Ime</label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={scarf?.name ?? ""}
          aria-invalid={!!errors?.name}
          aria-describedby={errors?.name ? "name-error" : undefined}
          className={input}
          required
        />
        {errors?.name && (
          <p id="name-error" role="alert" className="text-red-600 text-sm">
            {errors.name}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="price">Cena</label>
        <input
          id="price"
          name="price"
          type="text"
          inputMode="numeric"
          defaultValue={scarf?.price ?? ""}
          aria-invalid={!!errors?.price}
          aria-describedby={errors?.price ? "price-error" : undefined}
          className={input}
          required
        />
        {errors?.price && (
          <p id="price-error" role="alert" className="text-red-600 text-sm">
            {errors.price}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="description">Opis</label>
        <textarea
          id="description"
          name="description"
          defaultValue={scarf?.description ?? ""}
          aria-invalid={!!errors?.description}
          aria-describedby={
            errors?.description ? "description-error" : undefined
          }
          className={input}
          required
        />
        {errors?.description && (
          <p
            id="description-error"
            role="alert"
            className="text-red-600 text-sm"
          >
            {errors.description}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="is_sold" className="block">
          Prodato
        </label>
        <input
          id="is_sold"
          name="is_sold"
          type="checkbox"
          className="block size-5"
          defaultChecked={scarf?.is_sold ?? false}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="image">Upload slike</label>
        <input
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-invalid={!!errors?.image}
          aria-describedby={errors?.image ? "image-error" : undefined}
          className={`${input} file:mr-4 file:border file:px-3 file:py-1`}
          required={!scarf}
        />
        {scarf?.image && (
          <p className="text-sm">
            Ako ne izaberete novu sliku, ostaje postojeća.
          </p>
        )}
        {errors?.image && (
          <p id="image-error" role="alert" className="text-red-600 text-sm">
            {errors.image}
          </p>
        )}
      </div>

      {state?.message && (
        <p role="alert" className="text-red-600 text-sm">
          {state.message}
        </p>
      )}

      <button
        disabled={pending}
        className="px-3 py-1 border border-primary-900 hover:text-accent-400 transition-colors"
      >
        {pending ? "Čuvanje..." : scarf ? "Promeni" : "Dodaj"}
      </button>
    </form>
  );
}

export default ScarfForm;
