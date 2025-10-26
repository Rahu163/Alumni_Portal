// Profile Management
class ProfileManager {
  constructor() {
    this.apiService = apiService;
    this.init();
  }

  async init() {
    await this.loadProfileData();
    this.bindEvents();
    this.checkAdminAccess();
    this.loadRegistrations();
    console.log(" Testing profile functionality...");
    this.testProfileUpdate();
    this.testPasswordChange();
  }

  bindEvents() {
    // Profile form
    const profileForm = document.getElementById("profileForm");
    if (profileForm) {
      profileForm.addEventListener("submit", (e) =>
        this.handleProfileUpdate(e)
      );
    }

    // Password form
    const passwordForm = document.getElementById("passwordForm");
    if (passwordForm) {
      passwordForm.addEventListener("submit", (e) =>
        this.handlePasswordChange(e)
      );
    }
    const tabLinks = document.querySelectorAll('[data-bs-toggle="list"]');
    tabLinks.forEach((link) => {
      link.addEventListener("show.bs.tab", (e) => {
        if (e.target.getAttribute("href") === "#my-registrations") {
          this.loadRegistrations();
        }
      });
    });
  }

  checkAdminAccess() {
    const userInfo = Utils.getUserInfo();
    const adminLink = document.getElementById("adminLink");

    const isAdmin =
      userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);

