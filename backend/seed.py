import os

from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

client = MongoClient(
    os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27017/fsow_db"),
    serverSelectionTimeoutMS=5000,
)
db = client.get_default_database()

db.restaurants.delete_many({})
db.menu_items.delete_many({})


def portion_sizes(regular_extra=0, large_extra=80, half=True):
    if half:
        return [
            {"name": "Half", "extraPrice": 0},
            {"name": "Full", "extraPrice": regular_extra or 70},
        ]
    return [
        {"name": "Regular", "extraPrice": regular_extra},
        {"name": "Large", "extraPrice": large_extra},
    ]


def savory_customizations(
    portion_extra=70,
    add_ons=None,
):
    return {
        "portionSizes": portion_sizes(portion_extra, 80),
        "spiceLevels": ["Mild", "Medium", "Spicy", "Extra Spicy"],
        "addOns": add_ons
        or [
            {"name": "Extra Cheese", "price": 35},
            {"name": "Extra Raita", "price": 25},
            {"name": "Boondi", "price": 20},
        ],
    }


def beverage_customizations(add_ons=None):
    return {
        "portionSizes": [
            {"name": "Regular", "extraPrice": 0},
            {"name": "Large", "extraPrice": 35},
        ],
        "spiceLevels": [],
        "addOns": add_ons
        or [
            {"name": "Ice Cream Scoop", "price": 40},
            {"name": "Extra Ice", "price": 10},
        ],
    }


def dessert_customizations(add_ons=None):
    return {
        "portionSizes": [
            {"name": "Regular", "extraPrice": 0},
            {"name": "Large", "extraPrice": 60},
        ],
        "spiceLevels": [],
        "addOns": add_ons
        or [
            {"name": "Ice Cream Scoop", "price": 40},
            {"name": "Chocolate Sauce", "price": 25},
        ],
    }


restaurants = [
    {
        "_id": ObjectId(),
        "name": "Spice Junction",
        "description": "Bold North Indian flavours, Hyderabadi biryanis and modern Indian favourites.",
        "cuisine": ["North Indian", "Hyderabadi", "Biryani"],
        "address": "42 MG Road, Bengaluru",
        "coverImage": "/images/spice-junction-banner.jpg",
        "rating": 4.6,
        "deliveryTime": "25-30 min",
        "offers": ["30% off up to ₹75", "Free delivery above ₹299"],
    },
    {
        "_id": ObjectId(),
        "name": "The Biryani House",
        "description": "Slow-cooked dum biryanis, kebabs and comforting Indian curries.",
        "cuisine": ["Biryani", "Kebabs", "Mughlai"],
        "address": "18 Residency Road, Bengaluru",
        "coverImage": "/images/pexels-captain-11236819.jpg",
        "logoImage": "/images/The%20Biryani%20House.webp",
        "rating": 4.5,
        "deliveryTime": "20-25 min",
        "offers": ["20% off above ₹299", "Free extra raita"],
    },
    {
        "_id": ObjectId(),
        "name": "Urban Juice & Grill",
        "description": "Fresh juices, shakes, grilled bites and café-style desserts.",
        "cuisine": ["Beverages", "Cafe", "Continental"],
        "address": "7 Indiranagar 100 Feet Road, Bengaluru",
        "coverImage": "/images/fresh%20watermelon%20juice.webp",
        "rating": 4.4,
        "deliveryTime": "15-20 min",
        "offers": ["Buy 1 Get 1 on select juices", "No service fee"],
    },
]

db.restaurants.insert_many(restaurants)
spice_junction, biryani_house, urban_grill = restaurants

