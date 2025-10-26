// Alumni Directory
class AlumniDirectory {
  constructor() {
    this.apiService = apiService;
    this.currentPage = 1;
    this.hasMore = true;
    this.filters = {
      search: "",
      school: "1",
      graduationYear: "",
    };
    this.init();
  }

  init() {
    this.bindEvents();
    this.loadAlumni();
  }

  bindEvents() {
    // Search input with debounce
    const searchInput = document.getElementById("searchAlumni");
    if (searchInput) {
      searchInput.addEventListener(
        "input",
        Utils.debounce((e) => {
          this.filters.search = e.target.value;
          this.resetAndLoadAlumni();
        }, 300)
      );
    }

    // School filter
    const schoolFilter = document.getElementById("schoolFilter");
    if (schoolFilter) {
      schoolFilter.addEventListener("change", (e) => {
        this.filters.school = e.target.value;
        this.resetAndLoadAlumni();
      });
    }

    // Graduation year filter
    const yearFilter = document.getElementById("graduationYearFilter");
    if (yearFilter) {
      yearFilter.addEventListener("change", (e) => {
        this.filters.graduationYear = e.target.value;
        this.resetAndLoadAlumni();
      });
    }

    // Load more button
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => this.loadMoreAlumni());
    }
  }

  resetAndLoadAlumni() {
    this.currentPage = 1;
    this.hasMore = true;
    this.loadAlumni();
  }

  async loadAlumni() {
    try {
      const container = document.getElementById("alumniContainer");
      if (this.currentPage === 1) {
        container.innerHTML =
          '<div class="col-12 text-center py-5"><div class="spinner"></div></div>';
      }

      let response;
      if (this.filters.search) {
        response = await this.apiService.searchUsers(
          this.filters.search,
          this.currentPage,
          12
        );
      } else {
        response = await this.apiService.getAlumniBySchool(
          this.filters.school,
          this.currentPage,
          12
        );
      }

      // Apply graduation year filter if set
      let alumni = response.alumni || response.users || [];
      if (this.filters.graduationYear) {
        alumni = alumni.filter(
          (alum) => alum.graduation_year == this.filters.graduationYear
        );
      }

      this.displayAlumni(alumni);
      this.updateLoadMoreButton(alumni.length);
    } catch (error) {
      console.error("Error loading alumni:", error);
      Utils.showAlert("Failed to load alumni directory", "error");
    }
  }

  async loadMoreAlumni() {
    this.currentPage++;
    await this.loadAlumni();
  }

  displayAlumni(alumni) {
    const container = document.getElementById("alumniContainer");

    if (this.currentPage === 1) {
      container.innerHTML = "";
    }

    if (!alumni || alumni.length === 0) {
      if (this.currentPage === 1) {
        container.innerHTML = `
                    <div class="col-12">
                        <div class="empty-state">
                            <i class="fas fa-users fa-3x mb-3"></i>
                            <h4>No Alumni Found</h4>
                            <p class="text-muted">No alumni match your search criteria.</p>
                        </div>
                    </div>
                `;
      }
      return;
    }

    const alumniHTML = alumni
      .map((alum) => this.createAlumniCard(alum))
      .join("");

    if (this.currentPage === 1) {
      container.innerHTML = alumniHTML;
    } else {
      container.innerHTML += alumniHTML;
    }
  }

  createAlumniCard(alum) {
    const initials = `${alum.first_name[0]}${alum.last_name[0]}`.toUpperCase();

    return `
            <div class="col-lg-3 col-md-4 col-sm-6 mb-4">
                <div class="card alumni-card h-100">
                    <div class="alumni-avatar">
                        ${initials}
                    </div>
                    
                    <h6 class="fw-bold mb-1">${alum.first_name} ${
      alum.last_name
    }</h6>
                    
                    ${
                      alum.current_position
                        ? `
                        <p class="text-muted small mb-1">${alum.current_position}</p>
                    `
                        : ""
                    }
                    
                    ${
                      alum.company
                        ? `
                        <p class="text-muted small mb-2">${alum.company}</p>
                    `
                        : ""
                    }
                    
                    <div class="alumni-details">
                        <div class="mb-1">
                            <i class="fas fa-graduation-cap me-1 text-primary"></i>
                            <small>Class of ${alum.graduation_year}</small>
                        </div>
                        ${
                          alum.school_name
                            ? `
                            <div>
                                <i class="fas fa-school me-1 text-primary"></i>
                                <small>${alum.school_name}</small>
                            </div>
                        `
                            : ""
                        }
                    </div>
                    
                    ${
                      alum.bio
                        ? `
                        <div class="mt-3">
                            <p class="small text-muted">${alum.bio.substring(
                              0,
                              80
                            )}...</p>
                        </div>
                    `
                        : ""
                    }
                </div>
            </div>
        `;
  }

  updateLoadMoreButton(alumniCount) {
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (!loadMoreBtn) return;

    this.hasMore = alumniCount === 12;
    loadMoreBtn.style.display = this.hasMore ? "block" : "none";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  new AlumniDirectory();
});
