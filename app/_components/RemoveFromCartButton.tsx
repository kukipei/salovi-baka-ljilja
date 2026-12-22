"use client";

import { useOptimistic } from "react";
import { XMarkIcon } from "@heroicons/react/24/solid";

// The cart row fades as soon as this is clicked (it is styled with
// has-data-pending:), then disappears when the re-rendered page arrives.
export default function RemoveFromCartButton({
  removeAction,
}: {
  removeAction: () => Promise<void>;
}) {
  const [isPending, setIsPending] = useOptimistic(false);

  return (
    <form
      action={async () => {
        setIsPending(true);
        await removeAction();
      }}
      className="self-stretch flex"
    >
      <button
        type="submit"
        disabled={isPending}
        data-pending={isPending ? "" : undefined}
        aria-label="Ukloni iz korpe"
        className="px-4 sm:px-6 border-l border-primary-800 hover:bg-accent-600 hover:text-primary-900 transition-colors"
      >
        <XMarkIcon className="h-6 w-6" />
      </button>
    </form>
  );
}
