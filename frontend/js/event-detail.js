// Event Detail Management
class EventDetail {
  constructor() {
    this.apiService = apiService;
    this.eventId = this.getEventIdFromURL();
    this.eventData = null;
    console.log("EventDetail initialized with ID:", this.eventId);
    console.log(" API Service available:", !!this.apiService);
    console.log(
      "getEventById method available:",
      !!(this.apiService && this.apiService.getEventById)
    );
    this.init();
  }

  getEventIdFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");
    console.log("URL Parameters:", { id, fullURL: window.location.href });
    return id;
  }

  async init() {
    console.log("Initializing EventDetail...");

    if (!this.eventId) {
      console.error("No event ID found in URL");
      Utils.showAlert("Event ID not found in URL", "error");
      this.showErrorState("Event ID not found in URL");
      return;
    }

    console.log("Loading event details for ID:", this.eventId);

    console.log(" TEST: Trying with mock data first...");
    await this.loadEventDetailsWithMock();

    console.log(" Now trying real API...");
    await this.loadEventDetails();

    this.bindEvents();
    this.checkAdminAccess();
    this.loadSimilarEvents();
  }

  async loadEventDetailsWithMock() {
    console.log(" TEST: Loading mock event data...");

    // Create mock data
    this.eventData = {
      id: this.eventId,
      title: "Annual Alumni Reunion 2024",
      description:
        "Join us for our annual alumni reunion event! This is a great opportunity to reconnect with old friends, network with fellow alumni, and share memories from your college days. Food and drinks will be provided. We will have guest speakers, campus tours, and plenty of time for networking.",
      event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      location: "College Main Auditorium, Sri Indu College",
      event_type: "reunion",
      registered_count: 47,
      is_registered: false,
      created_at: new Date().toISOString(),
    };

    console.log(" Mock event data created:", this.eventData);
    this.displayEventDetails();
    Utils.showAlert("Using demo data for testing", "info");
  }

  async loadEventDetails() {
    try {
      console.log(" Making API call to get event details...");

      // Check if API service exists
      if (!this.apiService || !this.apiService.getEventById) {
        throw new Error("API service not available");
      }

      // Check authentication
      const token = localStorage.getItem("token");
      console.log(" Token exists:", !!token);
      if (!token) {
        throw new Error("Please login to view event details");
      }

      console.log("Making API call with token...");
      console.log(" API Service baseURL:", this.apiService.baseURL);

      const response = await this.apiService.getEventById(this.eventId);
      console.log("API Response received:", response);

      if (!response) {
        throw new Error("No response from server");
      }

      if (!response.event) {
        throw new Error(
          "No event data received from API - response: " +
            JSON.stringify(response)
        );
      }

      this.eventData = response.event;
      console.log(" Real event data received:", this.eventData);
      this.displayEventDetails();
      Utils.showAlert("Event data loaded successfully!", "success");
    } catch (error) {
      console.error("Error loading event details:", error);

      let errorMessage = "Failed to load event details";

      if (
        error.message.includes("401") ||
        error.message.includes("Authentication")
      ) {
        errorMessage = "Please login again to view event details";
        this.handleAuthError();
      } else if (
        error.message.includes("404") ||
        error.message.includes("not found")
      ) {
        errorMessage = `Event with ID ${this.eventId} not found. The event may have been removed or the API endpoint doesn't exist.`;

        this.createDemoEventData();
        Utils.showAlert("Showing demo event data", "info");
      } else if (
        error.message.includes("Network") ||
        error.message.includes("Failed to fetch")
      ) {
        errorMessage = "Network error - please check your connection";
        this.createDemoEventData();
      } else {
        errorMessage = error.message || "Failed to load event details";
        this.createDemoEventData();
      }

      Utils.showAlert(errorMessage, "error");
    }
  }

  createDemoEventData() {
    console.log(" Creating demo event data for ID:", this.eventId);

    const eventTypes = [
      "reunion",
      "networking",
      "workshop",
      "seminar",
      "conference",
      "sports",
    ];
    const locations = [
      "College Main Auditorium",
      "Alumni Center",
      "Sports Complex",
      "Conference Hall",
      "Online Event",
    ];

    const eventIdNum = parseInt(this.eventId) || 1;
    const eventType = eventTypes[eventIdNum % eventTypes.length];

    const eventDate = new Date();
    eventDate.setDate(eventDate.getDate() + eventIdNum * 7);

    this.eventData = {
      id: this.eventId,
      title: `Alumni ${
        eventType.charAt(0).toUpperCase() + eventType.slice(1)
      } Event ${this.eventId}`,
      description: `Join us for this amazing ${eventType} event! This is a great opportunity to connect with fellow alumni, learn new skills, and network with professionals in your field. Don't miss this exciting gathering of Sri Indu College alumni.`,
      event_date: eventDate.toISOString(),
      location: locations[eventIdNum % locations.length],
      event_type: eventType,
      registered_count: Math.floor(Math.random() * 50) + 10, // Random count between 10-60
      is_registered: false,
      created_at: new Date().toISOString(),
    };

    console.log(" Demo event data created:", this.eventData);
    this.displayEventDetails();
  }
  showErrorState(customMessage = null) {
    console.log("Showing error state");
    document.getElementById("eventTitle").textContent = "Event Not Found";
    document.getElementById("eventTypeBadge").textContent = "Error";
    document.getElementById("eventTypeDetail").textContent = "Error";
    document.getElementById("eventDateTime").textContent = "Unable to load";
    document.getElementById("eventLocation").textContent = "Unable to load";
    document.getElementById("eventDescription").textContent =
      customMessage ||
      "Sorry, we could not load the event details. Please try again later.";
    document.getElementById("eventCreated").textContent = "Unknown";
    document.getElementById("registeredCount").textContent =
      "0 people registered";

    // Hide action buttons
    document.getElementById("registerBtn").style.display = "none";
    document.getElementById("registeredBtn").style.display = "none";
    document.getElementById("cancelBtn").style.display = "none";
  }

  displayEventDetails() {
    if (!this.eventData) {
      console.error(" No event data to display");
      return;
    }

    console.log(" Displaying event data:", this.eventData);

    try {
      // Basic info
      document.getElementById("eventTitle").textContent =
        this.eventData.title || "No Title";
      document.getElementById("eventTypeBadge").textContent =
        this.eventData.event_type || "General";
      document.getElementById("eventTypeDetail").textContent =
        this.eventData.event_type || "General";

      // Format date safely
      const eventDate = this.eventData.event_date
        ? Utils.formatDateTime(this.eventData.event_date)
        : "Date not set";
      document.getElementById("eventDateTime").textContent = eventDate;

      document.getElementById("eventLocation").textContent =
        this.eventData.location || "Location not specified";
      document.getElementById("eventDescription").textContent =
        this.eventData.description || "No description available.";

      // Format created date safely
      const createdDate = this.eventData.created_at
        ? Utils.formatDate(this.eventData.created_at)
        : "Unknown";
      document.getElementById("eventCreated").textContent = createdDate;

      const registeredCount = this.eventData.registered_count || 0;
      document.getElementById(
        "registeredCount"
      ).textContent = `${registeredCount} people registered`;

      console.log(" Event details displayed successfully");

      // Update registration button state
      this.updateRegistrationButton();
    } catch (error) {
      console.error(" Error displaying event details:", error);
      Utils.showAlert("Error displaying event details", "error");
    }
  }

  updateRegistrationButton() {
    const registerBtn = document.getElementById("registerBtn");
    const registeredBtn = document.getElementById("registeredBtn");
    const cancelBtn = document.getElementById("cancelBtn");

    if (!registerBtn || !registeredBtn || !cancelBtn) {
      console.error(" Registration buttons not found");
      return;
    }

    if (this.eventData.is_registered) {
      registerBtn.style.display = "none";
      registeredBtn.style.display = "inline-block";
      cancelBtn.style.display = "inline-block";
    } else {
      registerBtn.style.display = "inline-block";
      registeredBtn.style.display = "none";
      cancelBtn.style.display = "none";
    }
  }

  bindEvents() {
    console.log(" Binding event buttons...");

    // Register button
    const registerBtn = document.getElementById("registerBtn");
    if (registerBtn) {
      console.log("Register button found");
      registerBtn.addEventListener("click", () => this.handleRegistration());
    } else {
      console.error(" Register button not found");
    }

    // Cancel registration button
    const cancelBtn = document.getElementById("cancelBtn");
    if (cancelBtn) {
      console.log("Cancel button found");
      cancelBtn.addEventListener("click", () =>
        this.handleCancelRegistration()
      );
    } else {
      console.error(" Cancel button not found");
    }

    // Delete event button (admin)
    const deleteBtn = document.getElementById("deleteEventBtn");
    if (deleteBtn) {
      console.log("Delete button found");
      deleteBtn.addEventListener("click", () => this.handleDeleteEvent());
    } else {
      console.log(" Delete button not found (normal for non-admin)");
    }
  }

  checkAdminAccess() {
    const userInfo = Utils.getUserInfo();
    const adminControls = document.getElementById("adminControls");

    console.log("User info:", userInfo);

    const isAdmin =
      userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);
    console.log("Is admin:", isAdmin);

    if (adminControls && isAdmin) {
      adminControls.style.display = "block";
      console.log(" Admin controls shown");
    } else {
      console.log("Admin controls hidden");
    }
  }

  async handleRegistration() {
    try {
      console.log("Handling registration for event:", this.eventId);
      const registerBtn = document.getElementById("registerBtn");
      Utils.setLoading(registerBtn, true);

      await this.apiService.registerForEvent(this.eventId);

      Utils.showAlert("Successfully registered for the event!", "success");

      // Update UI
      this.eventData.is_registered = true;
      this.eventData.registered_count =
        (this.eventData.registered_count || 0) + 1;
      this.updateRegistrationButton();
      document.getElementById(
        "registeredCount"
      ).textContent = `${this.eventData.registered_count} people registered`;
    } catch (error) {
      console.error("Registration error:", error);
      Utils.showAlert(error.message || "Failed to register for event", "error");
    } finally {
      const registerBtn = document.getElementById("registerBtn");
      Utils.setLoading(registerBtn, false);
    }
  }

  async handleCancelRegistration() {
    if (!confirm("Are you sure you want to cancel your registration?")) {
      return;
    }

    try {
      const cancelBtn = document.getElementById("cancelBtn");
      Utils.setLoading(cancelBtn, true);

      await this.apiService.cancelRegistration(this.eventId);

      Utils.showAlert("Registration cancelled successfully!", "success");

      // Update UI
      this.eventData.is_registered = false;
      this.eventData.registered_count = Math.max(
        0,
        (this.eventData.registered_count || 1) - 1
      );
      this.updateRegistrationButton();
      document.getElementById(
        "registeredCount"
      ).textContent = `${this.eventData.registered_count} people registered`;
    } catch (error) {
      Utils.showAlert(
        error.message || "Failed to cancel registration",
        "error"
      );
    } finally {
      const cancelBtn = document.getElementById("cancelBtn");
      Utils.setLoading(cancelBtn, false);
    }
  }

  async handleDeleteEvent() {
    if (
      !confirm(
        "Are you sure you want to delete this event? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await this.apiService.deleteEvent(this.eventId);
      Utils.showAlert("Event deleted successfully!", "success");

      // Redirect to events page
      setTimeout(() => {
        window.location.href = "events.html";
      }, 1000);
    } catch (error) {
      Utils.showAlert(error.message || "Failed to delete event", "error");
    }
  }

  async loadSimilarEvents() {
    try {
      console.log(" Loading similar events...");
      const response = await this.apiService.getUpcomingEvents(3, 1);
      this.displaySimilarEvents(response.events || []);
    } catch (error) {
      console.error("Error loading similar events:", error);
    }
  }

  displaySimilarEvents(events) {
    const container = document.getElementById("similarEvents");

    if (!container) {
      console.error(" similarEvents container not found");
      return;
    }

    // Filter out current event
    const similarEvents = events
      .filter((event) => event.id != this.eventId)
      .slice(0, 3);

    if (!similarEvents || similarEvents.length === 0) {
      container.innerHTML =
        '<p class="text-muted text-center">No similar events found</p>';
      return;
    }

    const eventsHTML = similarEvents
      .map(
        (event) => `
            <div class="similar-event-item mb-3 pb-3 border-bottom">
                <h6 class="mb-1">
                    <a href="event-detail.html?id=${
                      event.id
                    }" class="text-decoration-none">${event.title}</a>
                </h6>
                <div class="small text-muted">
                    <div><i class="fas fa-calendar me-1"></i>${Utils.formatDate(
                      event.event_date
                    )}</div>
                    <div><i class="fas fa-map-marker-alt me-1"></i>${
                      event.location
                    }</div>
                </div>
            </div>
        `
      )
      .join("");

    container.innerHTML = eventsHTML;
  }
}

