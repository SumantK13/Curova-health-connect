import { Link } from 'react-router-dom';

function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-lg shadow p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Unauthorized</h1>
        <p className="text-gray-600 mt-2">You do not have access to this page.</p>
        <div className="mt-6">
          <Link to="/" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Go Home</Link>
        </div>
      </div>
    </div>
  );
}

export default Unauthorized;


