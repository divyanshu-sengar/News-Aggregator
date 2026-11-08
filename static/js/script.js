
// =====================================
// NEWS HUB - COMPLETE JAVASCRIPT
// =====================================

console.log("News Hub JavaScript connected successfully!");

// =====================================
// DARK MODE
// =====================================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {

    document.documentElement.setAttribute("data-theme", theme);

    if (themeToggle) {
        themeToggle.textContent =
            theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
    }

    localStorage.setItem("newsHubTheme", theme);
}

const savedTheme = localStorage.getItem("newsHubTheme") || "light";

applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {

        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        applyTheme(currentTheme === "dark" ? "light" : "dark");

    });
}


// =====================================
// SEARCH NEWS
// =====================================

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const newsCards = document.querySelectorAll(".news-card");

function filterNews() {

    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    let visibleCount = 0;

    newsCards.forEach((card) => {

        const cardText = card.innerText.toLowerCase();

        if (cardText.includes(searchText)) {
            card.style.display = "";
            visibleCount++;
        } else {
            card.style.display = "none";
        }

    });

    let noResults = document.getElementById("noResults");

    if (!noResults && newsCards.length > 0) {
        noResults = document.createElement("p");
        noResults.id = "noResults";
        noResults.textContent = "No matching news found.";
        noResults.style.textAlign = "center";
        noResults.style.margin = "20px";

        document.querySelector(".news-container")
            .appendChild(noResults);
    }

    if (noResults) {
        noResults.style.display =
            visibleCount === 0 ? "block" : "none";
    }
}

if (searchButton && searchInput) {

    searchButton.addEventListener("click", filterNews);

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            filterNews();
        }
    });

}


// =====================================
// BOOKMARK STORAGE
// =====================================

function getBookmarks() {

    try {
        return JSON.parse(
            localStorage.getItem("newsHubBookmarks")
        ) || [];
    } catch (error) {
        console.error("Unable to read bookmarks:", error);
        return [];
    }

}

function saveBookmarks(bookmarks) {

    localStorage.setItem(
        "newsHubBookmarks",
        JSON.stringify(bookmarks)
    );

}


// =====================================
// UPDATE BOOKMARK BUTTONS
// =====================================

function updateBookmarkButtons() {

    const bookmarks = getBookmarks();

    document.querySelectorAll(".bookmark-btn").forEach((button) => {

        const articleUrl = button.dataset.url;

        const isSaved = bookmarks.some(
            (item) => item.url === articleUrl
        );

        button.textContent = isSaved
            ? "♥ Saved"
            : "♡ Save News";

        button.classList.toggle("saved", isSaved);

    });

}


// =====================================
// SAVE / REMOVE BOOKMARK
// =====================================

document.querySelectorAll(".bookmark-btn").forEach((button) => {

    button.addEventListener("click", () => {

        const article = {
            title: button.dataset.title,
            url: button.dataset.url,
            image: button.dataset.image,
            description:
                button.closest("article").querySelector("p")?.innerText || ""
        };

        let bookmarks = getBookmarks();

        const alreadySaved = bookmarks.some(
            (item) => item.url === article.url
        );

        if (alreadySaved) {

            bookmarks = bookmarks.filter(
                (item) => item.url !== article.url
            );

            saveBookmarks(bookmarks);

            alert("News removed from bookmarks!");

        } else {

            bookmarks.push(article);

            saveBookmarks(bookmarks);

            alert("News saved to bookmarks!");

        }

        updateBookmarkButtons();

    });

});


// =====================================
// DISPLAY SAVED BOOKMARKS
// =====================================

function displayBookmarks() {

    const container =
        document.getElementById("bookmarkContainer");

    const emptyMessage =
        document.getElementById("emptyBookmarks");

    if (!container || !emptyMessage) {
        return;
    }

    const bookmarks = getBookmarks();

    container.innerHTML = "";

    if (bookmarks.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    bookmarks.forEach((article, index) => {

        const card = document.createElement("article");
        card.className = "news-card";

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

        const label = document.createElement("span");
        label.textContent = "SAVED NEWS";
        card.appendChild(label);

        const title = document.createElement("h3");
        title.textContent = article.title || "News Article";
        card.appendChild(title);

        const description = document.createElement("p");
        description.textContent =
            article.description || "Read the original story for more details.";
        card.appendChild(description);

        const readLink = document.createElement("a");
        readLink.href = article.url || "#";
        readLink.target = "_blank";
        readLink.rel = "noopener noreferrer";
        readLink.textContent = "Read Original News →";
        card.appendChild(readLink);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "bookmark-btn saved";
        removeButton.textContent = "✕ Remove Bookmark";

        removeButton.addEventListener("click", () => {

            const currentBookmarks = getBookmarks();

            currentBookmarks.splice(index, 1);

            saveBookmarks(currentBookmarks);

            displayBookmarks();

        });

        card.appendChild(removeButton);

        container.appendChild(card);

    });

}


// =====================================
// INITIALIZE
// =====================================

updateBookmarkButtons();
displayBookmarks();
