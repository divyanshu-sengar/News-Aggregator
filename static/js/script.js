
/* =====================================================
   NEWS HUB — COMPLETE JAVASCRIPT
   Live Search | Theme | Bookmarks | Recently Viewed
   Mobile Menu | Current Date
   ===================================================== */

"use strict";

console.log("News Hub JavaScript connected successfully!");

/* =====================================================
   STORAGE HELPERS
   ===================================================== */

function getStorage(key, fallback = []) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

function setStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Unable to save data:", error);
    }
}


/* =====================================================
   DARK / LIGHT THEME
   ===================================================== */

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
    const selectedTheme = theme === "dark" ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", selectedTheme);

    if (themeToggle) {
        themeToggle.textContent =
            selectedTheme === "dark" ? "☀" : "☾";

        themeToggle.setAttribute(
            "aria-label",
            selectedTheme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
        );

        themeToggle.title =
            selectedTheme === "dark"
                ? "Light Mode"
                : "Dark Mode";
    }

    try {
        localStorage.setItem("newsHubTheme", selectedTheme);
    } catch (error) {
        console.error("Theme storage error:", error);
    }
}

let savedTheme = "light";

try {
    savedTheme = localStorage.getItem("newsHubTheme") || "light";
} catch (error) {
    console.error("Unable to read theme:", error);
}

applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
}


/* =====================================================
   MOBILE NAVIGATION
   ===================================================== */

const mobileMenu = document.getElementById("mobileMenu");
const mainNav = document.getElementById("mainNav");

if (mobileMenu && mainNav) {

    mobileMenu.addEventListener("click", () => {

        const isOpen = mainNav.classList.toggle("open");

        mobileMenu.textContent = isOpen ? "✕" : "☰";

        mobileMenu.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        mobileMenu.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
    });

    // Close menu after clicking a navigation link
    mainNav.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            mainNav.classList.remove("open");

            mobileMenu.textContent = "☰";

            mobileMenu.setAttribute("aria-expanded", "false");

            mobileMenu.setAttribute(
                "aria-label",
                "Open navigation menu"
            );
        });

    });

    // Close menu with Escape key
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            mainNav.classList.remove("open");

            mobileMenu.textContent = "☰";

            mobileMenu.setAttribute("aria-expanded", "false");
        }

    });

    // Close menu when clicking outside
    document.addEventListener("click", event => {

        if (
            !mainNav.contains(event.target) &&
            !mobileMenu.contains(event.target)
        ) {

            mainNav.classList.remove("open");

            mobileMenu.textContent = "☰";

            mobileMenu.setAttribute("aria-expanded", "false");
        }

    });
}


/* =====================================================
   CURRENT DATE
   ===================================================== */

