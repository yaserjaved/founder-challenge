import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-5">
      <div className="text-center max-w-md fade-in">
        <h1 className="font-display text-5xl font-bold mb-4">Nothing here.</h1>
        <p className="text-body text-[16px] mb-8">
          This page doesn't exist. Head back to the challenge.
        </p>
        <Link to="/" className="btn-primary inline-block">Back to the challenge →</Link>
      </div>
    </div>
  );
}
