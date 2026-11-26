
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Archive, Mail, Lock, User, Globe } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Register() {
  const {
    registerWithEmail,
    loginWithGoogle,
  } = useAuth();

  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await registerWithEmail(
        username.trim(),
        email.trim(),
        password
      );

      setMessage(
        "Your account has been created. Check your email to verify your address."
      );

      navigate("/");
    } catch (err) {
      setError(
        err.code === "auth/email-already-in-use"
          ? "An account already exists with this email."
          : err.code === "auth/invalid-email"
          ? "Please enter a valid email address."
          : err.code === "auth/weak-password"
          ? "Please choose a stronger password."
          : err.message
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRegister = async () => {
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
          <h1>Create Your Account</h1>
          <p>
            Join the Anomaly Archive community.
            Document experiences and explore the unexplained.
          </p>
        </div>

        {error && (
          <div className="auth-error">{error}</div>
        )}

        {message && (
          <div className="auth-success">{message}</div>
        )}

        <form onSubmit={handleRegister} className="auth-form">

          <label>USERNAME</label>
          <div className="auth-input">
            <User size={17} />
            <input
              type="text"
              placeholder="Choose a username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={30}
              required
            />
          </div>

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
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <label>CONFIRM PASSWORD</label>
          <div className="auth-input">
            <Lock size={17} />
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            className="auth-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button
          className="google-button"
          onClick={handleGoogleRegister}
          disabled={submitting}
        >
          <Globe size={18} />
          Continue with Google
        </button>

        <div className="auth-footer">
          Already have an account?
          <Link to="/login">Sign In</Link>
        </div>

        <p className="auth-legal">
          By creating an account, you agree to use the archive
          responsibly and follow its community guidelines.
        </p>

      </div>
    </div>
  );
}

export default Register;
