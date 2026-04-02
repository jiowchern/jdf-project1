import { getSession } from "@/lib/auth";

export default async function AdminDashboardPage() {
  const session = await getSession();

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <p className="text-gray-600">
        Welcome back, {session?.email}
      </p>
    </div>
  );
}