function updateCurrentDate() {

    const dateElement = document.getElementById("currentDate");

    if (!dateElement) return;

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

updateCurrentDate();


/* =====================================================
   LANGUAGE SUPPORT FOUNDATION
   ===================================================== */

function getLanguage() {

    try {
        const language =
            localStorage.getItem("newsHubLanguage") || "en";

        return language === "hi" ? "hi" : "en";

    } catch (error) {
        return "en";
    }
}


/* =====================================================
   LIVE NEWS SEARCH
   ===================================================== */

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

let searchResultsContainer =
    document.getElementById("searchResults");

if (!searchResultsContainer && searchInput) {

    searchResultsContainer = document.createElement("section");

    searchResultsContainer.id = "searchResults";
    searchResultsContainer.className = "all-news-section";

    searchInput.closest(".search-container")
        ?.insertAdjacentElement(
            "afterend",
            searchResultsContainer
        );
}

function showSearchMessage(message) {

    if (!searchResultsContainer) return;

    searchResultsContainer.innerHTML = "";

    const messageElement = document.createElement("p");

    messageElement.className = "search-message";
    messageElement.textContent = message;

    searchResultsContainer.appendChild(messageElement);
}


/* =====================================================
   CREATE NEWS CARD
   ===================================================== */

function createNewsCard(article) {

    const card = document.createElement("article");

    card.className = "news-card";

    // Article Image
    if (article.image) {

        const image = document.createElement("img");

        image.className = "news-image";
        image.src = article.image;
        image.alt = article.title || "News image";
        image.loading = "lazy";

        image.onerror = () => {
            image.style.display = "none";
        };

        card.appendChild(image);
    }

    // Category
    const category = document.createElement("span");

    category.className = "category-label";
    category.textContent = "NEWS";

    card.appendChild(category);

    // Title
    const title = document.createElement("h3");

    title.textContent = article.title || "News Article";

    card.appendChild(title);

    // Description
    const description = document.createElement("p");

    description.textContent =
        article.description ||
        "Read the original story for more details.";

    card.appendChild(description);

    // Source
    if (article.source?.name || article.source) {

        const source = document.createElement("small");

        source.textContent =
            "Source: " +
            (article.source?.name || article.source);

        card.appendChild(source);
    }

    // Original Article URL
    const originalUrl = article.url || article.original_url || "";

    if (originalUrl) {

        const readLink = document.createElement("a");

        const articleParams = new URLSearchParams({

            title: article.title || "",

            description: article.description || "",

            content: article.content || "",

            image: article.image || "",

            source:
                article.source?.name ||
                article.source ||
                "News Source",

            published:
                article.publishedAt ||
                article.published ||
                "",

            original_url: originalUrl
        });

        readLink.href = "/article?" + articleParams.toString();

        readLink.textContent = "Read Full News →";

        card.appendChild(readLink);

        // Bookmark Button
        const bookmarkButton = document.createElement("button");

        bookmarkButton.type = "button";

        bookmarkButton.className = "bookmark-btn";

        bookmarkButton.dataset.title = article.title || "";

        bookmarkButton.dataset.url = originalUrl;

        bookmarkButton.dataset.image = article.image || "";

        bookmarkButton.dataset.description =
            article.description || "";

        bookmarkButton.dataset.source =
            article.source?.name || article.source || "";

        bookmarkButton.dataset.content =
            article.content || "";

        bookmarkButton.dataset.published =
            article.publishedAt || article.published || "";

        bookmarkButton.textContent = "♡ Save News";

        card.appendChild(bookmarkButton);
    }

    return card;
}


/* =====================================================
   SEARCH FUNCTION
   ===================================================== */

async function searchNews() {

    if (!searchInput || !searchResultsContainer) return;

    const query = searchInput.value.trim();

    if (query.length < 2) {

        showSearchMessage(
            "Please enter at least 2 characters."
        );

        return;
    }

    if (searchButton) {

        searchButton.disabled = true;
        searchButton.textContent = "Searching...";
    }

    showSearchMessage("Fetching latest news...");

    try {

        const language = getLanguage();

        const response = await fetch(
            `/api/search?q=${encodeURIComponent(query)}&lang=${language}`
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error || "Search failed."
            );
        }

        const articles = data.articles || [];

        searchResultsContainer.innerHTML = "";

        const heading = document.createElement("h2");

        heading.textContent = `Search Results for "${query}"`;

        searchResultsContainer.appendChild(heading);

        if (articles.length === 0) {

            showSearchMessage(
                "No news found. Try another search."
            );

            return;
        }

        const count = document.createElement("p");

        count.textContent =
            `${articles.length} articles found`;

        searchResultsContainer.appendChild(count);

        const container = document.createElement("div");

        container.className = "news-container";

        articles.forEach(article => {

            container.appendChild(
                createNewsCard(article)
            );

        });

        searchResultsContainer.appendChild(container);

        updateBookmarkButtons();

        searchResultsContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        console.error("Search error:", error);

        showSearchMessage(
            error.message || "Unable to search news."
        );

    } finally {

        if (searchButton) {

            searchButton.disabled = false;
            searchButton.textContent = "Search";
        }
    }
}


/* =====================================================
   SEARCH EVENTS
   ===================================================== */

if (searchButton && searchInput) {

    searchButton.addEventListener("click", searchNews);

    searchInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            searchNews();
        }

    });
}


/* =====================================================
   BOOKMARK MANAGEMENT
   ===================================================== */

function getBookmarks() {

    return getStorage("newsHubBookmarks", []);
}

function saveBookmarks(bookmarks) {

    setStorage("newsHubBookmarks", bookmarks);
}

function updateBookmarkButtons() {

    const bookmarks = getBookmarks();

    document.querySelectorAll(".bookmark-btn").forEach(button => {

        const articleUrl = button.dataset.url;

        const isSaved = bookmarks.some(
            article => article.url === articleUrl
        );

        button.textContent =
            isSaved ? "♥ Saved" : "♡ Save News";

        button.classList.toggle("saved", isSaved);
    });
}


