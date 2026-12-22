import { logout } from "./login/actions";

export default function Home() {
  return (
    <main className="p-6">
      <form action={logout}>
        <button type="submit" className="rounded border px-3 py-1">Keluar</button>
      </form>
    </main>
  );
}