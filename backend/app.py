import os
from bson import ObjectId
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from pymongo import MongoClient

load_dotenv()


def create_app():
    app = Flask(__name__)

    mongo_uri = os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017/fsow_db")
    mongo_client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
    db = mongo_client.get_default_database()

    cors_origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:5174,http://127.0.0.1:5174",
    ).split(",")
    CORS(app, origins=[origin.strip() for origin in cors_origins])

    @app.get("/api/health")
    def health():
        try:
            mongo_client.admin.command("ping")
            database_status = "connected"
        except Exception:
            database_status = "disconnected"
        return jsonify({"status": "ok", "database": database_status})

    @app.get("/api/restaurants")
    def restaurants():
        restaurant_list = list(db.restaurants.find({}).sort("name", 1))
        for restaurant in restaurant_list:
            restaurant["_id"] = str(restaurant["_id"])
        return jsonify({"restaurants": restaurant_list})

    @app.get("/api/restaurants/<restaurant_id>/menu")
    def restaurant_menu(restaurant_id):
        try:
            restaurant = db.restaurants.find_one(
                {"_id": ObjectId(restaurant_id)}
            )
        except Exception:
            restaurant = None

        if restaurant is None and restaurant_id == "demo":
            restaurant = db.restaurants.find_one({"name": "Spice Junction"})
            if restaurant is None:
                restaurant = db.restaurants.find_one({})

        if restaurant is None:
            return jsonify({"error": "Restaurant not found"}), 404

        restaurant["_id"] = str(restaurant["_id"])
        items = list(
            db.menu_items.find(
                {
                    "restaurantId": ObjectId(str(restaurant["_id"])),
                    "isAvailable": True,
                }
            ).sort([("category", 1), ("name", 1)])
        )

        grouped_menu = {}
        for item in items:
            item["_id"] = str(item["_id"])
            item["restaurantId"] = str(item["restaurantId"])
            grouped_menu.setdefault(item["category"], []).append(item)

        return jsonify(
            {
                "restaurant": restaurant,
                "menu": grouped_menu,
                "categories": list(grouped_menu),
            }
        )

    @app.errorhandler(500)
    def internal_error(_error):
        return jsonify({"error": "Internal server error"}), 500

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=True)

