// API Service Layer
class ApiService {
  constructor() {
    this.baseURL = Utils.getApiBaseUrl();
    this.token = localStorage.getItem("token");
    console.log(" API Base URL:", this.baseURL);
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;

    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include",
      ...options,
    };

    // Add authorization header if token exists
    if (this.token) {
      config.headers["Authorization"] = `Bearer ${this.token}`;
    }

    try {
      console.log("API Request:", {
        url,
        method: config.method || "GET",
        endpoint,
      });
      const response = await fetch(url, config);
      const data = await response.json();

      console.log("API Response:", {
        status: response.status,
        ok: response.ok,
        data,
      });

      if (!response.ok) {
        // Handle authentication errors
        if (response.status === 401) {
          this.handleAuthError();
        }
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      console.error("API Request failed:", error);
      throw error;
    }
  }

  // Handle authentication errors
  handleAuthError() {
    // Clear invalid token
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");

    // Redirect to login page if we're on a protected page
    const protectedPages = [
      "dashboard.html",
      "profile.html",
      "admin.html",
      "events.html",
      "event-detail.html",
    ];
    const currentPage = window.location.pathname.split("/").pop();

    if (protectedPages.includes(currentPage)) {
      window.location.href = "login.html";
    }
  }

  // Authentication APIs
  async login(email, password) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  // User APIs
  async getProfile() {
    return this.request("/users/profile");
  }
  async updateProfile(profileData) {
    console.log(" API: Updating profile with data:", profileData);
    return this.request("/users/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    });
  }

  async changePassword(passwordData) {
    console.log("API: Changing password...");
    console.log(" Password change payload:", passwordData);

    return this.request("/users/change-password", {
      method: "PUT",
      body: JSON.stringify(passwordData),
    });
  }

  async getAllUsers(page = 1, limit = 20) {
    return this.request(`/users?page=${page}&limit=${limit}`);
  }

  async getAlumniBySchool(schoolId, page = 1, limit = 20) {
    return this.request(
      `/users/school/${schoolId}?page=${page}&limit=${limit}`
    );
  }

  async searchUsers(query, page = 1, limit = 20) {
    return this.request(
      `/users/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
    );
  }

  // Update user by ID (admin function)
  async updateUser(userId, updateData) {
    return this.request(`/users/${userId}`, {
      method: "PUT",
      body: JSON.stringify(updateData),
    });
  }

  // Event APIs
  async getAllEvents() {
    console.log(" API: Getting all events...");
    return this.request("/events");
  }

  async getUpcomingEvents(limit = 20, page = 1) {
    console.log("API: Getting upcoming events - limit:", limit, "page:", page);
    return this.request(`/events/upcoming?limit=${limit}&page=${page}`);
  }

  //  getEventById method
  async getEventById(eventId) {
    console.log("API: Getting event by ID:", eventId);
    console.log("API Base URL:", this.baseURL);
    console.log("Full endpoint:", `/events/${eventId}`);

    try {
      const response = await this.request(`/events/${eventId}`);
      console.log("getEventById success:", response);
      return response;
    } catch (error) {
      console.error(" getEventById failed:", error);

      console.log("Trying fallback: get all events and filter...");
      try {
        const allEvents = await this.getUpcomingEvents(100, 1);
        const event = allEvents.events.find(
          (e) => e.id == eventId || e.id === eventId
        );

        if (event) {
          console.log("Found event via fallback method:", event);
          return { event };
        } else {
          throw new Error(`Event with ID ${eventId} not found in events list`);
        }
      } catch (fallbackError) {
        console.error(" Fallback also failed:", fallbackError);
        throw error;
      }
    }
  }

  async createEvent(eventData) {
    return this.request("/events/create", {
      method: "POST",
      body: JSON.stringify(eventData),
    });
  }
  async deleteEvent(eventId) {
    console.log(" API: Deleting event with ID:", eventId);
    return this.request(`/events/${eventId}`, {
      method: "DELETE",
    });
  }

  async registerForEvent(eventId) {
    return this.request(`/events/${eventId}/register`, {
      method: "POST",
    });
  }

  async cancelRegistration(eventId) {
    return this.request(`/events/${eventId}/register`, {
      method: "DELETE",
    });
  }

  // News APIs
  async getAllNews() {
    return this.request("/news");
  }

  async getLatestNews(limit = 15, page = 1) {
    return this.request(`/news/latest?limit=${limit}&page=${page}`);
  }

  async getNewsById(id) {
    return this.request(`/news/${id}`);
  }

  async createNews(newsData) {
    return this.request("/news/create", {
      method: "POST",
      body: JSON.stringify(newsData),
    });
  }

  async deleteNews(newsId) {
    return this.request(`/news/${newsId}`, {
      method: "DELETE",
    });
  }

  // Registration APIs
  async getMyRegistrations() {
    return this.request("/registrations/my-registrations");
  }

  // Utility method to get headers
  getHeaders() {
    const headers = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    return headers;
  }
}

const apiService = new ApiService();
window.apiService = apiService;