// Add small spinner style
const style = document.createElement("style");
style.textContent = `
    .spinner.sm {
        width: 20px;
        height: 20px;
        border-width: 2px;
    }
    
    .line-height-lg {
        line-height: 1.8;
    }
    
    .similar-event-item:last-child {
        border-bottom: none !important;
        margin-bottom: 0 !important;
        padding-bottom: 0 !important;
    }
`;
document.head.appendChild(style);

console.log("Checking required DOM elements:");
console.log(" eventTitle:", document.getElementById("eventTitle"));
console.log(" eventTypeBadge:", document.getElementById("eventTypeBadge"));
console.log(" eventDateTime:", document.getElementById("eventDateTime"));
console.log(" eventLocation:", document.getElementById("eventLocation"));
console.log(" eventDescription:", document.getElementById("eventDescription"));
console.log(" registeredCount:", document.getElementById("registeredCount"));
console.log("registerBtn:", document.getElementById("registerBtn"));

// Add URL debugging
console.log("Current URL:", window.location.href);
console.log(" URL Search:", window.location.search);

const urlParams = new URLSearchParams(window.location.search);
console.log(" All URL parameters:");
for (const [key, value] of urlParams.entries()) {
  console.log(`  ${key}: ${value}`);
}

// Check if user is logged in
console.log("ser token exists:", !!localStorage.getItem("token"));
console.log(" User info:", Utils.getUserInfo());

document.addEventListener("DOMContentLoaded", function () {
  console.log("DOM Content Loaded - Initializing EventDetail");
  console.log("Utils available:", !!Utils);
  console.log("apiService available:", !!apiService);
  new EventDetail();
});