spice_menu = [
    {
        "name": "Paneer Tikka Angara",
        "description": "Charred paneer, bell peppers and onions in a smoky angara marinade.",
        "price": 240,
        "category": "Starters",
        "isVeg": True,
        "image": "/images/Paneer Tikka Angara.webp",
    },
    {
        "name": "Crispy Chilli Baby Corn",
        "description": "Crunchy baby corn tossed with chilli, garlic and spring onion.",
        "price": 210,
        "category": "Starters",
        "isVeg": True,
        "image": "/images/Crispy Chilli Baby Corn.webp",
    },
    {
        "name": "Chicken 65 Hyderabadi",
        "description": "Fiery South Indian-style chicken with curry leaves and red chilli.",
        "price": 270,
        "category": "Starters",
        "isVeg": False,
        "image": "/images/Chicken 65 Hyderabadi.webp",
    },
    {
        "name": "Tandoori Chicken Wings",
        "description": "Clay-oven roasted wings with yoghurt, spices and mint chutney.",
        "price": 290,
        "category": "Starters",
        "isVeg": False,
        "image": "/images/Tandoori Chicken Wings.webp",
    },
    {
        "name": "Paneer Butter Masala",
        "description": "Soft paneer cubes in a rich, creamy tomato and cashew gravy.",
        "price": 260,
        "category": "Main Course",
        "isVeg": True,
        "image": "/images/Paneer Butter Masala.webp",
    },
    {
        "name": "Dal Makhani",
        "description": "Slow-cooked black lentils finished with butter and cream.",
        "price": 220,
        "category": "Main Course",
        "isVeg": True,
        "image": "/images/Dal Makhani.webp",
    },
    {
        "name": "Butter Chicken Masala",
        "description": "Tandoori chicken simmered in a silky butter tomato gravy.",
        "price": 320,
        "category": "Main Course",
        "isVeg": False,
        "image": "/images/Butter Chicken Masala.webp",
    },
    {
        "name": "Chettinad Chicken Curry",
        "description": "South Indian chicken curry with black pepper and roasted spices.",
        "price": 310,
        "category": "Main Course",
        "isVeg": False,
        "image": "/images/Chettinad Chicken Curry.webp",
    },
    {
        "name": "Hyderabadi Chicken Dum Biryani",
        "description": "Basmati rice and marinated chicken slow-cooked in the dum style.",
        "price": 299,
        "category": "Biryani & Rice",
        "isVeg": False,
        "image": "/images/Hyderabadi Chicken Dum Biryani.webp",
    },
    {
        "name": "Subz Veg Dum Biryani",
        "description": "Fragrant basmati rice layered with garden vegetables and saffron.",
        "price": 239,
        "category": "Biryani & Rice",
        "isVeg": True,
        "image": "/images/Subz Veg Dum Biryani.webp",
    },
    {
        "name": "Jeera Rice & Garlic Naan Combo",
        "description": "Fluffy jeera rice paired with two oven-fresh garlic naan.",
        "price": 180,
        "category": "Biryani & Rice",
        "isVeg": True,
        "image": "/images/Jeera Rice & Garlic Naan Combo.webp",
    },
    {
        "name": "Fresh Watermelon Mint Juice",
        "description": "Freshly pressed watermelon with mint and a squeeze of lime.",
        "price": 90,
        "category": "Fresh Juices & Beverages",
        "isVeg": True,
        "image": "/images/fresh%20watermelon%20juice.webp",
    },
    {
        "name": "Alphonso Mango Thick Shake",
        "description": "Alphonso mango pulp blended with chilled milk and cream.",
        "price": 140,
        "category": "Fresh Juices & Beverages",
        "isVeg": True,
        "image": "/images/OIP.webp",
    },
    {
        "name": "Lime Mint Cooler / Virgin Mojito",
        "description": "Fresh lime, mint, crushed ice and sparkling soda.",
        "price": 110,
        "category": "Fresh Juices & Beverages",
        "isVeg": True,
        "image": "/images/Lime Mint Cooler.webp",
    },
    {
        "name": "Rose Falooda with Ice Cream",
        "description": "Rose milk, basil seeds, falooda noodles and vanilla ice cream.",
        "price": 150,
        "category": "Fresh Juices & Beverages",
        "isVeg": True,
        "image": "/images/Rose Falooda with Ice Cream.webp",
    },
    {
        "name": "Filter Coffee / Masala Chai",
        "description": "South Indian filter coffee or aromatic masala chai.",
        "price": 70,
        "category": "Fresh Juices & Beverages",
        "isVeg": True,
        "image": "/images/Filter Coffee.webp",
    },
    {
        "name": "Warm Gulab Jamun (2 Pcs)",
        "description": "Two warm khoya dumplings soaked in cardamom saffron syrup.",
        "price": 99,
        "category": "Desserts",
        "isVeg": True,
        "image": "/images/warm-gulab-jamun.png",
    },
    {
        "name": "Sizzling Chocolate Brownie",
        "description": "Warm chocolate brownie with chocolate sauce and vanilla ice cream.",
        "price": 179,
        "category": "Desserts",
        "isVeg": True,
        "image": "/images/Sizzling Chocolate Brownie.webp",
    },
]

