// News Management
class NewsManager {
  constructor() {
    this.apiService = apiService;
    this.currentPage = 1;
    this.hasMore = true;
    this.filters = {
      search: "",
      category: "",
      sort: "newest",
    };
    this.init();
  }

  init() {
    this.bindEvents();
    this.checkAdminAccess();
    this.loadNews();
  }

  bindEvents() {
    // Search input with debounce
    const searchInput = document.getElementById("searchNews");
    if (searchInput) {
      searchInput.addEventListener(
        "input",
        Utils.debounce((e) => {
          this.filters.search = e.target.value;
          this.resetAndLoadNews();
        }, 300)
      );
    }

    // Category filter
    const categoryFilter = document.getElementById("newsCategoryFilter");
    if (categoryFilter) {
      categoryFilter.addEventListener("change", (e) => {
        this.filters.category = e.target.value;
        this.resetAndLoadNews();
      });
    }

    // Sort filter
    const sortFilter = document.getElementById("newsSort");
    if (sortFilter) {
      sortFilter.addEventListener("change", (e) => {
        this.filters.sort = e.target.value;
        this.resetAndLoadNews();
      });
    }

    // Load more button
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => this.loadMoreNews());
    }

    // Create news button
    const createNewsBtn = document.getElementById("createNewsBtn");
    if (createNewsBtn) {
      createNewsBtn.addEventListener("click", () => this.showCreateNewsModal());
    }

    // Create news form
    const createNewsForm = document.getElementById("createNewsForm");
    if (createNewsForm) {
      createNewsForm.addEventListener("submit", (e) =>
        this.handleCreateNews(e)
      );
    }

    // Event delegation for read more buttons
    document.addEventListener("click", (e) => {
      // Handle read more button clicks
      if (e.target.classList.contains("read-more-btn")) {
        const newsId = e.target.getAttribute("data-news-id");
        this.viewNewsDetails(newsId);
        return;
      }

      // Handle clicks on child elements inside read more buttons
      if (e.target.closest(".read-more-btn")) {
        const button = e.target.closest(".read-more-btn");
        const newsId = button.getAttribute("data-news-id");
        this.viewNewsDetails(newsId);
        return;
      }

      // Handle delete news button clicks
      if (e.target.classList.contains("delete-news-btn")) {
        const newsId = e.target.getAttribute("data-news-id");
        this.handleDeleteNews(newsId);
        return;
      }

      // Handle clicks on child elements inside delete buttons
      if (e.target.closest(".delete-news-btn")) {
        const button = e.target.closest(".delete-news-btn");
        const newsId = button.getAttribute("data-news-id");
        this.handleDeleteNews(newsId);
        return;
      }
    });
  }

  viewNewsDetails(newsId) {
    console.log("Viewing news details:", newsId);

    if (!newsId) {
      console.error(" No news ID provided for view details");
      Utils.showAlert("News ID is missing", "error");
      return;
    }

    // Navigate to news details page with the news ID
    window.location.href = `news-detail.html?id=${newsId}`;
  }

  checkAdminAccess() {
    const userInfo = Utils.getUserInfo();
    const createNewsBtn = document.getElementById("createNewsBtn");

    const isAdmin =
      userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);

    if (createNewsBtn && isAdmin) {
      createNewsBtn.style.display = "block";
    }
  }

  resetAndLoadNews() {
    this.currentPage = 1;
    this.hasMore = true;
    this.loadNews();
  }

  async loadNews() {
    try {
      const container = document.getElementById("newsContainer");
      if (!container) {
        console.error("newsContainer element not found!");
        return;
      }

      if (this.currentPage === 1) {
        container.innerHTML =
          '<div class="col-12 text-center py-5"><div class="spinner"></div><p>Loading news...</p></div>';
      }

      const response = await this.apiService.getLatestNews(
        12,
        this.currentPage
      );
      this.displayNews(response.news || []);
      this.updateLoadMoreButton(response.news?.length || 0);
    } catch (error) {
      console.error("Error loading news:", error);
      Utils.showAlert("Failed to load news", "error");
    }
  }

  async loadMoreNews() {
    this.currentPage++;
    await this.loadNews();
  }

  displayNews(news) {
    const container = document.getElementById("newsContainer");

    if (!container) {
      console.error("newsContainer not found for display!");
      return;
    }

    if (this.currentPage === 1) {
      container.innerHTML = "";
    }

    if (!news || news.length === 0) {
      if (this.currentPage === 1) {
        container.innerHTML = `
                    <div class="col-12">
                        <div class="empty-state">
                            <i class="fas fa-newspaper fa-3x mb-3"></i>
                            <h4>No News Found</h4>
                            <p class="text-muted">There are no news articles matching your criteria.</p>
                        </div>
                    </div>
                `;
      }
      return;
    }

    const newsHTML = news.map((item) => this.createNewsCard(item)).join("");

    if (this.currentPage === 1) {
      container.innerHTML = newsHTML;
    } else {
      container.innerHTML += newsHTML;
    }
  }

  createNewsCard(news) {
    const isAdmin =
      Utils.getUserInfo() &&
      (Utils.getUserInfo().is_admin === true ||
        Utils.getUserInfo().is_admin === 1);

    return `
            <div class="col-lg-6 col-md-6 mb-4">
                <div class="card news-card h-100">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="badge bg-primary">${
                              news.category || "General"
                            }</span>
                            <small class="text-muted">${Utils.formatDate(
                              news.created_at
                            )}</small>
                        </div>
                        
                        <h5 class="card-title">${news.title}</h5>
                        <p class="card-text text-muted">${
                          news.content?.substring(0, 150) ||
                          "No content available"
                        }...</p>
                        
                        <div class="news-meta mb-3">
                            <div>
                                <i class="fas fa-user me-2 text-primary"></i>
                                <small>${
                                  news.author_name || "Admin User"
                                }</small>
                            </div>
                        </div>
                        
                        <div class="d-flex gap-2">
                            <button class="btn btn-outline-primary btn-sm flex-fill read-more-btn" 
                                    data-news-id="${news.id}">
                                Read More
                            </button>
                            ${
                              isAdmin
                                ? `
                                <button class="btn btn-danger btn-sm delete-news-btn" 
                                        data-news-id="${news.id}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            `
                                : ""
                            }
                        </div>
                    </div>
                </div>
            </div>
        `;
  }

  updateLoadMoreButton(newsCount) {
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (!loadMoreBtn) return;

    this.hasMore = newsCount === 12; // Assuming 12 items per page
    loadMoreBtn.style.display = this.hasMore ? "block" : "none";
  }

  showCreateNewsModal() {
    const modal = new bootstrap.Modal(
      document.getElementById("createNewsModal")
    );
    modal.show();
  }

  async handleCreateNews(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const newsData = {
      title: formData.get("title"),
      content: formData.get("content"),
      category: formData.get("category"),
      school_id: 1,
    };

    const submitBtn = e.target.querySelector('button[type="submit"]');

    try {
      Utils.setLoading(submitBtn, true);

      await this.apiService.createNews(newsData);

      Utils.showAlert("News created successfully!", "success");

      // Close modal and refresh news
      const modal = bootstrap.Modal.getInstance(
        document.getElementById("createNewsModal")
      );
      modal.hide();

      this.resetAndLoadNews();
    } catch (error) {
      console.error("Create news error:", error);
      Utils.showAlert(error.message || "Failed to create news", "error");
    } finally {
      Utils.setLoading(submitBtn, false);
    }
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
      Utils.showAlert("News deleted successfully!", "success");

      // Refresh news list
      this.resetAndLoadNews();
    } catch (error) {
      console.error("Delete news error:", error);
      Utils.showAlert(error.message || "Failed to delete news", "error");
    }
  }
}

document.addEventListener("DOMContentLoaded", function () {
  new NewsManager();
});
