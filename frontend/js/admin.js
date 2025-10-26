// Admin Panel
class AdminPanel {
  constructor() {
    this.apiService = apiService;
    this.currentUsersPage = 1;
    this.hasMoreUsers = true;
    this.currentFilter = "all";
    this.currentSearchQuery = "";
    this.currentSort = "newest";
    this.init();
  }

  async init() {
    // Check if user is admin
    const authManager = new AuthManager();
    if (!authManager.isAdmin()) {
      window.location.href = "dashboard.html";
      return;
    }

    this.bindEvents();
    await this.loadUsers();
    this.loadAdminEvents();
    this.loadAdminNews();
    await this.loadAnalytics();
  }

  bindEvents() {
    const searchUsers = document.getElementById("searchUsers");
    if (searchUsers) {
      searchUsers.addEventListener(
        "input",
        Utils.debounce((e) => {
          this.currentSearchQuery = e.target.value;
          this.currentUsersPage = 1;
          if (this.currentSearchQuery) {
            this.searchUsers(this.currentSearchQuery);
          } else {
            this.loadUsers();
          }
        }, 300)
      );
    }

    const userStatusFilter = document.getElementById("userStatusFilter");
    if (userStatusFilter) {
      userStatusFilter.addEventListener("change", (e) => {
        this.currentFilter = e.target.value;
        this.currentUsersPage = 1;
        this.loadUsers();
      });
    }

    // Add sort functionality
    const userSort = document.getElementById("userSort");
    if (userSort) {
      userSort.addEventListener("change", (e) => {
        this.currentSort = e.target.value;
        this.currentUsersPage = 1;
        this.loadUsers();
      });
    }

    const loadMoreUsers = document.getElementById("loadMoreUsers");
    if (loadMoreUsers) {
      loadMoreUsers.addEventListener("click", () => this.loadMoreUsers());
    }

    // Edit user form
    const editUserForm = document.getElementById("editUserForm");
    if (editUserForm) {
      editUserForm.addEventListener("submit", (e) => this.handleEditUser(e));
    }

    // Tab changes
    const adminTabs = document.getElementById("adminTabs");
    if (adminTabs) {
      adminTabs.addEventListener("shown.bs.tab", (e) => {
        const target = e.target.getAttribute("data-bs-target");
        if (target === "#analytics") {
          this.loadAnalytics();
        }
      });
    }

    // Refresh analytics button
    const refreshAnalytics = document.getElementById("refreshAnalytics");
    if (refreshAnalytics) {
      refreshAnalytics.addEventListener("click", () => this.loadAnalytics());
    }
  }

  async loadUsers() {
    try {
      let response;

      if (this.currentSearchQuery) {
        response = await this.apiService.searchUsers(
          this.currentSearchQuery,
          this.currentUsersPage,
          10
        );
      } else {
        response = await this.apiService.getAllUsers(this.currentUsersPage, 10);
      }

      // Apply client-side filtering if we have a filter and no search
      let users = response.users || [];
      if (this.currentFilter !== "all" && !this.currentSearchQuery) {
        users = this.applyFilter(users, this.currentFilter);
      }

      // Apply sorting
      users = this.applySort(users, this.currentSort);

      this.displayUsers(users);
      this.updateUsersPagination(response.pagination);
    } catch (error) {
      console.error("Error loading users:", error);
      Utils.showAlert("Failed to load users", "error");
    }
  }

  // Apply client-side filtering
  applyFilter(users, filter) {
    switch (filter) {
      case "verified":
        return users.filter((user) => user.is_verified);
      case "unverified":
        return users.filter((user) => !user.is_verified);
      case "admin":
        return users.filter((user) => user.is_admin);
      default:
        return users;
    }
  }