items = []
category_images = {
    "Starters": "/images/image-fallback.svg",
    "Main Course": "/images/image-fallback.svg",
    "Biryani & Rice": "/images/image-fallback.svg",
    "Fresh Juices & Beverages": "/images/image-fallback.svg",
    "Desserts": "/images/image-fallback.svg",
}

for dish in spice_menu:
    if dish["category"] in {"Fresh Juices & Beverages"}:
        customizations = beverage_customizations(
            [
                {"name": "Ice Cream Scoop", "price": 40},
                {"name": "Extra Mint", "price": 10},
            ]
        )
    elif dish["category"] == "Desserts":
        customizations = dessert_customizations()
    else:
        customizations = savory_customizations(
            add_ons=[
                {"name": "Extra Cheese", "price": 35},
                {"name": "Extra Raita", "price": 25},
                {"name": "Boondi", "price": 20},
            ]
        )

    if dish["name"] == "Warm Gulab Jamun (2 Pcs)":
        dish["image"] = "/images/warm-gulab-jamun.png"
    elif dish["name"] == "Fresh Watermelon Mint Juice":
        dish["image"] = "/images/fresh%20watermelon%20juice.webp"
    elif dish["name"] == "Alphonso Mango Thick Shake":
        dish["image"] = "/images/OIP.webp"
    elif dish["image"].startswith("https://"):
        dish["image"] = category_images[dish["category"]]

    items.append(
        {
            "_id": ObjectId(),
            "restaurantId": spice_junction["_id"],
            "isAvailable": True,
            "customizations": customizations,
            **dish,
        }
    )

secondary_menu = [
    ("Chicken Dum Biryani", "Long-grain basmati rice and tender chicken.", 289, "Biryani & Rice", False, "/images/Chicken%20Dum%20Biryani.webp"),
    ("Paneer Dum Biryani", "Aromatic rice, paneer and saffron.", 229, "Biryani & Rice", True, "/images/Paneer%20Dum%20Biryani.webp"),
    ("Galouti Kebab", "Soft, spiced lamb kebabs with roomali roti.", 270, "Starters", False, "/images/Galouti%20Kebab.webp"),
    ("Tandoori Paneer Tikka", "Charred paneer with peppers and mint.", 230, "Starters", True, "/images/Tandoori%20Paneer%20Tikka.webp"),
    ("Nalli Nihari", "Slow-cooked lamb shank in a deep, aromatic gravy.", 340, "Main Course", False, "/images/Nalli%20Nihari.webp"),
    ("Dal Bukhara", "Creamy overnight-cooked black lentils.", 210, "Main Course", True, "/images/Dal%20Bukhara.webp"),
    ("Fresh Lime Soda", "Sweet or salted lime soda.", 80, "Fresh Juices & Beverages", True, "/images/Fresh%20Lime%20Soda.webp"),
    ("Kesar Pista Kulfi", "Traditional frozen pistachio and saffron kulfi.", 120, "Desserts", True, "/images/Kesar%20Pista%20Kulfi.webp"),
]

for restaurant in (biryani_house, urban_grill):
    for name, description, price, category, is_veg, image in secondary_menu:
        if restaurant is urban_grill and category not in {
            "Fresh Juices & Beverages",
            "Desserts",
            "Starters",
        }:
            continue

        if category in {"Fresh Juices & Beverages"}:
            customizations = beverage_customizations()
        elif category == "Desserts":
            customizations = dessert_customizations()
        else:
            customizations = savory_customizations()

        items.append(
            {
                "_id": ObjectId(),
                "restaurantId": restaurant["_id"],
                "name": name,
                "description": description,
                "price": price,
                "category": category,
                "isVeg": is_veg,
                "image": image or category_images[category],
                "isAvailable": True,
                "customizations": customizations,
            }
        )

db.menu_items.insert_many(items)
print(
    f"Seeded {len(restaurants)} restaurants and "
    f"{len(items)} menu items into database '{db.name}'."
)
