import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Welcome to LifeOS AI</h1>
        {user && (
          <p className="mt-2 text-gray-600">
            Signed in as {user.firstName} {user.lastName}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            to="/goals"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            Goals
          </Link>
          <Link
            to="/habits"
            className="rounded-md bg-purple-600 px-4 py-2 text-sm text-white hover:bg-purple-700"
          >
            Habits
          </Link>
          <Link
            to="/profile"
            className="rounded-md bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700"
          >
            Life Profile
          </Link>
          <button
            onClick={logout}
            className="rounded-md bg-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-300"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
