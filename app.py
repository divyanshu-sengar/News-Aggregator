
from flask import Flask, render_template, request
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


@app.route("/")
def home():
    return render_template("index.html")


# =====================================
# NEWS PAGE
# =====================================

@app.route("/news")
def news():

    selected_category = request.args.get("category", "all").lower()

    url = "https://gnews.io/api/v4/top-headlines"

    params = {
        "country": "in",
        "lang": "en",
        "max": 10,
        "apikey": GNEWS_API_KEY
    }

    if selected_category in CATEGORIES:
        params["category"] = CATEGORIES[selected_category]
    else:
        selected_category = "all"

    articles = []
    trending_articles = []
    error_message = None

    try:
        if not GNEWS_API_KEY:
            raise ValueError("GNEWS_API_KEY missing in .env file")

        response = requests.get(url, params=params, timeout=20)
        response.raise_for_status()

        data = response.json()

        articles = data.get("articles", [])
        trending_articles = articles[:3]

        print("Selected Category:", selected_category)
        print("Total Articles:", len(articles))

    except requests.exceptions.HTTPError as error:
        error_message = "News API request failed. Please check your API key or plan."
        print("GNews HTTP Error:", error)

    except requests.exceptions.RequestException as error:
        error_message = "Unable to connect to GNews API."
        print("API Connection Error:", error)

    except ValueError as error:
        error_message = str(error)
        print("Configuration Error:", error)

    return render_template(
        "news.html",
        articles=articles,
        trending_articles=trending_articles,
        error_message=error_message,
        selected_category=selected_category
    )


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

    return render_template("article.html", article=article_data)


# =====================================
# MY BOOKMARKS PAGE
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


if __name__ == "__main__":
    app.run(debug=True)
