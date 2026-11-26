
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Archive, Mail, Lock, Globe } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { loginWithEmail, loginWithGoogle } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSubmitting(true);

      await loginWithEmail(email.trim(), password);

      navigate("/");
    } catch (err) {
      setError(
        err.code === "auth/invalid-credential"
          ? "Incorrect email or password."
          : err.code === "auth/user-not-found"
          ? "No account was found with this email."
          : err.code === "auth/too-many-requests"
          ? "Too many attempts. Please try again later."
          : err.message
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");

    try {
      setSubmitting(true);
      await loginWithGoogle();
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">

        <div className="auth-heading">
          <div className="auth-icon">
            <Archive size={30} />
          </div>

          <span className="eyebrow">ARCHIVE ACCESS</span>
          <h1>Welcome Back</h1>
          <p>
            Sign in to access your Anomaly Archive account.
          </p>
        </div>

        {error && (
          <div className="auth-error">{error}</div>
        )}

        <form onSubmit={handleLogin} className="auth-form">

          <label>EMAIL ADDRESS</label>
          <div className="auth-input">
            <Mail size={17} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>PASSWORD</label>
          <div className="auth-input">
            <Lock size={17} />
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Signing In..." : "Sign In"}
          </button>

        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button
          className="google-button"
          onClick={handleGoogleLogin}
          disabled={submitting}
        >
          <Globe size={18} />
          Continue with Google
        </button>

        <div className="auth-footer">
          Don't have an account?
          <Link to="/register">Create Account</Link>
        </div>

      </div>
    </div>
  );
}

export default Login;
