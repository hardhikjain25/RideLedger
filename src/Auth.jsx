
import { useState } from "react"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth"
import { auth } from "./firebase"
import "./Auth.css"

const googleProvider = new GoogleAuthProvider()
function Auth() {
  const [isSignup, setIsSignup] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  async function handleAuth(e) {
    e.preventDefault()
    setError("")

    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setLoading(true)

    try {
      if (isSignup) {
        const result = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        )

        await updateProfile(result.user, {
          displayName: name
        })
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
    } 
    catch (err) {
    const errorMessages = {
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/user-not-found": "No account found with this email. Please sign up.",
        "auth/wrong-password": "Incorrect password. Please try again.",
        "auth/invalid-credential": "Incorrect email or password. Please check your details.",
        "auth/email-already-in-use": "This email is already registered. Please login instead.",
        "auth/weak-password": "Your password is too weak. Please use a stronger password.",
        "auth/missing-password": "Please enter your password.",
        "auth/too-many-requests": "Too many attempts. Please wait a while and try again.",
        "auth/network-request-failed": "Network error. Please check your internet connection.",
        "auth/operation-not-allowed": "This sign-in method is currently unavailable.",
    }
    setError(errorMessages[err.code] || "Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }
  async function handleGoogleSignIn() {
    setError("")
    setLoading(true)

    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      console.error("Google sign-in error:", err)

      const errorMessages = {
        "auth/popup-closed-by-user": "Google sign-in was cancelled.",
        "auth/popup-blocked": "Please allow popups and try again.",
        "auth/network-request-failed": "Network error. Check your internet connection.",
        "auth/operation-not-allowed": "Google sign-in is not enabled.",
        "auth/account-exists-with-different-credential": "An account already exists with this email using another sign-in method."
      }

      setError(errorMessages[err.code] || "Google sign-in failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="auth-container">
      <div className={`auth-box ${isSignup ? "signup-mode" : ""}`}>

        <form className="auth-form-panel" onSubmit={handleAuth}>
          <h2>{isSignup ? "Create Account" : "Login"}</h2>

          {isSignup && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </>
          )}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label>Password</label>
          <div className="auth-password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                  <path d="M9.9 5.2A11 11 0 0121 12a11 11 0 01-3.2 4.5M6.2 6.2A11 11 0 003 12a11 11 0 0018 0" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          {isSignup && (
            <>
              <label>Confirm Password</label>
              <div className="auth-password-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? (
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A11 11 0 0121 12a11 11 0 01-3.2 4.5M6.2 6.2A11 11 0 003 12a11 11 0 0018 0" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </>
          )}

          {error && <p className="auth-error">{error}</p>}

          <button
            className="auth-submit-btn"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isSignup
                ? "Create Account"
                : "Login"}
          </button>
          <div className="auth-divider">
            <span>Or</span>
          </div>          
          <button
            className="auth-google-btn"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.66 5.95c4.48-4.13 7.11-10.2 7.11-17.6z"/>
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.85l-7.66-5.95c-2.13 1.43-4.85 2.28-8.25 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Continue with Google
          </button> 
          <p className="auth-switch">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}
            <span
              onClick={() => {
                setIsSignup(!isSignup)
                setError("")
              }}
            >
              {isSignup ? " Login" : " Sign Up"}
            </span>
          </p>
        </form>

        <div className="auth-welcome-panel">
          <h2>{isSignup ? "WELCOME!" : "WELCOME BACK!"}</h2>
          <p>
            {isSignup
              ? "Start tracking your expenses and take control of your finances."
              : "Track your expenses, manage your budget, and reach your goals with RideLedger."}
          </p>
        </div>

      </div>
    </div>
  )
}

export default Auth