    if (adminLink && isAdmin) {
      adminLink.style.display = "block";
    }
  }

  async loadProfileData() {
    try {
      const userInfo = Utils.getUserInfo();
      if (userInfo) {
        this.populateProfileForm(userInfo);
        this.updateProfileDisplay(userInfo);
      }

      // Load fresh data from API
      const response = await this.apiService.getProfile();
      this.populateProfileForm(response.user);
      this.updateProfileDisplay(response.user);
    } catch (error) {
      console.error("Error loading profile:", error);
      Utils.showAlert("Failed to load profile data", "error");
    }
  }

  populateProfileForm(userData) {
    const form = document.getElementById("profileForm");
    if (!form) return;

    const fields = [
      "first_name",
      "last_name",
      "phone",
      "current_position",
      "company",
      "bio",
    ];
    fields.forEach((field) => {
      const input = form.querySelector(`[name="${field}"]`);
      if (input && userData[field]) {
        input.value = userData[field];
      }
    });

    // Set readonly fields
    const emailField = document.getElementById("profileEmail");
    if (emailField) emailField.value = userData.email || "";

    const graduationField = document.getElementById(
      "profileGraduationYearInput"
    );
    if (graduationField) graduationField.value = userData.graduation_year || "";

    const schoolField = document.getElementById("profileSchool");
    if (schoolField)
      schoolField.value =
        userData.school_name || "Sri Indu College of Eng & Tech";
  }

  updateProfileDisplay(userData) {
    // Update avatar
    const avatarInitials = document.getElementById("avatarInitials");
    if (avatarInitials && userData.first_name && userData.last_name) {
      avatarInitials.textContent =
        `${userData.first_name[0]}${userData.last_name[0]}`.toUpperCase();
    }

    // Update profile info
    const profileName = document.getElementById("profileName");
    if (profileName) {
      profileName.textContent = `${userData.first_name} ${userData.last_name}`;
    }

    const profilePosition = document.getElementById("profilePosition");
    if (profilePosition) {
      profilePosition.textContent =
        userData.current_position || "Not specified";
    }

    const profileCompany = document.getElementById("profileCompany");
    if (profileCompany) {
      profileCompany.textContent = userData.company || "Not specified";
    }

    const profileGraduationYear = document.getElementById(
      "profileGraduationYear"
    );
    if (profileGraduationYear) {
      profileGraduationYear.textContent =
        userData.graduation_year || "Not specified";
    }
  }

  async handleProfileUpdate(e) {
    e.preventDefault();
    console.log(" Profile update started...");

    const formData = new FormData(e.target);
    const profileData = {
      first_name: formData.get("first_name"),
      last_name: formData.get("last_name"),
      phone: formData.get("phone"),
      current_position: formData.get("current_position"),
      company: formData.get("company"),
      bio: formData.get("bio"),
    };

    console.log("Profile data to update:", profileData);

    const submitBtn = e.target.querySelector('button[type="submit"]');

    try {
      Utils.setLoading(submitBtn, true);
      console.log(" Making API call to update profile...");

      // Check if API service
      if (!this.apiService) {
        throw new Error("API service not available");
      }

      if (!this.apiService.updateProfile) {
        throw new Error("updateProfile method not available");
      }

      console.log("Token exists:", !!localStorage.getItem("token"));
      console.log("Current user info:", Utils.getUserInfo());

      const response = await this.apiService.updateProfile(profileData);
      console.log(" Profile update API response:", response);

      // Show SUCCESS alert with green color
      Utils.showAlert("Profile updated successfully!", "success");

      // Update local storage and display
      const userInfo = Utils.getUserInfo();
      const updatedUserInfo = { ...userInfo, ...profileData };
      console.log(" Updated user info for storage:", updatedUserInfo);

      localStorage.setItem("userInfo", JSON.stringify(updatedUserInfo));

      this.updateProfileDisplay(updatedUserInfo);
      Utils.updateNavigation();
    } catch (error) {
      console.error(" Profile update error:", error);
      console.error("Error details:", {
        message: error.message,
        name: error.name,
        stack: error.stack,
      });

      let errorMessage = "Failed to update profile";

      if (error.message.includes("401") || error.message.includes("token")) {
        errorMessage = "Please login again";
        this.handleAuthError();
      } else if (
        error.message.includes("Network") ||
        error.message.includes("fetch")
      ) {
        errorMessage = "Network error - please check your connection";
      } else {
        errorMessage = error.message || "Failed to update profile";
      }

      Utils.showAlert(errorMessage, "error");
    } finally {
      Utils.setLoading(submitBtn, false);
      console.log("Profile update process completed");
    }
  }

  async handlePasswordChange(e) {
    e.preventDefault();
    console.log("Password change started...");

    const formData = new FormData(e.target);
    const passwordData = {
      current_password: formData.get("current_password"),
      new_password: formData.get("new_password"),
      confirm_password: formData.get("confirm_password"),
    };

    console.log(" Password data collected:", {
      hasCurrentPassword: !!passwordData.current_password,
      hasNewPassword: !!passwordData.new_password,
      hasConfirmPassword: !!passwordData.confirm_password,
    });

    const submitBtn = e.target.querySelector('button[type="submit"]');

    // Validation
    console.log("Validating passwords...");
    if (passwordData.new_password !== passwordData.confirm_password) {
      console.error(" Password confirmation mismatch");
      Utils.showAlert("New password and confirmation do not match", "error");
      return;
    }

    if (passwordData.new_password.length < 6) {
      console.error(" Password too short");
      Utils.showAlert(
        "New password must be at least 6 characters long",
        "error"
      );
      return;
    }

    if (!passwordData.current_password) {
      console.error("Current password missing");
      Utils.showAlert("Please enter your current password", "error");
      return;
    }

    console.log(" Password validation passed");

    try {
      Utils.setLoading(submitBtn, true);
      console.log(" Making API call to change password...");

      // Check if API service and method exist
      if (!this.apiService) {
        throw new Error("API service not available");
      }

      if (!this.apiService.changePassword) {
        throw new Error("changePassword method not available");
      }

      console.log("Token exists:", !!localStorage.getItem("token"));
      console.log(" Current user info:", Utils.getUserInfo());

      let apiPayload;

      apiPayload = {
        currentPassword: passwordData.current_password,
        newPassword: passwordData.new_password,
        confirmPassword: passwordData.confirm_password,
      };

      console.log(" API payload (Format 1):", apiPayload);

      const response = await this.apiService.changePassword(apiPayload);
      console.log(" Password change API response:", response);

      Utils.showAlert("Password changed successfully!", "success");
      e.target.reset();
      console.log(" Password form reset");
    } catch (error) {
      console.error("Password change error:", error);

      if (error.message.includes("required") || error.message.includes("400")) {
        console.log("Trying alternative payload formats...");
        await this.tryAlternativePasswordFormats(passwordData, submitBtn, e);
        return;
      }

      this.handlePasswordError(error);
    } finally {
      Utils.setLoading(submitBtn, false);
      console.log("Password change process completed");
    }
  }

  async tryAlternativePasswordFormats(passwordData, submitBtn, e) {
    const formats = [
      {
        currentPassword: passwordData.current_password,
        newPassword: passwordData.new_password,
      },

      {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
        confirm_password: passwordData.confirm_password,
      },

      {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
      },

      {
        old_password: passwordData.current_password,
        password: passwordData.new_password,
        password_confirmation: passwordData.confirm_password,
      },
    ];

    for (let i = 0; i < formats.length; i++) {
      try {
        console.log(` Trying payload format ${i + 1}:`, formats[i]);

        const response = await this.apiService.changePassword(formats[i]);
        console.log(
          ` Password change successful with format ${i + 1}:`,
          response
        );

        Utils.showAlert("Password changed successfully!", "success");
        e.target.reset();
        return;
      } catch (formatError) {
        console.log(` Format ${i + 1} failed:`, formatError.message);

        // If this is the last format, show the error
        if (i === formats.length - 1) {
          this.handlePasswordError(formatError);
        }
      }
    }
  }

  handlePasswordError(error) {
    console.error(" Password change error:", error);
    console.error(" Error details:", {
      message: error.message,
      name: error.name,
      stack: error.stack,
    });

    let errorMessage = "Failed to change password";

    if (error.message.includes("401") || error.message.includes("token")) {
      errorMessage = "Please login again";
      this.handleAuthError();
    } else if (
      error.message.includes("Network") ||
      error.message.includes("fetch")
    ) {
      errorMessage = "Network error - please check your connection";
    } else if (
      error.message.includes("current password") ||
      error.message.includes("Current password") ||
      error.message.includes("incorrect")
    ) {
      errorMessage = "Current password is incorrect";
    } else if (error.message.includes("required")) {
      errorMessage = "Please fill in all password fields";
    } else {
      errorMessage = error.message || "Failed to change password";
    }

    Utils.showAlert(errorMessage, "error");
  }

  handleAuthError() {
    console.log(" Auth error - redirecting to login");
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
  }

  testProfileUpdate() {
    console.log(
      " Profile update method available:",
      !!this.apiService.updateProfile
    );
  }

  testPasswordChange() {
    console.log(
      "🧪ssword change method available:",
      !!this.apiService.changePassword
    );
  }

  async loadRegistrations() {
    try {
      const response = await this.apiService.getMyRegistrations();
      this.displayRegistrations(response.registrations || []);
    } catch (error) {
      console.error("Error loading registrations:", error);
      Utils.showAlert("Failed to load registrations", "error");
    }
  }

  displayRegistrations(registrations) {
    const container = document.getElementById("registrationsList");

    if (!registrations || registrations.length === 0) {
      container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times fa-2x mb-3"></i>
                    <h5>No Registrations</h5>
                    <p class="text-muted">You haven't registered for any events yet.</p>
                    <a href="events.html" class="btn btn-primary mt-2">Browse Events</a>
                </div>
            `;
      return;
    }

    const registrationsHTML = registrations
      .map(
        (registration) => `
            <div class="registration-item border-bottom pb-3 mb-3">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${registration.title}</h6>
                        <p class="text-muted small mb-2">${registration.description?.substring(
                          0,
                          100
                        )}...</p>
                        <div class="d-flex gap-4 text-muted small">
                            <div>
                                <i class="fas fa-calendar me-1"></i>
                                ${Utils.formatDateTime(registration.event_date)}
                            </div>
                            <div>
                                <i class="fas fa-map-marker-alt me-1"></i>
                                ${registration.location}
                            </div>
                            <div>
                                <i class="fas fa-tag me-1"></i>
                                ${registration.event_type}
                            </div>
                        </div>
                    </div>
                    <div class="text-end">
                        <span class="badge bg-success">Registered</span>
                        <div class="mt-2">
                            <button class="btn btn-outline-danger btn-sm cancel-registration-btn" 
                                    data-event-id="${registration.event_id}">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `
      )
      .join("");

    container.innerHTML = registrationsHTML;

    // Add event listeners to cancel buttons
    const cancelButtons = container.querySelectorAll(
      ".cancel-registration-btn"
    );
    cancelButtons.forEach((button) => {
      button.addEventListener("click", (e) => {
        const eventId = e.target.getAttribute("data-event-id");
        this.handleCancelRegistration(eventId);
      });
    });
  }

  async handleCancelRegistration(eventId) {
    if (!confirm("Are you sure you want to cancel this registration?")) {
      return;
    }

    try {
      await this.apiService.cancelRegistration(eventId);
      Utils.showAlert("Registration cancelled successfully!", "success");
      this.loadRegistrations();
    } catch (error) {
      Utils.showAlert(
        error.message || "Failed to cancel registration",
        "error"
      );
    }
  }
}

document.addEventListener("DOMContentLoaded", function () {
  new ProfileManager();
});
