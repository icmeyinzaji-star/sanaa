import { Link } from 'react-router-dom';
import { Home, Search, Film } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6">
            <Film className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-6xl font-bold mb-4">404</h1>
          <h2 className="text-2xl font-semibold mb-2">Page Not Found</h2>
          <p className="text-gray-400">
            Oops! The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
          <Link
            to="/"
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            <Home className="w-5 h-5" />
            <span>Go Home</span>
          </Link>
          <Link
            to="/browse"
            className="flex items-center space-x-2 px-6 py-3 bg-gray-800 rounded-lg font-medium hover:bg-gray-700 transition-colors"
          >
            <Search className="w-5 h-5" />
            <span>Browse Videos</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
