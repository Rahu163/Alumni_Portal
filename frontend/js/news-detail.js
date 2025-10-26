// News Detail Management
class NewsDetail {
  constructor() {
    this.apiService = apiService;
    this.newsId = this.getNewsIdFromURL();
    this.newsData = null;
    this.init();
  }

  getNewsIdFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("id");
  }

  async init() {
    if (!this.newsId) {
      Utils.showAlert("News ID not found in URL", "error");
      return;
    }

    await this.loadNewsDetails();
    this.bindEvents();
    this.checkAdminAccess();
    this.loadSimilarNews();
  }

  bindEvents() {
    // Delete news button (admin)
    const deleteBtn = document.getElementById("deleteNewsBtn");
    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => this.handleDeleteNews());
    }
  }

  checkAdminAccess() {
    const userInfo = Utils.getUserInfo();
    const deleteBtn = document.getElementById("deleteNewsBtn");

    const isAdmin =
      userInfo && (userInfo.is_admin === true || userInfo.is_admin === 1);

    if (deleteBtn && isAdmin) {
      deleteBtn.style.display = "inline-block";
    }
  }

  async loadNewsDetails() {
    try {
      const response = await this.apiService.getNewsById(this.newsId);
      this.newsData = response.news;
      this.displayNewsDetails();
    } catch (error) {
      console.error("Error loading news details:", error);
      Utils.showAlert("Failed to load news details", "error");
    }
  }

  displayNewsDetails() {
    if (!this.newsData) return;

    // Basic info
    document.getElementById("newsTitle").textContent = this.newsData.title;
    document.getElementById("newsCategoryBadge").textContent =
      this.newsData.category;
    document.getElementById("newsCategoryDetail").textContent =
      this.newsData.category;
    document.getElementById("newsAuthor").textContent =
      this.newsData.author_name || "Admin";
    document.getElementById("newsPublished").textContent = Utils.formatDate(
      this.newsData.created_at
    );
    document.getElementById("newsDate").textContent = Utils.formatDate(
      this.newsData.created_at
    );
    document.getElementById("newsCreated").textContent = Utils.formatDate(
      this.newsData.created_at
    );
    document.getElementById("newsContent").textContent = this.newsData.content;
  }

  async handleDeleteNews() {
    if (
      !confirm(
        "Are you sure you want to delete this news article? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await this.apiService.deleteNews(this.newsId);
      Utils.showAlert("News deleted successfully!", "success");

      // Redirect to news page
      setTimeout(() => {
        window.location.href = "news.html";
      }, 1000);
    } catch (error) {
      Utils.showAlert(error.message || "Failed to delete news", "error");
    }
  }

  async loadSimilarNews() {
    try {
      const response = await this.apiService.getLatestNews(3, 1);
      this.displaySimilarNews(response.news || []);
    } catch (error) {
      console.error("Error loading similar news:", error);
    }
  }

  displaySimilarNews(news) {
    const container = document.getElementById("similarNews");

    // Filter out current news
    const similarNews = news
      .filter((item) => item.id != this.newsId)
      .slice(0, 3);

    if (!similarNews || similarNews.length === 0) {
      container.innerHTML =
        '<p class="text-muted text-center">No similar news found</p>';
      return;
    }

    const newsHTML = similarNews
      .map(
        (item) => `
            <div class="similar-news-item mb-3 pb-3 border-bottom">
                <h6 class="mb-1">
                    <a href="news-detail.html?id=${
                      item.id
                    }" class="text-decoration-none">${item.title}</a>
                </h6>
                <div class="small text-muted">
                    <div><i class="fas fa-calendar me-1"></i>${Utils.formatDate(
                      item.created_at
                    )}</div>
                    <div><i class="fas fa-user me-1"></i>${
                      item.author_name || "Admin"
                    }</div>
                </div>
            </div>
        `
      )
      .join("");

    container.innerHTML = newsHTML;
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
    
    .similar-news-item:last-child {
        border-bottom: none !important;
        margin-bottom: 0 !important;
        padding-bottom: 0 !important;
    }
`;
document.head.appendChild(style);

document.addEventListener("DOMContentLoaded", function () {
  new NewsDetail();
});
