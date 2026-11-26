
import { Link } from "react-router-dom";

function NotFound() {
  return <div className="placeholder-page">
    <h1>404 — Record Not Found</h1>
    <Link to="/">Return to Archive</Link>
  </div>;
}
export default NotFound;
