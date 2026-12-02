const GITHUB_USER = "WoofyBark";
const REPO_LIMIT = 5;

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

menuButton?.addEventListener("click", () => {
  const open = navigation.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(open));
});

navigation?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

async function loadProfile() {
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}`);
    if (!response.ok) throw new Error("GitHub profile unavailable");
    const profile = await response.json();
    document.getElementById("repo-count").textContent = profile.public_repos ?? "—";
    document.getElementById("follower-count").textContent = profile.followers ?? "—";
  } catch {
    document.getElementById("repo-count").textContent = "—";
    document.getElementById("follower-count").textContent = "—";
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function formatSize(kb = 0) {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

async function loadRepositories() {
  const container = document.getElementById("repo-list");
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`);
    if (!response.ok) throw new Error("GitHub API limit reached");
    const repositories = await response.json();

    const selected = repositories
      .filter(repo => !repo.fork && !repo.archived && !repo.disabled)
      .sort((a, b) => (b.size || 0) - (a.size || 0))
      .slice(0, REPO_LIMIT);

    if (!selected.length) {
      container.innerHTML = '<p class="repo-error">No public repositories to show just yet.</p>';
      return;
    }

    container.innerHTML = selected.map(repo => {
      const language = repo.language
        ? `<span><i class="repo-language-dot"></i>${escapeHTML(repo.language)}</span>`
        : "";
      const description = repo.description
        ? escapeHTML(repo.description)
        : "A work in progress. More details on GitHub.";
      return `
        <a class="repo-item" href="${escapeHTML(repo.html_url)}" target="_blank" rel="noreferrer">
          <div>
            <div class="repo-name">${escapeHTML(repo.name)} <span class="repo-arrow">↗</span></div>
            <p class="repo-description">${description}</p>
          </div>
          <div class="repo-meta">
            ${language}
            <span>★ ${Number(repo.stargazers_count || 0)}</span>
            <span>${formatSize(repo.size)}</span>
          </div>
        </a>`;
    }).join("");
  } catch {
    container.innerHTML = '<p class="repo-error">Could not reach GitHub right now. <a href="https://github.com/WoofyBark?tab=repositories" target="_blank" rel="noreferrer">Browse the repositories directly ↗</a></p>';
  }
}

loadProfile();
loadRepositories();
