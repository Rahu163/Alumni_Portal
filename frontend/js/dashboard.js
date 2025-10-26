// Dashboard functionality
class Dashboard {
  constructor() {
    // Check if user is logged in first
    if (!Utils.isLoggedIn()) {
      window.location.href = "login.html";
      return;
    }

    this.apiService = apiService;
    this.init();
  }

  async init() {
    await this.loadDashboardData();
    this.updateWelcomeMessage();
    this.updateNavigation();
    this.checkAdminAccess();
  }

  updateWelcomeMessage() {
    const userInfo = Utils.getUserInfo();
    const welcomeMessage = document.getElementById("welcomeMessage");

    if (welcomeMessage && userInfo) {
      welcomeMessage.textContent = `Welcome back, ${userInfo.first_name}!`;
    }
  }

  updateNavigation() {
    // Update user name in navbar
    const userName = document.getElementById("userName");
    const userInfo = Utils.getUserInfo();

    if (userName && userInfo) {
      userName.textContent = `${userInfo.first_name} ${userInfo.last_name}`;
    }
  }

  checkAdminAccess() {
    const userInfo = Utils.getUserInfo();
    const adminLink = document.getElementById("adminLink");

    console.log("User info:", userInfo);
    console.log("Is admin:", userInfo?.is_admin);
    console.log("Is admin type:", typeof userInfo?.is_admin);

    const isAdmin =
      userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);

    console.log("Final isAdmin check:", isAdmin);

