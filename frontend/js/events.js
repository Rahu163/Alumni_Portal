// Events Management
class EventsManager {
  constructor() {
    this.apiService = apiService;
    this.currentPage = 1;
    this.hasMore = true;
    this.filters = {
      search: "",
      type: "",
      sort: "date_asc",
    };
    this.init();
  }

  init() {
    this.bindEvents();
    this.checkAdminAccess();
    this.loadEvents();
  }

  bindEvents() {
    // Search input with debounce
    const searchInput = document.getElementById("searchEvents");
    if (searchInput) {
      searchInput.addEventListener(
        "input",
        Utils.debounce((e) => {
          this.filters.search = e.target.value;
          this.resetAndLoadEvents();
        }, 300)
      );
    }

    // Type filter
    const typeFilter = document.getElementById("eventTypeFilter");
    if (typeFilter) {
      typeFilter.addEventListener("change", (e) => {
        this.filters.type = e.target.value;
        this.resetAndLoadEvents();
      });
    }

    // Sort filter
    const sortFilter = document.getElementById("eventSort");
    if (sortFilter) {
      sortFilter.addEventListener("change", (e) => {
        this.filters.sort = e.target.value;
        this.resetAndLoadEvents();
      });
    }

    // Load more button
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => this.loadMoreEvents());
    }

    // Create event modal
    const createEventBtn = document.getElementById("createEventBtn");
    if (createEventBtn) {
      createEventBtn.addEventListener("click", () =>
        this.showCreateEventModal()
      );
    }

    // Create event form
    const createEventForm = document.getElementById("createEventForm");
    if (createEventForm) {
      createEventForm.addEventListener("submit", (e) =>
        this.handleCreateEvent(e)
      );
    }

    // Event delegation for dynamic buttons
    document.addEventListener("click", (e) => {
      // Handle register button clicks
      if (e.target.classList.contains("register-event-btn")) {
        const eventId = e.target.getAttribute("data-event-id");
        this.handleEventRegistration(eventId, e.target);
        return;
      }

      // Handle clicks on child elements inside register buttons
      if (e.target.closest(".register-event-btn")) {
        const button = e.target.closest(".register-event-btn");
        const eventId = button.getAttribute("data-event-id");
        this.handleEventRegistration(eventId, button);
        return;
      }

      // Handle view details button clicks
      if (e.target.classList.contains("view-event-btn")) {
        const eventId = e.target.getAttribute("data-event-id");
        this.viewEventDetails(eventId);
        return;
      }

      // Handle clicks on child elements inside view buttons
      if (e.target.closest(".view-event-btn")) {
        const button = e.target.closest(".view-event-btn");
        const eventId = button.getAttribute("data-event-id");
        this.viewEventDetails(eventId);
        return;
      }

      // Handle delete event button clicks
      if (e.target.classList.contains("delete-event-btn")) {
        const eventId = e.target.getAttribute("data-event-id");
        this.handleDeleteEvent(eventId, e.target);
        return;
      }

      // Handle clicks on child elements inside delete buttons
      if (e.target.closest(".delete-event-btn")) {
        const button = e.target.closest(".delete-event-btn");
        const eventId = button.getAttribute("data-event-id");
        this.handleDeleteEvent(eventId, button);
        return;
      }
    });
  }

  // Handle event registration
  async handleEventRegistration(eventId, button) {
    if (!eventId) {
      Utils.showAlert("Event ID is missing", "error");
      return;
    }

    if (!button) return;

    try {
      // Show loading state
      const originalText = button.innerHTML;
      button.innerHTML =
        '<i class="fas fa-spinner fa-spin me-1"></i>Registering...';
      button.disabled = true;
      button.classList.add("disabled");

      const response = await this.apiService.registerForEvent(eventId);

      if (response && response.success) {
        Utils.showAlert("Successfully registered for the event!", "success");

        // Update button to show registered state
        button.innerHTML = '<i class="fas fa-check me-1"></i>Registered';
        button.classList.remove(
          "btn-primary",
          "register-event-btn",
          "disabled"
        );
        button.classList.add("btn-success");
        button.disabled = true;

        // Refresh events to update counts and registration status
        setTimeout(() => {
          this.loadEvents();
        }, 1000);
      } else {
        throw new Error(response?.message || "Registration failed");
      }
    } catch (error) {
      // Reset button state
      button.innerHTML = "Register";
      button.disabled = false;
      button.classList.remove("disabled");

      let errorMessage = "Failed to register for event";

      if (error.message.includes("Already registered")) {
        errorMessage = "You are already registered for this event";
        // Update button to show registered state
        button.innerHTML = '<i class="fas fa-check me-1"></i>Registered';
        button.classList.remove("btn-primary", "register-event-btn");
        button.classList.add("btn-success");
        button.disabled = true;
      } else if (error.message.includes("Event not found")) {
        errorMessage = "Event not found";
      } else if (
        error.message.includes("401") ||
        error.message.includes("token")
      ) {
        errorMessage = "Please login again";
        this.handleAuthError();
      } else {
        errorMessage = error.message || "Failed to register for event";
      }

      Utils.showAlert(errorMessage, "error");
    }
  }

  viewEventDetails(eventId) {
    if (!eventId) {
      Utils.showAlert("Event ID is missing", "error");
      return;
    }

    // Validate eventId is a number
    if (isNaN(parseInt(eventId))) {
      Utils.showAlert("Invalid event ID", "error");
      return;
    }

    window.location.href = `event-detail.html?id=${encodeURIComponent(
      eventId
    )}`;
  }

  checkAdminAccess() {
    const userInfo = Utils.getUserInfo();
    const createEventBtn = document.getElementById("createEventBtn");

    // Check for both boolean true and numeric 1
    const isAdmin =
      userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);

    if (createEventBtn && isAdmin) {
      createEventBtn.style.display = "block";
    } else if (createEventBtn) {
      createEventBtn.style.display = "none";
    }
  }

  resetAndLoadEvents() {
    this.currentPage = 1;
    this.hasMore = true;
    this.loadEvents();
  }

  async loadEvents() {
    try {
      const container = document.getElementById("eventsContainer");
      if (!container) return;

      if (this.currentPage === 1) {
        container.innerHTML =
          '<div class="col-12 text-center py-5"><div class="spinner"></div><p>Loading events...</p></div>';
      }

      // Try to get all events first, if that fails, get upcoming events
      let response;
      try {
        response = await this.apiService.getAllEvents();
      } catch (error) {
        // If getAllEvents fails, try getUpcomingEvents
        response = await this.apiService.getUpcomingEvents(
          50,
          this.currentPage
        );
      }

      this.displayEvents(response.events || []);
      this.updateLoadMoreButton(response.events?.length || 0);
    } catch (error) {
      console.error("Error loading events:", error);
      Utils.showAlert("Failed to load events", "error");
    }
  }

  async loadMoreEvents() {
    this.currentPage++;
    await this.loadEvents();
  }

  displayEvents(events) {
    const container = document.getElementById("eventsContainer");
    if (!container) return;

    if (this.currentPage === 1) {
      container.innerHTML = "";
    }

    if (!events || events.length === 0) {
      if (this.currentPage === 1) {
        container.innerHTML = `
                    <div class="col-12">
                        <div class="empty-state">
                            <i class="fas fa-calendar-times fa-3x mb-3"></i>
                            <h4>No Events Found</h4>
                            <p class="text-muted">There are no upcoming events matching your criteria.</p>
                        </div>
                    </div>
                `;
      }
      return;
    }

    const eventsHTML = events
      .map((event) => this.createEventCard(event))
      .join("");

    if (this.currentPage === 1) {
      container.innerHTML = eventsHTML;
    } else {
      container.innerHTML += eventsHTML;
    }
  }

  createEventCard(event) {
    const isRegistered = event.is_registered || false;
    const registeredCount = event.registered_count || 0;

    // Check if current user is admin
    const userInfo = Utils.getUserInfo();
    const isAdmin =
      userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);

    return `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card event-card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="badge bg-primary">${
                              event.event_type
                            }</span>
                            <div class="d-flex align-items-center">
                                <small class="text-muted me-2">${registeredCount} registered</small>
                                ${
                                  isAdmin
                                    ? `
                                    <button class="btn btn-outline-danger btn-sm delete-event-btn ms-2" 
                                            data-event-id="${event.id}"
                                            title="Delete Event">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                `
                                    : ""
                                }
                            </div>
                        </div>
                        
                        <h5 class="card-title">${event.title}</h5>
                        <p class="card-text text-muted">${
                          event.description?.substring(0, 100) ||
                          "No description available"
                        }...</p>
                        
                        <div class="event-details mb-3">
                            <div class="mb-2">
                                <i class="fas fa-calendar me-2 text-primary"></i>
                                <small>${Utils.formatDateTime(
                                  event.event_date
                                )}</small>
                            </div>
                            <div>
                                <i class="fas fa-map-marker-alt me-2 text-primary"></i>
                                <small>${event.location}</small>
                            </div>
                        </div>
                        
                        <div class="d-flex gap-2">
                            <button class="btn btn-outline-primary btn-sm flex-fill view-event-btn" 
                                    data-event-id="${event.id}">
                                View Details
                            </button>
                            ${
                              isRegistered
                                ? `<button class="btn btn-success btn-sm flex-fill" disabled>
                                    <i class="fas fa-check me-1"></i>Registered
                                </button>`
                                : `<button class="btn btn-primary btn-sm flex-fill register-event-btn" 
                                         data-event-id="${event.id}">
                                    Register
                                </button>`
                            }
                        </div>
                    </div>
                </div>
            </div>
        `;
  }

  updateLoadMoreButton(eventsCount) {
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (!loadMoreBtn) return;

    this.hasMore = eventsCount === 12;
    loadMoreBtn.style.display = this.hasMore ? "block" : "none";
  }

  showCreateEventModal() {
    const modal = new bootstrap.Modal(
      document.getElementById("createEventModal")
    );
    modal.show();
  }

  async handleCreateEvent(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const eventData = {
      title: formData.get("title"),
      description: formData.get("description"),
      event_date: formData.get("event_date"),
      location: formData.get("location"),
      event_type: formData.get("event_type"),
      school_id: 1,
    };

    const submitBtn = e.target.querySelector('button[type="submit"]');

    try {
      Utils.setLoading(submitBtn, true);

      await this.apiService.createEvent(eventData);

      Utils.showAlert("Event created successfully!", "success");

      // Close modal and refresh events
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("createEventModal")
      );
      modal.hide();

      this.resetAndLoadEvents();
    } catch (error) {
      console.error("Create event error:", error);
      Utils.showAlert(error.message || "Failed to create event", "error");
    } finally {
      Utils.setLoading(submitBtn, false);
    }
  }

  // Handle event deletion for admin users
  async handleDeleteEvent(eventId, button) {
    if (!eventId) {
      Utils.showAlert("Event ID is missing", "error");
      return;
    }

    // Double-check admin access
    const userInfo = Utils.getUserInfo();
    const isAdmin =
      userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);

    if (!isAdmin) {
      Utils.showAlert("You do not have permission to delete events", "error");
      return;
    }

    // Confirm deletion
    const eventTitle =
      button.closest(".event-card")?.querySelector(".card-title")
        ?.textContent || "this event";

    if (
      !confirm(
        `Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      // Show loading state on delete button
      if (button) {
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        button.disabled = true;
        button.classList.add("disabled");
      }

      const response = await this.apiService.deleteEvent(eventId);

      if (response && response.success) {
        Utils.showAlert("Event deleted successfully!", "success");

        // Remove the event card from DOM with animation
        const eventCard = button.closest(".col-lg-4");
        if (eventCard) {
          eventCard.style.opacity = "0.5";
          eventCard.style.transition = "all 0.3s ease";
          setTimeout(() => {
            eventCard.remove();

            // Check if we need to show empty state
            const remainingEvents =
              document.querySelectorAll(".event-card").length;
            if (remainingEvents === 0) {
              this.showEmptyState();
            }
          }, 300);
        } else {
          // If DOM removal fails, refresh the events list
          this.loadEvents();
        }
      } else {
        throw new Error(response?.message || "Event deletion failed");
      }
    } catch (error) {
      // Reset button state
      if (button) {
        button.innerHTML = '<i class="fas fa-trash"></i>';
        button.disabled = false;
        button.classList.remove("disabled");
      }

      let errorMessage = "Failed to delete event";

      if (error.message.includes("401") || error.message.includes("token")) {
        errorMessage = "Please login again";
        this.handleAuthError();
      } else if (
        error.message.includes("404") ||
        error.message.includes("not found")
      ) {
        errorMessage = "Event not found";
      } else if (
        error.message.includes("403") ||
        error.message.includes("permission")
      ) {
        errorMessage = "You do not have permission to delete events";
      } else {
        errorMessage = error.message || "Failed to delete event";
      }

      Utils.showAlert(errorMessage, "error");
    }
  }

  // Helper method to show empty state
  showEmptyState() {
    const container = document.getElementById("eventsContainer");
    if (!container) return;

    container.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <i class="fas fa-calendar-times fa-3x mb-3"></i>
                    <h4>No Events Found</h4>
                    <p class="text-muted">There are no upcoming events.</p>
                    ${
                      Utils.getUserInfo()?.is_admin
                        ? `
                        <button class="btn btn-primary mt-2" id="createEventBtn">
                            <i class="fas fa-plus me-2"></i>Create Your First Event
                        </button>
                    `
                        : ""
                    }
                </div>
            </div>
        `;

    // Re-bind create event button if it exists
    const createEventBtn = document.getElementById("createEventBtn");
    if (createEventBtn) {
      createEventBtn.addEventListener("click", () =>
        this.showCreateEventModal()
      );
    }
  }

  handleAuthError() {
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
    window.location.href = "login.html";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  new EventsManager();
});