  // Apply client-side sorting
  applySort(users, sort) {
    const sortedUsers = [...users];

    switch (sort) {
      case "newest":
        return sortedUsers.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
      case "oldest":
        return sortedUsers.sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at)
        );
      case "name_asc":
        return sortedUsers.sort((a, b) => {
          const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
          const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();
          return nameA.localeCompare(nameB);
        });
      case "name_desc":
        return sortedUsers.sort((a, b) => {
          const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
          const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();
          return nameB.localeCompare(nameA);
        });
      default:
        return sortedUsers;
    }
  }

  async searchUsers(query) {
    try {
      const response = await this.apiService.searchUsers(query, 1, 10);

      // Apply current filter to search results
      let users = response.users || [];
      if (this.currentFilter !== "all") {
        users = this.applyFilter(users, this.currentFilter);
      }

      // Apply sorting to search results
      users = this.applySort(users, this.currentSort);

      this.displayUsers(users);
      this.updateUsersPagination(response.pagination);
    } catch (error) {
      console.error("Error searching users:", error);
    }
  }

  filterUsers(status) {
    this.currentFilter = status;
    this.currentUsersPage = 1;
    this.loadUsers();
  }

  displayUsers(users) {
    const tbody = document.getElementById("usersTableBody");

    if (!users || users.length === 0) {
      tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-4">
                        <div class="empty-state">
                            <i class="fas fa-users fa-2x mb-3"></i>
                            <p class="text-muted">No users found</p>
                            ${
                              this.currentFilter !== "all" ||
                              this.currentSearchQuery
                                ? '<small class="text-muted">Try changing your filter or search criteria</small>'
                                : ""
                            }
                        </div>
                    </td>
                </tr>
            `;
      return;
    }

    const usersHTML = users
      .map(
        (user) => `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar-sm me-3">
                            <div class="avatar-placeholder-sm">
                                ${user.first_name?.[0] || ""}${
          user.last_name?.[0] || ""
        }
                            </div>
                        </div>
                        <div>
                            <div class="fw-bold">${user.first_name} ${
          user.last_name
        }</div>
                            ${
                              user.current_position
                                ? `<small class="text-muted">${user.current_position}</small>`
                                : ""
                            }
                        </div>
                    </div>
                </td>
                <td>${user.email}</td>
                <td>${user.graduation_year || "N/A"}</td>
                <td>
                    ${
                      user.is_verified
                        ? '<span class="badge bg-success">Verified</span>'
                        : '<span class="badge bg-warning">Unverified</span>'
                    }
                    ${
                      user.is_admin
                        ? '<span class="badge bg-info ms-1">Admin</span>'
                        : ""
                    }
                </td>
                <td>${Utils.formatDate(user.created_at)}</td>
                <td>
                    <button class="btn btn-outline-primary btn-sm edit-user-btn" 
                            data-user-id="${user.id}"
                            data-user-verified="${user.is_verified}"
                            data-user-admin="${user.is_admin}">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `
      )
      .join("");

    tbody.innerHTML = usersHTML;

    // Add event listeners to edit buttons
    const editButtons = tbody.querySelectorAll(".edit-user-btn");
    editButtons.forEach((button) => {
      button.addEventListener("click", (e) => {
        const userId = e.target.closest("button").getAttribute("data-user-id");
        const isVerified =
          e.target.closest("button").getAttribute("data-user-verified") ===
          "true";
        const isAdmin =
          e.target.closest("button").getAttribute("data-user-admin") === "true";
        this.showEditUserModal(userId, isVerified, isAdmin);
      });
    });
  }

  updateUsersPagination(pagination) {
    const infoElement = document.getElementById("usersPaginationInfo");
    const loadMoreBtn = document.getElementById("loadMoreUsers");

    if (infoElement && pagination) {
      const start = (pagination.page - 1) * pagination.limit + 1;
      const end = Math.min(
        pagination.page * pagination.limit,
        pagination.total
      );
      infoElement.textContent = `Showing ${start}-${end} of ${pagination.total} users`;

      // Show filter and sort info
      if (this.currentFilter !== "all") {
        infoElement.textContent += ` (Filtered by: ${this.currentFilter})`;
      }
      if (this.currentSearchQuery) {
        infoElement.textContent += ` (Search: "${this.currentSearchQuery}")`;
      }
      if (this.currentSort) {
        const sortText = this.getSortDisplayText(this.currentSort);
        infoElement.textContent += ` (Sorted by: ${sortText})`;
      }
    }

    if (loadMoreBtn) {
      this.hasMoreUsers = pagination.page < pagination.pages;
      loadMoreBtn.style.display = this.hasMoreUsers ? "block" : "none";
    }
  }

  getSortDisplayText(sortValue) {
    const sortMap = {
      newest: "Newest First",
      oldest: "Oldest First",
      name_asc: "Name A-Z",
      name_desc: "Name Z-A",
    };
    return sortMap[sortValue] || sortValue;
  }

  async loadMoreUsers() {
    this.currentUsersPage++;
    await this.loadUsers();
  }

  showEditUserModal(userId, isVerified, isAdmin) {
    document.getElementById("editUserId").value = userId;
    document.getElementById("editUserVerified").checked = isVerified;
    document.getElementById("editUserAdmin").checked = isAdmin;

    const modal = new bootstrap.Modal(document.getElementById("editUserModal"));
    modal.show();
  }

  async handleEditUser(e) {
    e.preventDefault();

    const userId = document.getElementById("editUserId").value;
    const isVerified = document.getElementById("editUserVerified").checked;
    const isAdmin = document.getElementById("editUserAdmin").checked;

    const submitBtn = e.target.querySelector('button[type="submit"]');

    console.log("Editing user:", { userId, isVerified, isAdmin });

    try {
      Utils.setLoading(submitBtn, true);

      console.log("Calling API to update user...");

      const response = await this.apiService.updateUser(userId, {
        is_verified: isVerified,
        is_admin: isAdmin,
      });

      console.log("Update response:", response);

      Utils.showAlert("User updated successfully!", "success");

      // Close modal and refresh users
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("editUserModal")
      );
      modal.hide();

      await this.loadUsers();
      await this.loadAnalytics();
    } catch (error) {
      console.error("Error updating user:", error);
      Utils.showAlert(error.message || "Failed to update user", "error");
    } finally {
      Utils.setLoading(submitBtn, false);
    }
  }

  async loadAdminEvents() {
    try {
      const response = await this.apiService.getAllEvents();
      this.displayAdminEvents(response.events || []);
    } catch (error) {
      console.error("Error loading events:", error);
    }
  }

  displayAdminEvents(events) {
    const container = document.getElementById("adminEventsList");

    if (!events || events.length === 0) {
      container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times fa-2x mb-3"></i>
                    <p class="text-muted">No events found</p>
                </div>
            `;
      return;
    }

    const eventsHTML = events
      .map(
        (event) => `
            <div class="event-item border-bottom pb-3 mb-3">
                <div class="d-flex justify-content-between align-items-start">
                    <div class="flex-grow-1">
                        <h6 class="mb-1">${event.title}</h6>
                        <p class="text-muted small mb-2">${
                          event.description?.substring(0, 100) || ""
                        }...</p>
                        <div class="d-flex gap-4 text-muted small">
                            <div>
                                <i class="fas fa-calendar me-1"></i>
                                ${Utils.formatDateTime(event.event_date)}
                            </div>
                            <div>
                                <i class="fas fa-map-marker-alt me-1"></i>
                                ${event.location}
                            </div>
                            <div>
                                <i class="fas fa-users me-1"></i>
                                ${event.registered_count || 0} registered
                            </div>
                        </div>
                    </div>
                    <div class="text-end">
                        <span class="badge bg-primary">${
                          event.event_type
                        }</span>
                        <div class="mt-2">
                            <button class="btn btn-outline-danger btn-sm delete-event-btn" 
                                    data-event-id="${event.id}">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `
      )
      .join("");

    container.innerHTML = eventsHTML;

    // Add event listeners to delete buttons
    const deleteButtons = container.querySelectorAll(".delete-event-btn");
    deleteButtons.forEach((button) => {
      button.addEventListener("click", (e) => {
        const eventId = e.target.getAttribute("data-event-id");
        this.handleDeleteEvent(eventId);
      });
    });
  }

  async handleDeleteEvent(eventId) {
    if (
      !confirm(
        "Are you sure you want to delete this event? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await this.apiService.deleteEvent(eventId);
      Utils.showAlert("Event deleted successfully!", "success");
      this.loadAdminEvents();
      await this.loadAnalytics();
    } catch (error) {
      Utils.showAlert(error.message || "Failed to delete event", "error");
    }
  }

  async loadAdminNews() {
    try {
      const response = await this.apiService.getAllNews();
      this.displayAdminNews(response.news || []);
    } catch (error) {
      console.error("Error loading news:", error);
    }
  }

  displayAdminNews(news) {
    const container = document.getElementById("adminNewsList");

    if (!news || news.length === 0) {
      container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-newspaper fa-2x mb-3"></i>
                    <p class="text-muted">No news articles found</p>
                </div>
            `;
      return;
    }

    const newsHTML = news
      .map(
        (article) => `
            <div class="news-item border-bottom pb-3 mb-3">
                <div class="d-flex justify-content-between align-items-start">
                    <div class="flex-grow-1">
                        <h6 class="mb-1">${article.title}</h6>
                        <p class="text-muted small mb-2">${
                          article.content?.substring(0, 100) || ""
                        }...</p>
                        <div class="d-flex gap-4 text-muted small">
                            <div>
                                <i class="fas fa-user me-1"></i>
                                ${article.first_name} ${article.last_name}
                            </div>
                            <div>
                                <i class="fas fa-clock me-1"></i>
                                ${Utils.formatDate(article.created_at)}
                            </div>
                            <div>
                                <span class="badge bg-primary">${
                                  article.category
                                }</span>
                            </div>
                        </div>
                    </div>
                    <div class="text-end">
                        <div class="mt-2">
                            <button class="btn btn-outline-danger btn-sm delete-news-btn" 
                                    data-news-id="${article.id}">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `
      )
      .join("");

    container.innerHTML = newsHTML;

    // Add event listeners to delete buttons
    const deleteButtons = container.querySelectorAll(".delete-news-btn");
    deleteButtons.forEach((button) => {
      button.addEventListener("click", (e) => {
        const newsId = e.target.getAttribute("data-news-id");
        this.handleDeleteNews(newsId);
      });
    });
  }

  async handleDeleteNews(newsId) {
    if (
      !confirm(
        "Are you sure you want to delete this news article? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await this.apiService.deleteNews(newsId);
      Utils.showAlert("News article deleted successfully!", "success");
      this.loadAdminNews();
      await this.loadAnalytics();
    } catch (error) {
      Utils.showAlert(
        error.message || "Failed to delete news article",
        "error"
      );
    }
  }

  async loadAnalytics() {
    try {
      console.log("Loading analytics...");
      this.setAnalyticsLoading(true);

      let totalUsers = 0;
      let verifiedUsers = 0;
      let adminUsers = 0;
      let totalEvents = 0;
      let totalNews = 0;

      try {
        const usersResponse = await this.apiService.getAllUsers(1, 1);
        console.log("Users response for analytics:", usersResponse);

        if (usersResponse.pagination && usersResponse.pagination.total) {
          totalUsers = usersResponse.pagination.total;
          console.log("Using pagination total:", totalUsers);
        } else if (usersResponse.total) {
          totalUsers = usersResponse.total;
          console.log(" Using response.total:", totalUsers);
        } else {
          const allUsersResponse = await this.apiService.getAllUsers(1, 10000);
          if (
            allUsersResponse.pagination &&
            allUsersResponse.pagination.total
          ) {
            totalUsers = allUsersResponse.pagination.total;
            console.log(" Using all users pagination total:", totalUsers);
          } else if (
            allUsersResponse.users &&
            Array.isArray(allUsersResponse.users)
          ) {
            totalUsers = allUsersResponse.users.length;
            console.log(" Using all users array length:", totalUsers);
          } else if (Array.isArray(allUsersResponse)) {
            totalUsers = allUsersResponse.length;
            console.log(" Using direct array length:", totalUsers);
          }
        }

        try {
          console.log("Fetching all users for accurate counts...");
          const allUsersResponse = await this.apiService.getAllUsers(1, 1000);
          const allUsers = allUsersResponse.users || allUsersResponse || [];

          verifiedUsers = allUsers.filter((user) => user.is_verified).length;
          adminUsers = allUsers.filter((user) => user.is_admin).length;

          console.log("Accurate counts from all users:", {
            totalUsers,
            verifiedUsers,
            adminUsers,
            actualUsersFetched: allUsers.length,
          });

          if (totalUsers > allUsers.length && allUsers.length > 0) {
            const scaleFactor = totalUsers / allUsers.length;
            verifiedUsers = Math.round(verifiedUsers * scaleFactor);
            adminUsers = Math.round(adminUsers * scaleFactor);
            console.log("Scaled counts:", { verifiedUsers, adminUsers });
          }
        } catch (allUsersError) {
          console.error("Error fetching all users for counts:", allUsersError);

          const users = usersResponse.users || [];
          verifiedUsers = users.filter((user) => user.is_verified).length;
          adminUsers = users.filter((user) => user.is_admin).length;
          console.log(" Using first page for estimation:", {
            verifiedUsers,
            adminUsers,
          });
        }
      } catch (usersError) {
        console.error("Error loading user analytics:", usersError);
      }

      // Load events
      try {
        const eventsResponse = await this.apiService.getAllEvents();
        const events = eventsResponse.events || eventsResponse || [];
        totalEvents = events.length;
        console.log("Events loaded:", totalEvents);
      } catch (eventsError) {
        console.error("Error loading event analytics:", eventsError);
      }

      // Load news
      try {
        const newsResponse = await this.apiService.getAllNews();
        const news = newsResponse.news || newsResponse || [];
        totalNews = news.length;
        console.log("News loaded:", totalNews);
      } catch (newsError) {
        console.error("Error loading news analytics:", newsError);
      }

      // Ensure counts are logical
      if (verifiedUsers > totalUsers) verifiedUsers = totalUsers;
      if (adminUsers > totalUsers) adminUsers = totalUsers;
      if (verifiedUsers < 0) verifiedUsers = 0;
      if (adminUsers < 0) adminUsers = 0;

      console.log("Final verification check:", {
        totalUsers,
        verifiedUsers,
        adminUsers,
        unverifiedUsers: totalUsers - verifiedUsers,
      });

      // Update main counts only (removed quick stats)
      this.updateAnalyticsCount("totalUsersCount", totalUsers);
      this.updateAnalyticsCount("verifiedUsersCount", verifiedUsers);
      this.updateAnalyticsCount("totalEventsCount", totalEvents);
      this.updateAnalyticsCount("totalNewsCount", totalNews);

      console.log("Final analytics summary:", {
        totalUsers,
        verifiedUsers,
        adminUsers,
        totalEvents,
        totalNews,
        unverifiedUsers: totalUsers - verifiedUsers,
      });
    } catch (error) {
      console.error("Error loading analytics:", error);
      Utils.showAlert("Failed to load analytics data", "error");
    } finally {
      this.setAnalyticsLoading(false);
    }
  }

  updateAnalyticsCount(elementId, count) {
    const element = document.getElementById(elementId);
    if (element) {
      // Format large numbers with commas
      const formattedCount = count.toLocaleString();
      element.textContent = formattedCount;

      // Add animation for visual feedback
      element.classList.add("count-update");
      setTimeout(() => {
        element.classList.remove("count-update");
      }, 500);
    }
  }

  setAnalyticsLoading(loading) {
    const refreshBtn = document.getElementById("refreshAnalytics");
    const analyticsSection = document.getElementById("analytics");

    if (refreshBtn) {
      if (loading) {
        refreshBtn.disabled = true;
        refreshBtn.innerHTML =
          '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
      } else {
        refreshBtn.disabled = false;
        refreshBtn.innerHTML =
          '<i class="fas fa-sync-alt"></i> Refresh Analytics';
      }
    }

    if (analyticsSection) {
      if (loading) {
        analyticsSection.classList.add("loading");
      } else {
        analyticsSection.classList.remove("loading");
      }
    }
  }
}

// Add avatar styles to CSS
const style = document.createElement("style");
style.textContent = `
    .avatar-sm {
        width: 32px;
        height: 32px;
    }
    
    .avatar-placeholder-sm {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: var(--secondary-color);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: 600;
    }
    
    .profile-avatar .avatar-placeholder {
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: var(--secondary-color);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0 auto;
    }
    
    .empty-state {
        text-align: center;
        padding: 2rem;
        color: #6c757d;
    }
    
    .empty-state i {
        opacity: 0.5;
    }
    
    .sort-control {
        min-width: 150px;
    }
    
    .count-update {
        animation: countPulse 0.5s ease-in-out;
    }
    
    @keyframes countPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
    
    #analytics.loading {
        opacity: 0.7;
        pointer-events: none;
    }
    
    .stat-card {
        transition: transform 0.2s ease-in-out;
    }
    
    .stat-card:hover {
        transform: translateY(-2px);
    }
    
    .analytics-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
    }
    
    .stat-card {
        background: white;
        border-radius: 12px;
        padding: 1.5rem;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        border: 1px solid #e9ecef;
    }
    
    .stat-card .stat-value {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--primary-color);
        margin: 0.5rem 0;
    }
    
    .stat-card .stat-label {
        font-size: 0.9rem;
        color: #6c757d;
        font-weight: 500;
    }
    
    .stat-card .stat-icon {
        font-size: 1.5rem;
        color: var(--secondary-color);
        margin-bottom: 0.5rem;
    }
`;
document.head.appendChild(style);

document.addEventListener("DOMContentLoaded", function () {
  new AdminPanel();
});