    if (adminLink && isAdmin) {
      adminLink.style.display = "block";
      console.log(" Admin link shown");
    } else {
      console.log(
        " Admin link hidden - user is not admin or element not found"
      );
      if (adminLink) {
        adminLink.style.display = "none";
      }
    }
  }

  async loadDashboardData() {
    try {
      await Promise.all([
        this.loadUpcomingEvents(),
        this.loadLatestNews(),
        this.loadStats(),
      ]);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      if (error.message.includes("401") || error.message.includes("token")) {
        this.handleAuthError();
      } else {
        Utils.showAlert("Failed to load dashboard data", "error");
      }
    }
  }

  async loadUpcomingEvents() {
    try {
      const response = await this.apiService.getUpcomingEvents(5, 1);
      this.displayUpcomingEvents(response.events || response || []);

      // Update count
      const countElement = document.getElementById("upcomingEventsCount");
      if (countElement) {
        countElement.textContent =
          response.events?.length || response?.length || 0;
      }
    } catch (error) {
      console.error("Error loading events:", error);
      this.displayUpcomingEvents([]);
    }
  }

  async loadLatestNews() {
    try {
      const response = await this.apiService.getLatestNews(5, 1);
      this.displayLatestNews(response.news || response || []);

      // Update count
      const countElement = document.getElementById("latestNewsCount");
      if (countElement) {
        countElement.textContent =
          response.news?.length || response?.length || 0;
      }
    } catch (error) {
      console.error("Error loading news:", error);
      this.displayLatestNews([]);
    }
  }

  async loadStats() {
    try {
      console.log("Starting to load stats...");

      // Load alumni count
      await this.loadAlumniCount();

      // Load user registrations
      await this.loadUserRegistrations();
    } catch (error) {
      console.error("Error loading stats:", error);
      this.setDefaultCounts();
    }
  }

  async loadAlumniCount() {
    try {
      console.log("Attempting to load alumni count...");

      const alumniCountElement = document.getElementById("totalAlumniCount");
      if (!alumniCountElement) {
        console.error("totalAlumniCount element not found");
        return;
      }

      let alumniCount = 0;

      try {
        console.log("Trying getAllUsers...");
        const usersResponse = await this.apiService.getAllUsers(1, 1);
        console.log("getAllUsers response:", usersResponse);

        if (
          usersResponse &&
          usersResponse.pagination &&
          usersResponse.pagination.total
        ) {
          alumniCount = usersResponse.pagination.total;
          console.log("Using pagination total:", alumniCount);
        } else if (
          usersResponse &&
          usersResponse.users &&
          Array.isArray(usersResponse.users)
        ) {
          alumniCount = usersResponse.users.length;
          console.log("Using users array length:", alumniCount);
        } else if (usersResponse && Array.isArray(usersResponse)) {
          alumniCount = usersResponse.length;
          console.log("Using direct array length:", alumniCount);
        } else {
          console.log(
            " getAllUsers didn't return expected format, trying fallback..."
          );
          throw new Error("Unexpected response format");
        }
      } catch (usersError) {
        console.error("getAllUsers failed:", usersError);

        try {
          console.log("Trying getAlumniBySchool fallback...");
          const alumniResponse = await this.apiService.getAlumniBySchool(
            1,
            1,
            1000
          );
          console.log("getAlumniBySchool response:", alumniResponse);

          if (
            alumniResponse &&
            alumniResponse.pagination &&
            alumniResponse.pagination.total
          ) {
            alumniCount = alumniResponse.pagination.total;
            console.log(" Using alumni pagination total:", alumniCount);
          } else if (alumniResponse && Array.isArray(alumniResponse)) {
            alumniCount = alumniResponse.length;
            console.log(" Using alumni array length:", alumniCount);
          } else if (
            alumniResponse &&
            alumniResponse.users &&
            Array.isArray(alumniResponse.users)
          ) {
            alumniCount = alumniResponse.users.length;
            console.log(" Using alumni users array length:", alumniCount);
          }
        } catch (alumniError) {
          console.error("getAlumniBySchool also failed:", alumniError);

          try {
            console.log("Trying user profile as last resort...");
            const userInfo = Utils.getUserInfo();
            if (userInfo && userInfo.total_alumni_count) {
              alumniCount = userInfo.total_alumni_count;
              console.log(" Using user info alumni count:", alumniCount);
            }
          } catch (profileError) {
            console.error("User profile approach failed:", profileError);
          }
        }
      }

      // Update the UI
      alumniCountElement.textContent = alumniCount;
      console.log("Final alumni count displayed:", alumniCount);
    } catch (error) {
      console.error("All alumni count strategies failed:", error);
      const alumniCountElement = document.getElementById("totalAlumniCount");
      if (alumniCountElement) {
        alumniCountElement.textContent = "0";
        console.log(" Setting alumni count to 0 due to errors");
      }
    }
  }

  async loadUserRegistrations() {
    try {
      console.log("Loading user registrations...");
      const registrationsResponse = await this.apiService.getMyRegistrations();
      console.log("Registrations response:", registrationsResponse);

      const registrationsCountElement = document.getElementById(
        "myRegistrationsCount"
      );
      if (registrationsCountElement) {
        const registrationsCount =
          registrationsResponse.registrations?.length ||
          registrationsResponse?.length ||
          0;
        registrationsCountElement.textContent = registrationsCount;
        console.log(" Registrations count:", registrationsCount);
      }
    } catch (error) {
      console.error("Error loading registrations:", error);
      const registrationsCountElement = document.getElementById(
        "myRegistrationsCount"
      );
      if (registrationsCountElement) {
        registrationsCountElement.textContent = "0";
      }
    }
  }

  setDefaultCounts() {
    console.log("Setting default counts due to errors");
    const alumniCountElement = document.getElementById("totalAlumniCount");
    const registrationsCountElement = document.getElementById(
      "myRegistrationsCount"
    );

    if (alumniCountElement) {
      alumniCountElement.textContent = "0";
      console.log("Alumni count set to 0");
    }
    if (registrationsCountElement) {
      registrationsCountElement.textContent = "0";
      console.log("Registrations count set to 0");
    }
  }

  displayUpcomingEvents(events) {
    const container = document.getElementById("upcomingEventsList");

    if (!container) {
      console.error(" upcomingEventsList element not found");
      return;
    }

    if (!events || events.length === 0) {
      container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <p>No upcoming events</p>
                </div>
            `;
      return;
    }

    const eventsHTML = events
      .map(
        (event) => `
            <div class="event-item">
                <div class="event-title">${event.title}</div>
                <div class="event-date">
                    <i class="fas fa-calendar me-1"></i>
                    ${Utils.formatDateTime(event.event_date)}
                </div>
                <div class="event-location">
                    <i class="fas fa-map-marker-alt me-1"></i>
                    ${event.location}
                </div>
            </div>
        `
      )
      .join("");

    container.innerHTML = eventsHTML;
  }

  displayLatestNews(news) {
    const container = document.getElementById("latestNewsList");

    if (!container) {
      console.error("latestNewsList element not found");
      return;
    }

    if (!news || news.length === 0) {
      container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-newspaper"></i>
                    <p>No news articles</p>
                </div>
            `;
      return;
    }

    const newsHTML = news
      .map(
        (article) => `
            <div class="news-item">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div class="news-title">${article.title}</div>
                    <span class="news-category-badge">${
                      article.category || "General"
                    }</span>
                </div>
                <div class="news-date">
                    <i class="fas fa-clock me-1"></i>
                    ${Utils.formatDate(article.created_at)}
                </div>
            </div>
        `
      )
      .join("");

    container.innerHTML = newsHTML;
  }

  handleAuthError() {
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
    window.location.href = "login.html";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  new Dashboard();
});
