import { Link } from "react-router";

const PageNotFound = () => {
  return (
    <div className="flex items-center justify-center min-h-screen w-full mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Page Not Found</h1>
        <Link to="/" className="text-blue-500 hover:underline font-semibold text-lg">
          Go to Home
        </Link>
      </div>
    </div>
  );
};

export default PageNotFound;
