import { useNavigate } from "react-router-dom";

import { Button } from "../components/ui/Button";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Not Found</h1>
      <div className="text-sm text-slate-600">
        The page you requested does not exist.
      </div>
      <div>
        <Button onClick={() => navigate("/")}>Go home</Button>
      </div>
    </div>
  );
}
