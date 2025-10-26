// Authentication Management
class AuthManager {
  constructor() {
    if (typeof apiService === "undefined") {
      console.error(
        "apiService not found. Make sure api.js is loaded before auth.js"
      );
      return;
    }

    this.apiService = apiService;
    this.init();
  }

  init() {
    this.bindEvents();
    this.checkAuthState();
  }

  bindEvents() {
    // Login form
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e));
    }

    // Register form
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
      registerForm.addEventListener("submit", (e) => this.handleRegister(e));
    }

    // Logout button
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => this.handleLogout(e));
    }

    // Toggle password visibility
    const togglePassword = document.getElementById("togglePassword");
    if (togglePassword) {
      togglePassword.addEventListener("click", () =>
        this.togglePasswordVisibility()
      );
    }
  }

  async handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const loginBtn = document.getElementById("loginBtn");

    // Validate inputs
    if (!email || !password) {
      Utils.showAlert("Please fill in all fields", "error");
      return;
    }

    if (!Utils.validateEmail(email)) {
      Utils.showAlert("Please enter a valid email address", "error");
      return;
    }

    try {
      Utils.setLoading(loginBtn, true);

      const response = await this.apiService.login(email, password);

      // Store token and user info
      localStorage.setItem("token", response.token);
      localStorage.setItem("userInfo", JSON.stringify(response.user));

      console.log("Login successful, user info:", response.user); // Debug log

      Utils.showAlert("Login successful!", "success");

      // Redirect to dashboard after short delay
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 1000);
    } catch (error) {
      Utils.showAlert(
        error.message || "Login failed. Please check your credentials.",
        "error"
      );
    } finally {
      Utils.setLoading(loginBtn, false);
    }
  }

  async handleRegister(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const userData = {
      first_name: formData.get("first_name"),
      last_name: formData.get("last_name"),
      email: formData.get("email"),
      password: formData.get("password"),
      graduation_year: parseInt(formData.get("graduation_year")),
      school_id: parseInt(formData.get("school_id")) || 1,
    };

    const registerBtn = document.getElementById("registerBtn");

    // Validate inputs
    if (
      !userData.first_name ||
      !userData.last_name ||
      !userData.email ||
      !userData.password ||
      !userData.graduation_year
    ) {
      Utils.showAlert("Please fill in all required fields", "error");
      return;
    }

    if (!Utils.validateEmail(userData.email)) {
      Utils.showAlert("Please enter a valid email address", "error");
      return;
    }

    if (userData.password.length < 6) {
      Utils.showAlert("Password must be at least 6 characters long", "error");
      return;
    }

    // Check password confirmation
    const confirmPassword = formData.get("confirm_password");
    if (userData.password !== confirmPassword) {
      Utils.showAlert("Password and confirmation do not match", "error");
      return;
    }

    try {
      Utils.setLoading(registerBtn, true);

      const response = await this.apiService.register(userData);

      Utils.showAlert("Registration successful! Please login.", "success");

      // Redirect to login page after short delay
      setTimeout(() => {
        window.location.href = "login.html";
      }, 2000);
    } catch (error) {
      Utils.showAlert(
        error.message || "Registration failed. Please try again.",
        "error"
      );
    } finally {
      Utils.setLoading(registerBtn, false);
    }
  }

  handleLogout(e) {
    if (e) e.preventDefault();

    // Clear storage
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");

    // Update navigation
    Utils.updateNavigation();

    // Redirect to home page
    window.location.href = "index.html";
  }

  togglePasswordVisibility() {
    const passwordInput = document.getElementById("password");
    const toggleIcon = document
      .getElementById("togglePassword")
      .querySelector("i");

    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      toggleIcon.classList.remove("fa-eye");
      toggleIcon.classList.add("fa-eye-slash");
    } else {
      passwordInput.type = "password";
      toggleIcon.classList.remove("fa-eye-slash");
      toggleIcon.classList.add("fa-eye");
    }
  }

  checkAuthState() {
    // Redirect to login if not authenticated on protected pages
    const protectedPages = ["dashboard.html", "profile.html", "admin.html"];
    const currentPage = window.location.pathname.split("/").pop();

    if (protectedPages.includes(currentPage) && !Utils.isLoggedIn()) {
      window.location.href = "login.html";
      return;
    }

    // Redirect to dashboard if already authenticated on auth pages
    const authPages = ["login.html", "register.html"];
    if (authPages.includes(currentPage) && Utils.isLoggedIn()) {
      window.location.href = "dashboard.html";
      return;
    }
  }

  // Get current user
  getCurrentUser() {
    return Utils.getUserInfo();
  }

  // In auth.js
  isAdmin() {
    const userInfo = this.getCurrentUser();
    return userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  setTimeout(() => {
    if (typeof apiService !== "undefined") {
      new AuthManager();
    } else {
      console.error("Cannot initialize AuthManager: apiService not available");
    }
  }, 100);
});
