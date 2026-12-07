import { useAuth } from "../features/auth/context/AuthContext";

export default function ProfilePage() {
  const { currentUser } = useAuth();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900">My profile</h1>
      <div className="mt-6 rounded-2xl bg-white p-6 shadow">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="font-medium text-gray-500">Display name</dt>
            <dd className="text-gray-900">{currentUser?.displayName || "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="font-medium text-gray-500">Email</dt>
            <dd className="text-gray-900">{currentUser?.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="font-medium text-gray-500">User ID</dt>
            <dd className="font-mono text-xs text-gray-500">{currentUser?.uid}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
