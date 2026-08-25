import React, { useEffect, useState } from "react";
import api from "./api";
import "./App.css";

function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  });

  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Check whether user is already logged in
  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const response = await api.get("/auth/me");

      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Login
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const response = await api.post("/auth/login", loginForm);

      if (response.data.success) {
        setMessage("Login successful!");

        await checkUser();

        setLoginForm({
          email: "",
          password: ""
        });
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to login. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Register
  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (registerForm.password !== registerForm.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/auth/register", {
        name: registerForm.name,
        email: registerForm.email,
        password: registerForm.password
      });

      if (response.data.success) {
        setMessage(
          "Account created successfully. You can now login."
        );

        setRegisterForm({
          name: "",
          email: "",
          password: "",
          confirmPassword: ""
        });

        setPage("login");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to create account."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      setPage("login");
      setMessage("You have been logged out.");
    } catch (error) {
      setError("Logout failed.");
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Checking secure session...</p>
      </div>
    );
  }

  // Dashboard
  if (user) {
    return (
      <div className="app">
        <header className="navbar">
          <div className="brand">
            <div className="brand-icon">S</div>
            <div>
              <h2>SecureAuth</h2>
              <span>Protected Workspace</span>
            </div>
          </div>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </header>

        <main className="dashboard">
          <div className="welcome-card">
            <div className="success-icon">✓</div>

            <div>
              <span className="eyebrow">
                AUTHENTICATED SESSION
              </span>

              <h1>
                Welcome, {user.name} 👋
              </h1>

              <p>
                You have successfully entered your
                protected dashboard.
              </p>
            </div>
          </div>

          <div className="security-grid">

            <div className="info-card">
              <div className="card-icon">👤</div>
              <span>User</span>
              <strong>{user.name}</strong>
            </div>

            <div className="info-card">
              <div className="card-icon">✉</div>
              <span>Email</span>
              <strong>{user.email}</strong>
            </div>

            <div className="info-card">
              <div className="card-icon">🛡</div>
              <span>Authentication</span>
              <strong>JWT Protected</strong>
            </div>

            <div className="info-card">
              <div className="card-icon">🔒</div>
              <span>Password</span>
              <strong>Bcrypt Hashed</strong>
            </div>

          </div>

          <div className="security-panel">
            <div>
              <span className="eyebrow">
                SECURITY STATUS
              </span>

              <h2>Your account is protected</h2>

              <p>
                Authentication is handled through a
                signed JWT stored in a secure HTTP-only
                cookie.
              </p>
            </div>

            <div className="secure-badge">
              <span>●</span>
              Secure
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Login/Register UI
  return (
    <div className="auth-page">

      <div className="auth-left">

        <div className="hero-content">

          <div className="logo-large">
            S
          </div>

          <span className="hero-label">
            SECURE AUTHENTICATION
          </span>

          <h1>
            Your identity.
            <br />
            <span>Your security.</span>
          </h1>

          <p>
            A modern authentication system built
            with JWT, bcrypt and secure HTTP-only
            cookies.
          </p>

          <div className="security-points">

            <div>
              <span>✓</span>
              <p>Encrypted password storage</p>
            </div>

            <div>
              <span>✓</span>
              <p>JWT protected routes</p>
            </div>

            <div>
              <span>✓</span>
              <p>Secure session management</p>
            </div>

          </div>

        </div>

      </div>


      <div className="auth-right">

        <div className="auth-box">

          <div className="mobile-logo">
            <div className="brand-icon">S</div>
            <h2>SecureAuth</h2>
          </div>

          <div className="auth-heading">

            <span className="eyebrow">
              {page === "login"
                ? "WELCOME BACK"
                : "GET STARTED"}
            </span>

            <h2>
              {page === "login"
                ? "Sign in to your account"
                : "Create your account"}
            </h2>

            <p>
              {page === "login"
                ? "Enter your credentials to continue."
                : "Create a secure account in seconds."}
            </p>

          </div>


          {message && (
            <div className="message success-message">
              ✓ {message}
            </div>
          )}

          {error && (
            <div className="message error-message">
              ! {error}
            </div>
          )}


          {page === "login" ? (

            <form onSubmit={handleLogin}>

              <div className="form-group">
                <label>Email address</label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm({
                      ...loginForm,
                      email: e.target.value
                    })
                  }
                  required
                />
              </div>


              <div className="form-group">
                <label>Password</label>

                <input
                  type="password"
                  placeholder="Enter your password"
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm({
                      ...loginForm,
                      password: e.target.value
                    })
                  }
                  required
                />
              </div>


              <button
                className="primary-btn"
                disabled={submitting}
              >
                {submitting
                  ? "Signing in..."
                  : "Sign in →"}
              </button>

            </form>

          ) : (

            <form onSubmit={handleRegister}>

              <div className="form-group">
                <label>Full name</label>

                <input
                  type="text"
                  placeholder="Your name"
                  value={registerForm.name}
                  onChange={(e) =>
                    setRegisterForm({
                      ...registerForm,
                      name: e.target.value
                    })
                  }
                  required
                />
              </div>


              <div className="form-group">
                <label>Email address</label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={registerForm.email}
                  onChange={(e) =>
                    setRegisterForm({
                      ...registerForm,
                      email: e.target.value
                    })
                  }
                  required
                />
              </div>


              <div className="form-group">
                <label>Password</label>

                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={registerForm.password}
                  onChange={(e) =>
                    setRegisterForm({
                      ...registerForm,
                      password: e.target.value
                    })
                  }
                  minLength="8"
                  required
                />
              </div>


              <div className="form-group">
                <label>Confirm password</label>

                <input
                  type="password"
                  placeholder="Repeat your password"
                  value={registerForm.confirmPassword}
                  onChange={(e) =>
                    setRegisterForm({
                      ...registerForm,
                      confirmPassword: e.target.value
                    })
                  }
                  required
                />
              </div>


              <button
                className="primary-btn"
                disabled={submitting}
              >
                {submitting
                  ? "Creating account..."
                  : "Create account →"}
              </button>

            </form>

          )}


          <div className="switch-auth">

            {page === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              onClick={() => {
                setError("");
                setMessage("");

                setPage(
                  page === "login"
                    ? "register"
                    : "login"
                );
              }}
            >
              {page === "login"
                ? "Create account"
                : "Sign in"}
            </button>

          </div>


          <div className="privacy-note">
            <span>🔒</span>
            Your credentials are securely protected.
          </div>

        </div>

      </div>

    </div>
  );
}

export default App;