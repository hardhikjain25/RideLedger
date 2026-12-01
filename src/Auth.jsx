
import { useState } from "react"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from "firebase/auth"
import { auth } from "./firebase"
import "./Auth.css"

function Auth() {
  const [isSignup, setIsSignup] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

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
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {isSignup && (
            <>
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
              />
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
