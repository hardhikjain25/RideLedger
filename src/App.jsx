import ThemeToggle from "./ThemeToggle"
import { auth, db } from "./firebase"
import {
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc
} from "firebase/firestore"
import { onAuthStateChanged, signOut } from "firebase/auth"
import Auth from "./Auth"
import { useState, useEffect } from "react"
import "./App.css"

function App() {  
  const [activePage, setActivePage] = useState("Dashboard")
  const [showForm, setShowForm] = useState(false)
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [editingExpense, setEditingExpense] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [logoutError, setLogoutError] = useState("")

  const [name, setName] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("Food")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [calendarMonth, setCalendarMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState("")
  const [paidBy, setPaidBy] = useState("Me")
  const [expenseType, setExpenseType] = useState("Personal")
  const [friendName, setFriendName] = useState("")
  const [repaymentExpense, setRepaymentExpense] = useState(null)
  const [repaymentAmount, setRepaymentAmount] = useState("")
  const [repaymentDate, setRepaymentDate] = useState(new Date().toISOString().split("T")[0])
  const [modal, setModal] = useState(null)
  const [sidebarExpanded, setSidebarExpanded] = useState(false)
  const [theme, setTheme] = useState(localStorage.getItem("rideledger_theme") || "dark")

  // Keep track of the current Firebase login session.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
    localStorage.setItem("rideledger_theme", theme)
  }, [theme])

  // Load expenses after a user has authenticated.
  useEffect(() => {
    if (!user) {
      setExpenses([])
      setLoading(false)
      return
    }
    const cacheKey = `rideledger_expenses_${user.uid}`
    const cachedExpenses = localStorage.getItem(cacheKey)
    let hasValidCache = false

    if (cachedExpenses) {
      try {
        const parsedExpenses = JSON.parse(cachedExpenses)

        if (Array.isArray(parsedExpenses)) {
          setExpenses(parsedExpenses)
          hasValidCache = true
        }
      } catch (error) {
        console.error("Could not read cached expenses:", error)
        localStorage.removeItem(cacheKey)
      }
    }

    setLoading(!hasValidCache)

    const preventWheelChange = (e) => {
      e.target.blur();
    };

    async function loadExpenses() {
      try {
        const expensesRef = collection(db, "users", user.uid, "expenses")
        const snapshot = await getDocs(expensesRef)

        const fetchedExpenses = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        }))

        setExpenses(fetchedExpenses)
        localStorage.setItem(cacheKey, JSON.stringify(fetchedExpenses))
      } catch (error) {
        console.error("Error loading Firestore expenses:", error)
      } finally {
        setLoading(false)
      }
    }

    loadExpenses()
  }, [user])
  
  const totalSpending = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  )

  function getRepaid(expense) {
    return (expense.repayments || []).reduce(
      (total, repayment) => total + Number(repayment.amount || 0),
      0
    )
  }

  function getRemaining(expense) {
    return Math.max(0, Number(expense.amount) - getRepaid(expense))
  }

  function getStatus(expense) {
    return getRemaining(expense) === 0 ? "Completed" : "Not Completed"
  }

  const pendingAmount = expenses
    .filter((expense) => expense.expenseType === "Shared" && expense.paidBy === "Me")
    .reduce((total, expense) => total + getRemaining(expense), 0)

  const oweAmount = expenses
    .filter((expense) => expense.expenseType === "Shared" && expense.paidBy === "Friend")
    .reduce((total, expense) => total + getRemaining(expense), 0)

  const collectedAmount = expenses
    .filter((expense) => expense.expenseType === "Shared" && expense.paidBy === "Me")
    .reduce((total, expense) => total + getRepaid(expense), 0)


  const year = calendarMonth.getFullYear()
  const month = calendarMonth.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  function changeMonth(offset) {
    setCalendarMonth(new Date(year, month + offset, 1))
    setSelectedDate("")
  }

  function getDateString(day) {
    const m = String(month + 1).padStart(2, "0")
    const d = String(day).padStart(2, "0")
    return `${year}-${m}-${d}`
  }

  function getDayTotal(day) {
    const dateString = getDateString(day)

    return expenses
      .filter((expense) => expense.date === dateString)
      .reduce((total, expense) => total + expense.amount, 0)
  }


  async function addExpense(e) {
    e.preventDefault()

    if (!Number.isInteger(Number(amount)) || Number(amount) <= 0) {
      setModal({
        title: "Invalid Amount",
        message: "Expense could not be saved. Please enter a valid number",
        type: "error",
      })
      return
    }

    const previousRepayments = editingExpense?.repayments || []
    const alreadyRepaid = previousRepayments.reduce(
      (total, repayment) => total + Number(repayment.amount),
      0
    )

    if (editingExpense && alreadyRepaid > 0) {
      if (expenseType !== "Shared") {
        setModal({
          title: "Invalid Amount",
          message: "This expense has repayments. It cannot be changed to Personal.",
          type: "error",})
        return
      }

      if (paidBy !== editingExpense.paidBy) {
        setModal({
          title: "Invalid Amount",
          message: "You cannot change who owes money after repayments have been recorded.",
          type: "error",})
        return 
      }

      if (Number(amount) < alreadyRepaid) {
        setModal({
          title: "Invalid Amount",
          message: "The shared amount cannot be less than the repayments already recorded.",
          type: "error",})
        return
      }
    }

    const expense = {
      id: editingExpense ? editingExpense.id : Date.now(),
      name,
      amount: Number(amount),
      category,
      date,
      expenseType,
      paidBy: expenseType === "Shared" ? paidBy : "Me",
      friendName: expenseType === "Shared" ? friendName.trim() : "",
      repayments: expenseType === "Shared" ? previousRepayments : [],
    }

    try {
      const expenseRef = doc(
        db,
        "users",
        user.uid,
        "expenses",
        String(expense.id)
      )

      await setDoc(expenseRef, expense)

      let updatedExpenses

      if (editingExpense) {
        updatedExpenses = expenses.map((item) =>
          String(item.id) === String(expense.id) ? expense : item
        )
      } else {
        updatedExpenses = [...expenses, expense]
      }

      setExpenses(updatedExpenses)

      localStorage.setItem(
        `rideledger_expenses_${user.uid}`,
        JSON.stringify(updatedExpenses)
      )

      setName("")
      setAmount("")
      setCategory("Food")
      setExpenseType("Personal")
      setPaidBy("Me")
      setFriendName("")
      setDate(new Date().toISOString().split("T")[0])
      setEditingExpense(null)
      setShowForm(false)
    } catch (error) {
      console.error("Error saving expense to Firestore:", error)
      setModal({
          title: "Invalid Amount",
          message: "Expense could not be saved. Please try again.",
          type: "error",})
      return
    }
  }


  function handleEdit(expense) {
    setExpenseType(expense.expenseType || "Personal")
    setPaidBy(expense.paidBy || "Me")
    setFriendName(expense.friendName || "")
    setEditingExpense(expense)
    setName(expense.name)
    setAmount(String(expense.amount))
    setCategory(expense.category)
    setDate(expense.date)
    setShowForm(true)
  }

  async function deleteExpense(id) {
    setModal({
      title: "Delete Expense?",
      message: "Are you sure you want to delete this expense? This action cannot be undone.",
      type: "confirm",
      onConfirm: async () => {
        try {
          const expenseRef = doc(
            db,
            "users",
            user.uid,
            "expenses",
            String(id)
          )

          await deleteDoc(expenseRef)

          const updatedExpenses = expenses.filter(
            (expense) => String(expense.id) !== String(id)
          )

          setExpenses(updatedExpenses)

          localStorage.setItem(
            `rideledger_expenses_${user.uid}`,
            JSON.stringify(updatedExpenses)
          )

          setModal({
            title: "Expense Deleted",
            message: "Your expense has been successfully deleted.",
            type: "success",
          })
        } catch (error) {
          console.error("Error deleting expense from Firestore:", error)

          setModal({
            title: "Delete Failed",
            message: "Something went wrong while deleting. Please try again.",
            type: "error",
          })
        }
      },
    })
  }

  async function recordRepayment(e) {
    e.preventDefault()

    if (!repaymentExpense || !user) return

    const value = Number(repaymentAmount)
    const remaining = getRemaining(repaymentExpense)

    if (!Number.isFinite(value) || value <= 0) {
      setModal({
          title: "Invalid Amount",
          message: "Enter a valid repayment amount.",
          type: "error",})
      return
    }

    if (value > remaining) {
      setModal({
          title: "Invalid Amount",
          message: `Maximum repayment allowed is ₹${remaining.toLocaleString("en-IN")}`,
          type: "error",})
      return
    }

    const updatedExpense = {
      ...repaymentExpense,
      repayments: [
        ...(repaymentExpense.repayments || []),
        {
          id: Date.now(),
          amount: value,
          date: repaymentDate,
        },
      ],
    }

    try {
      const expenseRef = doc(
        db,
        "users",
        user.uid,
        "expenses",
        String(updatedExpense.id)
      )

      await setDoc(expenseRef, updatedExpense)

      const updatedExpenses = expenses.map((expense) =>
        String(expense.id) === String(updatedExpense.id)
          ? updatedExpense
          : expense
      )

      setExpenses(updatedExpenses)

      localStorage.setItem(
        `rideledger_expenses_${user.uid}`,
        JSON.stringify(updatedExpenses)
      )

      setRepaymentExpense(null)
      setRepaymentAmount("")
      setRepaymentDate(new Date().toISOString().split("T")[0])
    } catch (error) {
      console.error("Error saving repayment:", error)
      setModal({
          title: "Invalid Amount",
          message: "Repayment could not be saved. Please try again.",
          type: "error",})
      return
    }
  }

  async function handleLogout() {
    setLogoutError("")
    try {
      await signOut(auth)
      setActivePage("Dashboard")
    } catch (error) {
      console.error("Logout failed:", error)
      setLogoutError("Unable to log out right now. Please try again.")
    }
  }


  if (authLoading) {
    return (
      <div className="app-loading">
        <div className="loader-ring">
          <div className="loader-logo">
            <span className="loader-r">R</span>
          </div>
        </div>

        <h1 className="loader-brand">
          Ride<span>Ledger</span>
        </h1>

        <p className="loader-tagline">Your money. Your clarity.</p>

        <div className="loader-progress">
          <div className="loader-progress-fill"></div>
        </div>

        <div className="loader-status">
          Preparing your dashboard
          <span className="loader-dots"><i></i><i></i><i></i></span>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Auth />
  }


  return (
    <div
      className="app-layout"
      onMouseMove={(e) => {
        document.documentElement.style.setProperty("--mouse-x", `${e.clientX}px`)
        document.documentElement.style.setProperty("--mouse-y", `${e.clientY}px`)
      }}
    >
      <aside
        className={`sidebar ${sidebarExpanded ? "expanded" : ""}`}
        onMouseEnter={() => setSidebarExpanded(true)}
        onMouseLeave={() => setSidebarExpanded(false)}
      >
        <div className="sidebar-brand">
          <div className="brand-icon">R</div>

          {/* <h2>RideLedger</h2> */}

          <div className="mobile-theme-toggle">
            <ThemeToggle
              isDark={theme === "dark"}
              onToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
            />
          </div>
        </div>

        <nav className="nav-menu">
          {[
            { name: "Dashboard", icon: "▦" },
            { name: "Calendar", icon: "◷" },
            { name: "History", icon: "◫" },
            { name: "Settings", icon: "⚙" },
          ].map((page) => (
            <div
              key={page.name}
              className={`nav-item ${activePage === page.name ? "active" : ""}`}
              onClick={() => {
                setActivePage(page.name)
                setShowForm(false)
              }}
              title={!sidebarExpanded ? page.name : ""}
            >
              <span className="nav-icon">{page.icon}</span>
              {sidebarExpanded && <span className="nav-label">{page.name}</span>}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          {sidebarExpanded && <span className="sidebar-caption">YOUR FINANCES</span>}
          <div className="sidebar-footer-mark">
            <span className="brand-icon small">R</span>
            {sidebarExpanded && <span>RideLedger</span>}
          </div>
        </div>
      </aside>
      <main className="main-content">
        <header className="dashboard-header">
          <div className="dashboard-title-group">
            <h1>{activePage}</h1>
            {activePage === "Dashboard" ? (
              <>
                <p className="personal-greeting">
                  Hello, {user.displayName || "there"}!
                </p>
                <p className="header-subtitle">Here's your semester overview.</p>
              </>
            ) : (
              <p className="header-subtitle">{activePage} overview</p>
            )}
          </div>
          {activePage === "Dashboard" && (
            <div className="header-actions">
              <div className="desktop-theme-toggle">
                <ThemeToggle
                  isDark={theme === "dark"}
                  onToggle={() => setTheme(theme === "dark" ? "light" : "dark")}
                />
              </div>
              <button
                className="add-expense-btn"
                onClick={() => {
                  if (showForm) {
                    setShowForm(false);
                    setEditingExpense(null);
                    setName("");
                    setAmount("");
                    setCategory("Food");
                    setExpenseType("Personal");
                    setPaidBy("Me");
                    setFriendName("");
                    setDate(new Date().toISOString().split("T")[0]);
                  } else {
                    setEditingExpense(null);
                    setName("");
                    setAmount("");
                    setCategory("Food");
                    setExpenseType("Personal");
                    setPaidBy("Me");
                    setFriendName("");
                    setDate(new Date().toISOString().split("T")[0]);
                    setShowForm(true);
                  }
                }}
              >
                {showForm ? "Cancel" : "+ Add Expense"}
              </button>
            </div>
          )}
        </header>


        {activePage === "Dashboard" && (
          <>
            <div className="summary-cards">
                <div className="card">
                  <p className="card-title">Total</p>
                  <h2>₹{totalSpending.toLocaleString("en-IN")}</h2>
                  <p className="card-description">Total expenses recorded</p>
                </div>

                <div className="card">
                  <p className="card-title">Collected</p>
                  <h2>₹{collectedAmount.toLocaleString("en-IN")}</h2>
                  <p className="card-description">Received from your friend</p>
                </div>

                <div className="card">
                  <p className="card-title">Pending</p>
                  <h2>₹{pendingAmount.toLocaleString("en-IN")}</h2>
                  <p className="card-description">Yet to be collected</p>
                </div>

                <div className="card">
                  <p className="card-title">I Owe</p>
                  <h2>₹{oweAmount.toLocaleString("en-IN")}</h2>
                  <p className="card-description">You owe your friend</p>
                </div>
              </div>
            {showForm && (
              <form className="expense-form" onSubmit={addExpense}>
                <h2>{editingExpense ? "Edit Expense" : "New Expense"}</h2>

                <label>Expense Name</label>
                <input
                  type="text"
                  placeholder="e.g. Lunch, Cab, Books"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <label>Amount (₹)</label>
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  onWheel={(e) => e.currentTarget.blur()}
                  min="1"
                  step="0.01"
                  // onWheel={preventWheelChange}
                  required
                />

                <label>Expense Type</label>
                  <select
                    value={expenseType}
                    onChange={(e) => setExpenseType(e.target.value)}
                  >
                    <option value="Personal">Personal</option>
                    <option value="Shared">Shared</option>
                  </select>

                  <label>Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option>Food</option>
                    <option>Travel</option>
                    <option>Shopping</option>
                    <option>Education</option>
                    <option>Entertainment</option>
                    <option>Other</option>
                  </select>

                  {expenseType === "Shared" && (
                    <>
                      <label>Paid By</label>
                      <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                        <option value="Me">Me</option>
                        <option value="Friend">Friend</option>
                      </select>

                      <label>Friend Name</label>
                      <input
                        type="text"
                        placeholder="Enter friend's name"
                        value={friendName}
                        onChange={(e) => setFriendName(e.target.value)}
                        required
                      />
                    </>
                  )}
                <label>Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />

                <button className="save-expense-btn" type="submit">
                  {editingExpense ? "Update Expense" : "Save Expense"}
                </button>
              </form>
            )}


            <div className="recent-expenses">
              <h2>Recent Expenses</h2>
              {loading ? (
                <p className="empty-message">Loading expenses...</p>
              ) : expenses.length === 0 ? (
                <p className="empty-message">No expenses added yet.</p>
              ) : (
                expenses.slice().reverse().map((expense) => (
                  <div className="expense-row" key={expense.id}>
                    <div>
                      <h3>{expense.name}</h3>
                      <p>{expense.category} · {expense.date}</p>

                      {expense.expenseType === "Shared" && (
                        <>
                          <p>
                            {expense.paidBy === "Me" ? "They owe me" : "I owe"} · {expense.friendName}
                          </p>
                          <p>
                            Repaid: ₹{getRepaid(expense).toLocaleString("en-IN")} /
                            ₹{expense.amount.toLocaleString("en-IN")}
                          </p>
                          <p>
                            Remaining: ₹{getRemaining(expense).toLocaleString("en-IN")}
                          </p>
                          <span className={`repayment-status ${getStatus(expense) === "Completed" ? "completed" : "pending"}`}>
                            {getStatus(expense)}
                          </span>
                        </>
                      )}
                    </div>
                    <strong>−₹{expense.amount.toLocaleString("en-IN")}</strong>
                    <div className="expense-actions">
                      {expense.expenseType === "Shared" && getStatus(expense) !== "Completed" && (
                        <button
                          onClick={() => {
                            setRepaymentExpense(expense)
                            setRepaymentAmount("")
                            setRepaymentDate(new Date().toISOString().split("T")[0])
                          }}
                        >
                          Repayment
                        </button>
                      )}
                      <button onClick={() => handleEdit(expense)}>Edit</button>
                      <button onClick={() => deleteExpense(expense.id)}>Delete</button>
                    </div>
                  </div>
                ))
              )}
              {repaymentExpense && (
                <form className="expense-form" onSubmit={recordRepayment}>
                  <h2>Record Repayment</h2>
                  <p>{repaymentExpense.name} · {repaymentExpense.friendName}</p>
                  <p>Remaining: ₹{getRemaining(repaymentExpense).toLocaleString("en-IN")}</p>

                  <label>Repayment Amount (₹)</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    max={getRemaining(repaymentExpense)}
                    placeholder="Enter repayment amount"
                    value={repaymentAmount}
                    // onWheel={preventWheelChange}
                    onChange={(e) => setRepaymentAmount(e.target.value)}
                    onWheel={(e) => e.currentTarget.blur()}
                    required
                  />

                  <label>Date</label>
                  <input
                    type="date"
                    value={repaymentDate}
                    onChange={(e) => setRepaymentDate(e.target.value)}
                    required
                  />

                  <div className="repayment-actions">
                    <button className="save-expense-btn" type="submit">
                      Save Repayment
                    </button>

                    <button
                      className="cancel-repayment-btn"
                      type="button"
                      onClick={() => setRepaymentExpense(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}


        {activePage === "History" && (
          <div className="recent-expenses">
            <h2>Expense History</h2>
            {expenses.length === 0 ? (
              <p className="empty-message">No expenses recorded yet.</p>
            ) : (
              expenses.slice().reverse().map((expense) => (
                <div className="expense-row" key={expense.id}>
                  <div>
                    <h3>{expense.name}</h3>
                    <p>{expense.category} · {expense.date}</p>

                    {expense.expenseType === "Shared" && (
                      <>
                        <p>{expense.paidBy === "Me" ? "They owe me" : "I owe"} · {expense.friendName}</p>
                        <p>Remaining: ₹{getRemaining(expense).toLocaleString("en-IN")}</p>
                        <span className={`repayment-status ${getStatus(expense) === "Completed" ? "completed" : "pending"}`}>
                          {getStatus(expense)}
                        </span>
                      </>
                    )}
                  </div>
                  <strong>−₹{expense.amount.toLocaleString("en-IN")}</strong>
                </div>
              ))
            )}
          </div>
        )}


        {activePage === "Calendar" && (
          <div className="calendar-container">
            <div className="calendar-top">
              <button onClick={() => changeMonth(-1)}>←</button>
              <input
                type="date"
                className="calendar-jump"
                value={selectedDate || getDateString(1)}
                onChange={(e) => {
                  const value = e.target.value
                  if (!value) return
                  setSelectedDate(value)
                  setCalendarMonth(new Date(value + "T12:00:00"))
                }}
              />
              <button onClick={() => changeMonth(1)}>→</button>
            </div>

            <div className="calendar-grid">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div className="calendar-weekday" key={day}>{day}</div>
              ))}
              {calendarCells.map((day, index) => {
                if (day === null) {
                  return <div className="calendar-day empty" key={`empty-${index}`} />
                }
                const dateString = getDateString(day)
                const dayTotal = getDayTotal(day)
                return (
                  <div
                    key={day}
                    className={`calendar-day ${selectedDate === dateString ? "selected" : ""}`}
                    onClick={() => setSelectedDate(dateString)}
                  >
                    <span>{day}</span>
                    {dayTotal > 0 && (
                      <small>₹{dayTotal.toLocaleString("en-IN")}</small>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="calendar-details">
              <h3>
                {selectedDate
                  ? `Expenses on ${selectedDate}`
                  : "Select a date to view expenses"}
              </h3>

              {selectedDate &&
                expenses.filter((expense) => expense.date === selectedDate).length === 0 && (
                  <p className="empty-message">No expenses on this date.</p>
                )}

              {selectedDate &&
                expenses
                  .filter((expense) => expense.date === selectedDate)
                  .map((expense) => (
                    <div className="expense-row" key={expense.id}>
                      <div>
                        <h3>{expense.name}</h3>
                        <p>{expense.category} · {expense.date}</p>

                        {expense.expenseType === "Shared" && (
                          <>
                            <p>
                              {expense.paidBy === "Me" ? "They owe me" : "I owe"} · {expense.friendName}
                            </p>

                            <p>
                              Repaid: ₹{getRepaid(expense).toLocaleString("en-IN")} /
                              ₹{(expense.amount / 2).toLocaleString("en-IN")}
                            </p>

                            <p>
                              Remaining: ₹{getRemaining(expense).toLocaleString("en-IN")}
                            </p>

                            <span
                              className={`repayment-status ${
                                getStatus(expense) === "Completed" ? "completed" : "pending"
                              }`}
                            >
                              {getStatus(expense)}
                            </span>
                          </>
                        )}
                      </div>
                      <strong>−₹{expense.amount.toLocaleString("en-IN")}</strong>
                    </div>
                  ))}
            </div>

          </div>
        )}


        {activePage === "Settings" && (
            <section className="settings-page">
              <div className="settings-header">
                <h1>Settings</h1>
                <p>Manage your account and preferences</p>
              </div>
              <div className="settings-card theme-card">
                <div className="settings-card-heading">
                  <h2>Appearance</h2>
                  <span className="settings-badge">{theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
                </div>
              </div>
              <div className="settings-card">
                <div className="settings-card-heading">
                  <h2>Account</h2>
                  <span className="settings-badge">Google Account</span>
                </div>

                <div className="settings-profile">
                  <div className="settings-avatar">
                    {(user.displayName || "RideLedger user")
                      .split(" ")
                      .map((word) => word[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div className="settings-profile-info">
                    <h3>{user.displayName || "RideLedger user"}</h3>
                    <p>{user.email}</p>
                  </div>
                </div>

                <div className="settings-divider"></div>

                <div className="settings-account-info">
                  <div>
                    <span>Account status</span>
                    <p>Signed in</p>
                  </div>
                  <span className="settings-status">Active</span>
                </div>

                <button className="logout-btn" onClick={handleLogout}>
                  Log out
                </button>

                {logoutError && <p className="auth-error">{logoutError}</p>}
              </div>
            </section>
          )}
  
          {/* Custom Pop Up UI Alert  */}
          {modal && (
            <div className="custom-modal-overlay">
              <div className={`custom-modal ${modal.type}`}>
                <div className="modal-icon">
                  {modal.type === "confirm" ? "!" : modal.type === "success" ? "✓" : "×"}
                </div>

                <h2>{modal.title}</h2>
                <p>{modal.message}</p>

                <div className="modal-actions">
                  {modal.type === "confirm" && (
                    <button
                      className="modal-cancel-btn"
                      onClick={() => setModal(null)}
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    className="modal-confirm-btn"
                    onClick={() => {
                      if (modal.onConfirm) {
                        modal.onConfirm()
                      } else {
                        setModal(null)
                      }
                    }}
                  >
                    {modal.type === "confirm" ? "Delete" : "Okay"}
                  </button>
                </div>
              </div>
            </div>
          )}
      </main>
    </div>
  )
}


export default App
