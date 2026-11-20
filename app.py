
from flask import Flask, render_template, request, jsonify
import requests
import os
from dotenv import load_dotenv

app = Flask(__name__)
load_dotenv()

GNEWS_API_KEY = os.getenv("GNEWS_API_KEY")

CATEGORIES = {
    "technology": "technology",
    "sports": "sports",
    "business": "business",
    "entertainment": "entertainment"
}

# Official broadcaster Live TV destinations
LIVE_CHANNELS = [
    {
        "name": "NDTV Live TV",
        "language": "English",
        "description": "Official NDTV live news broadcast.",
        "url": "https://www.ndtv.com/livetv-ndtv24x7",
        "source": "NDTV"
    },
    {
        "name": "ABP News Live",
        "language": "Hindi",
        "description": "Watch official ABP News live coverage.",
        "url": "https://www.abplive.com/live-tv",
        "source": "ABP Live"
    },
    {
        "name": "DD News",
        "language": "Hindi / English",
        "description": "Official public broadcaster news channel.",
        "url": "https://www.youtube.com/@DDNews/live",
        "source": "Prasar Bharati"
    },
    {
        "name": "Prasar Bharati WAVES",
        "language": "Multiple languages",
        "description": "Official platform for Doordarshan live TV channels.",
        "url": "https://prasarbharati.gov.in/en/waves/",
        "source": "Prasar Bharati"
    }
]


# =====================================
# HOME PAGE
# =====================================

@app.route("/")
def home():
    return render_template("index.html")


# =====================================
# NEWS PAGE
# =====================================

@app.route("/news")
def news():

    selected_category = request.args.get(
        "category", "all"
    ).lower()

    selected_language = request.args.get(
        "lang", "en"
    ).lower()

    if selected_language not in ("en", "hi"):
        selected_language = "en"

    articles = []
    trending_articles = []
    error_message = None

    try:

        if not GNEWS_API_KEY:
            raise ValueError(
                "GNEWS_API_KEY missing in .env file"
            )

        params = {
            "country": "in",
            "lang": selected_language,
            "max": 10,
            "apikey": GNEWS_API_KEY
        }

        if selected_category in CATEGORIES:
            params["category"] = CATEGORIES[selected_category]
        else:
            selected_category = "all"

        response = requests.get(
            "https://gnews.io/api/v4/top-headlines",
            params=params,
            timeout=20
        )

        response.raise_for_status()

        data = response.json()

        articles = data.get("articles", [])
        trending_articles = articles[:3]

    except requests.exceptions.RequestException as error:

        error_message = (
            "Unable to fetch news. Please check your API connection."
        )

        app.logger.error("GNews error: %s", error)

    except ValueError as error:

        error_message = str(error)
        app.logger.error("Configuration error: %s", error)

    return render_template(
        "news.html",
        articles=articles,
        trending_articles=trending_articles,
        error_message=error_message,
        selected_category=selected_category,
        selected_language=selected_language,
        live_channels=LIVE_CHANNELS
    )


# =====================================
# OFFICIAL LIVE TV PAGE
# =====================================

@app.route("/videos")
def videos():

    return render_template(
        "videos.html",
        live_channels=LIVE_CHANNELS
    )


# =====================================
# NEWS SEARCH API
# =====================================

@app.route("/api/search")
def search_news():

    query = request.args.get("q", "").strip()

    language = request.args.get(
        "lang", "en"
    ).lower()

    if len(query) < 2:
        return jsonify({
            "articles": [],
            "error": "Please enter at least 2 characters."
        }), 400

    if language not in ("en", "hi"):
        language = "en"

    if not GNEWS_API_KEY:
        return jsonify({
            "articles": [],
            "error": "GNews API key is not configured."
        }), 503

    try:

        response = requests.get(
            "https://gnews.io/api/v4/search",
            params={
                "q": query,
                "country": "in",
                "lang": language,
                "max": 10,
                "apikey": GNEWS_API_KEY
            },
            timeout=20
        )

        response.raise_for_status()

        data = response.json()

        return jsonify({
            "articles": data.get("articles", []),
            "totalArticles": data.get("totalArticles", 0)
        })

    except requests.exceptions.RequestException as error:

        app.logger.error(
            "GNews search failed: %s", error
        )

        return jsonify({
            "articles": [],
            "error": "Unable to fetch search results. Please try again."
        }), 502


# =====================================
# ARTICLE PAGE
# =====================================

@app.route("/article")
def article():

    article_data = {
        "title": request.args.get("title", "News Article"),
        "description": request.args.get("description", ""),
        "content": request.args.get("content", ""),
        "image": request.args.get("image", ""),
        "source": request.args.get("source", "News Source"),
        "published": request.args.get("published", ""),
        "original_url": request.args.get("original_url", "")
    }

    return render_template(
        "article.html",
        article=article_data
    )


# =====================================
# BOOKMARKS PAGE
# =====================================

@app.route("/bookmarks")
def bookmarks():
    return render_template("bookmarks.html")


# =====================================
# RECENTLY VIEWED PAGE
# =====================================

@app.route("/recently-viewed")
def recently_viewed():
    return render_template("recently_viewed.html")


# =====================================
# RUN APPLICATION
# =====================================

if __name__ == "__main__":

    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )
