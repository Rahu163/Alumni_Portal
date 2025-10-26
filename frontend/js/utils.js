// Utility Functions
const Utils = {
  showAlert(message, type = "info", containerId = "alertContainer") {
    // Create alert container if it doesn't exist
    let alertContainer = document.getElementById(containerId);

    if (!alertContainer) {
      alertContainer = document.createElement("div");
      alertContainer.id = containerId;
      alertContainer.className =
        "position-fixed top-0 start-50 translate-middle-x mt-5 z-3";
      alertContainer.style.zIndex = "9999";
      alertContainer.style.minWidth = "400px";
      document.body.appendChild(alertContainer);
    }

    const alertClass =
      {
        success: "alert-success",
        error: "alert-danger",
        info: "alert-info",
        warning: "alert-warning",
      }[type] || "alert-info";

    // Create unique ID for this alert
    const alertId = "alert-" + Date.now();

    const alertHTML = `
        <div id="${alertId}" class="alert ${alertClass} alert-dismissible fade show shadow" role="alert">
            <div class="d-flex align-items-center">
                <i class="fas ${this.getAlertIcon(type)} me-2"></i>
                <div class="flex-grow-1">${message}</div>
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        </div>
    `;

    // Add the alert
    alertContainer.innerHTML = alertHTML;

    setTimeout(() => {
      const alert = document.getElementById(alertId);
      if (alert) {
        // Add fade out animation
        alert.classList.remove("show");
        alert.classList.add("fade");
        setTimeout(() => {
          if (alert.parentNode) {
            alert.remove();
          }
        }, 150);
      }
    }, 5000);
  },

  // Get icon for alert type
  getAlertIcon(type) {
    const icons = {
      success: "fa-check-circle",
      error: "fa-exclamation-circle",
      info: "fa-info-circle",
      warning: "fa-exclamation-triangle",
    };
    return icons[type] || "fa-info-circle";
  },
  // Format date
  formatDate(dateString) {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  },

  // Format date with time
  formatDateTime(dateString) {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  },

  // Show loading state
  setLoading(button, isLoading) {
    if (!button) return;

    const spinner = button.querySelector(".spinner-border");
    const buttonText = button.querySelector(".button-text");

    if (isLoading) {
      button.disabled = true;
      if (spinner) spinner.classList.remove("d-none");
      if (buttonText) buttonText.textContent = "Loading...";
    } else {
      button.disabled = false;
      if (spinner) spinner.classList.add("d-none");
      if (buttonText)
        buttonText.textContent =
          button.getAttribute("data-original-text") || "Submit";
    }
  },

  // Validate email
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Check if user is logged in
  isLoggedIn() {
    return localStorage.getItem("token") !== null;
  },

  // Get user info from localStorage
  getUserInfo() {
    const userInfo = localStorage.getItem("userInfo");
    return userInfo ? JSON.parse(userInfo) : null;
  },

  // Update navigation based on auth status
  updateNavigation() {
    const loginBtn = document.getElementById("loginBtn");
    const registerBtn = document.getElementById("registerBtn");
    const userMenu = document.getElementById("userMenu");
    const userName = document.getElementById("userName");

    if (this.isLoggedIn()) {
      const userInfo = this.getUserInfo();
      if (loginBtn) loginBtn.style.display = "none";
      if (registerBtn) registerBtn.style.display = "none";
      if (userMenu) userMenu.style.display = "block";
      if (userName && userInfo) {
        userName.textContent = `${userInfo.first_name} ${userInfo.last_name}`;
      }
    } else {
      if (loginBtn) loginBtn.style.display = "block";
      if (registerBtn) registerBtn.style.display = "block";
      if (userMenu) userMenu.style.display = "none";
    }
  },

  // Debounce function for search
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Get API base URL
  getApiBaseUrl() {
    if (
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      return "https://your-domain.com/api";
    }
    return "http://localhost:3000/api";
  },

  // Test backend connection
  async testBackendConnection() {
    try {
      const response = await fetch(`${this.getApiBaseUrl()}/health`);
      const data = await response.json();

      if (data.success) {
        console.log(" Backend connection successful");
        return true;
      } else {
        console.error(" Backend health check failed");
        return false;
      }
    } catch (error) {
      console.error(" Backend connection failed:", error);
      return false;
    }
  },
};

document.addEventListener("DOMContentLoaded", function () {
  Utils.updateNavigation();
});

window.Utils = Utils;