/* =====================================================
   BOOKMARK BUTTON EVENTS
   ===================================================== */

document.addEventListener("click", event => {

    const button = event.target.closest(".bookmark-btn");

    if (!button) return;

    const article = {

        title: button.dataset.title || "News Article",

        url: button.dataset.url,

        image: button.dataset.image || "",

        description: button.dataset.description || "",

        source: button.dataset.source || "",

        content: button.dataset.content || "",

        published: button.dataset.published || ""
    };

    if (!article.url) return;

    let bookmarks = getBookmarks();

    const alreadySaved = bookmarks.some(
        item => item.url === article.url
    );

    if (alreadySaved) {

        bookmarks = bookmarks.filter(
            item => item.url !== article.url
        );

    } else {

        bookmarks.push(article);
    }

    saveBookmarks(bookmarks);

    updateBookmarkButtons();

    if (document.getElementById("bookmarkContainer")) {

        displayBookmarks();
    }

});


/* =====================================================
   DISPLAY SAVED BOOKMARKS
   ===================================================== */

function displayBookmarks() {

    const container =
        document.getElementById("bookmarkContainer");

    const emptyMessage =
        document.getElementById("emptyBookmarks");

    if (!container || !emptyMessage) return;

    const bookmarks = getBookmarks();

    container.innerHTML = "";

    if (bookmarks.length === 0) {

        emptyMessage.style.display = "block";

        return;
    }

    emptyMessage.style.display = "none";

    bookmarks.forEach(article => {

        const card = createNewsCard(article);

        const removeButton =
            card.querySelector(".bookmark-btn");

        if (removeButton) {

            removeButton.textContent = "✕ Remove Bookmark";

            removeButton.classList.add("saved");
        }

        container.appendChild(card);

    });

    updateBookmarkButtons();
}


/* =====================================================
   RECENTLY VIEWED NEWS
   ===================================================== */

function getRecentlyViewed() {

    return getStorage("newsHubRecentlyViewed", []);
}

function saveRecentlyViewed(article) {

    if (!article.url) return;

    let recent = getRecentlyViewed();

    recent = recent.filter(
        item => item.url !== article.url
    );

    recent.unshift(article);

    recent = recent.slice(0, 20);

    setStorage("newsHubRecentlyViewed", recent);
}


/* =====================================================
   RECENTLY VIEWED EVENT
   ===================================================== */

document.addEventListener("click", event => {

    const link = event.target.closest('a[href*="/article"]');

    if (!link) return;

    try {

        const url = new URL(
            link.href,
            window.location.origin
        );

        saveRecentlyViewed({

            title:
                url.searchParams.get("title") ||
                "News Article",

            url:
                url.searchParams.get("original_url") || "",

            image:
                url.searchParams.get("image") || "",

            description:
                url.searchParams.get("description") || "",

            content:
                url.searchParams.get("content") || "",

            source:
                url.searchParams.get("source") || "",

            published:
                url.searchParams.get("published") || ""
        });

    } catch (error) {

        console.error("Recently viewed error:", error);
    }

});


/* =====================================================
   DISPLAY RECENTLY VIEWED
   ===================================================== */

function displayRecentlyViewed() {

    const container =
        document.getElementById("recentlyViewedContainer");

    const emptyMessage =
        document.getElementById("emptyRecentlyViewed");

    if (!container || !emptyMessage) return;

    const recent = getRecentlyViewed();

    container.innerHTML = "";

    if (recent.length === 0) {

        emptyMessage.style.display = "block";

        return;
    }

    emptyMessage.style.display = "none";

    recent.forEach(article => {

        container.appendChild(
            createNewsCard(article)
        );

    });

    updateBookmarkButtons();
}


/* =====================================================
   CLEAR RECENTLY VIEWED
   ===================================================== */

document.addEventListener("click", event => {

    const clearButton = event.target.closest(".clear-recent");

    if (!clearButton) return;

    setStorage("newsHubRecentlyViewed", []);

    displayRecentlyViewed();
});


/* =====================================================
   INITIALIZE NEWS HUB
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    updateBookmarkButtons();

    displayBookmarks();

    displayRecentlyViewed();

    updateCurrentDate();

});

