import { Suspense } from "react";
import { headers } from "next/headers";
import { auth } from "@/app/_lib/auth";
import { setUserRole } from "@/app/_lib/actions";
import { requireAdmin } from "@/app/_lib/session";

async function UserList() {
  const session = await requireAdmin();
  const { users } = await auth.api.listUsers({
    query: { sortBy: "createdAt", sortDirection: "asc", limit: 100 },
    headers: await headers(),
  });

  return (
    <table className="w-full max-w-3xl text-left">
      <thead>
        <tr className="border-b border-primary-900">
          <th className="py-2">Ime</th>
          <th className="py-2">Email</th>
          <th className="py-2">Uloga</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id} className="border-b border-primary-900">
            <td className="py-2">{user.name}</td>
            <td className="py-2">{user.email}</td>
            <td className="py-2">
              {user.id === session.user.id ? (
                <span>{user.role} (vi)</span>
              ) : (
                <form action={setUserRole} className="flex gap-2">
                  <input type="hidden" name="userId" value={user.id} />
                  <select
                    name="role"
                    defaultValue={user.role ?? "user"}
                    className="bg-background border border-primary-900 px-2 py-1"
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                  <button
                    type="submit"
                    className="px-3 py-1 border border-primary-900 hover:text-accent-400 transition-colors"
                  >
                    Sačuvaj
                  </button>
                </form>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Page() {
  return (
    // safe: a table wider than the screen starts at the left edge and scrolls,
    // instead of being cut off on both sides
    <div className="flex flex-col items-center-safe gap-8">
      <h1>Admin</h1>
      <Suspense fallback={<p>Učitavanje...</p>}>
        <UserList />
      </Suspense>
    </div>
  );
}
