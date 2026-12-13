# FSOW — Food Service on the Web

**Crave It. Order It. Track It.**

**FSOW (Food Service on the Web)** is a centralized, full-stack food discovery and online ordering web application inspired by leading platforms like Swiggy and Zomato. It connects hungry customers with local restaurants, cloud kitchens, and food outlets, allowing users to browse menus, customize dishes, apply promo codes, and track their orders in real time from a single unified web platform.

The platform empowers customers to discover nearby eateries effortlessly while providing restaurant partners and administrators with dedicated tools to manage menus, fulfill incoming orders, and oversee platform operations.

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [Proposed Solution](#2-proposed-solution)
3. [Main Objectives](#3-main-objectives)
4. [Six Major Modules](#4-six-major-modules)
   - [Module 1: User Authentication & Profile Management](#module-1-user-authentication--profile-management)
   - [Module 2: Home & Restaurant Discovery](#module-2-home--restaurant-discovery)
   - [Module 3: Restaurant Menu & Dish Customization](#module-3-restaurant-menu--dish-customization)
   - [Module 4: Cart, Coupons & Checkout Management](#module-4-cart-coupons--checkout-management)
   - [Module 5: Order Tracking, History & Reviews](#module-5-order-tracking-history--reviews)
   - [Module 6: Restaurant Partner & Admin Dashboard](#module-6-restaurant-partner--admin-dashboard)
5. [Cuisine & Food Categories](#5-cuisine--food-categories)
6. [Unique Features](#6-unique-features)
7. [Technology Stack](#7-technology-stack)
8. [Database Architecture](#8-database-architecture)
9. [Application Workflow](#9-application-workflow)
10. [Project Development Phases](#10-project-development-phases)
11. [Team Member Allocation](#11-team-member-allocation)
12. [Future Enhancements](#12-future-enhancements)
13. [Expected Outcome](#13-expected-outcome)
14. [Project Information](#14-project-information)

---

## 1. Problem Statement

Customers looking to order meals online or explore dining options in a city often face fragmented and inefficient ordering experiences.

**For example:**

- Customers do not know which nearby restaurants are currently open and accepting orders.
- Calling individual restaurants by phone leads to miscommunication over dish customizations, pricing, and delivery addresses.
- Users lack visibility into whether their food is being prepared or is out for delivery.
- Small and mid-sized local restaurants struggle to manage digital menus, stock availability, and incoming order queues without an organized dashboard.

There is a need for a centralized, intuitive web platform that brings restaurant discovery, interactive menu customization, transparent billing, and real-time order status tracking together in one place.

---

## 2. Proposed Solution

**FSOW (Food Service on the Web)** provides a centralized food ordering platform where users can:

- Discover nearby restaurants and popular cuisines from a responsive web interface.
- Filter eateries by dietary preference (Veg / Non-Veg), customer ratings, and delivery time.
- View detailed restaurant menus with dish descriptions, pricing, and customization options.
- Add multiple items to a persistent shopping cart and apply promotional discount codes.
- Complete checkout with transparent tax (GST) and delivery fee breakdowns.
- Track live order progress from placement to delivery.
- Rate and review meals and restaurants after delivery.

Restaurant partners can manage their menus, update dish availability (`In Stock` / `Out of Stock`), and process incoming orders, while administrators oversee platform-wide activity, users, and revenue analytics.

---

## 3. Main Objectives

1. Centralize local restaurants and food outlets into a single accessible web application.
2. Simplify food discovery using smart search and multi-criteria filtering.
3. Provide transparent pricing, tax calculations, and promotional coupon validation at checkout.
4. Offer real-time visibility into order preparation and delivery milestones.
5. Equip restaurant owners with simple tools to manage menus and incoming order queues.
6. Build trust through verified restaurant listings, ratings, and post-delivery reviews.
7. Foster collaborative software engineering using modular architecture and Git/GitHub workflows.

---

## 4. Six Major Modules

The application is divided into six independent functional modules for six team members.

### Module 1: User Authentication & Profile Management

**Responsible: Team Member 1**

This module manages user accounts, role-based authentication, and customer profile settings.

**Features:**

- Customer, Restaurant Partner, and Admin registration.
- Secure login and logout with session persistence.
- Forgot password and password reset flow.
- Role-based access control (RBAC) for protected routes.
- Customer profile view and edit (name, phone number, email, profile avatar).
- Multiple saved delivery addresses (Home, Work, Other).
- Favourite restaurants wishlist.

**User Roles:**

- Customer
- Restaurant Partner
- Administrator

**Expected Output:** A secure authentication and profile management system providing tailored access and dashboards for each user role.

---

### Module 2: Home & Restaurant Discovery

**Responsible: Team Member 2**

This is the public storefront of FSOW that helps customers browse, search, and filter restaurants and cuisines.

**Discovery & Browsing:**

- Hero banner with featured offers and quick-access cuisine carousels.
- Restaurant listing grid displaying cover image, rating, average cost for two, and estimated delivery time.
- Highlighted top-rated and fast-delivery restaurants.

**Search & Filters:**

- Real-time search bar for restaurant names and specific dishes.
- Pure Veg / Non-Veg toggle filter.
- Filter by rating ($4.0+$ stars), delivery time, and price range.
- Sort by relevance, rating, delivery time, or cost (low to high).

**Expected Output:** An interactive discovery homepage enabling customers to quickly locate restaurants and dishes matching their preferences.

---

### Module 3: Restaurant Menu & Dish Customization

**Responsible: Team Member 3**

This module displays individual restaurant storefronts and enables users to customize dishes before adding them to the cart.

**Restaurant Storefront:**

- Restaurant header displaying name, cuisine tags, address, overall rating, and active discount banners.
- Categorized menu sections (Recommended, Starters, Main Course, Breads, Desserts, Beverages).
- In-menu search and Veg/Non-Veg item indicators.

**Dish Customization & Cart Trigger:**

- Customization modal for portion sizes (Half / Full, Regular / Large).
- Spice level selectors and extra add-ons / toppings.
- Dynamic item price calculation based on selected add-ons.
- Interactive `Add` and quantity stepper (`- 1 +`) controls synced with the global cart.

**Expected Output:** A rich restaurant menu interface supporting item-level customization and seamless cart additions.

---

### Module 4: Cart, Coupons & Checkout Management

**Responsible: Team Member 4**

This module handles shopping cart state, promotional discounts, bill calculation, and order placement.

**Shopping Cart:**

- Persistent cart drawer and dedicated cart page.
- Increment, decrement, or remove items directly from the cart.
- Cooking instructions note box (e.g., *"Less spicy"*, *"No cutlery"*).

**Coupons & Billing:**

- Promo code input with validation (e.g., `FSOW50`, `WELCOME20`).
- Automated bill breakdown displaying Item Subtotal, Promo Discount, Packaging/Delivery Fee, and Taxes (GST).

**Checkout & Payment UI:**

- Delivery address selector (choose from saved addresses or add a new address).
- Payment method selection (UPI, Credit/Debit Card, Net Banking, Cash on Delivery).
- Order confirmation trigger generating a unique Order ID.

**Expected Output:** A complete cart and checkout workflow that accurately calculates order totals and converts carts into confirmed orders.

---

### Module 5: Order Tracking, History & Reviews

**Responsible: Team Member 5**

This module keeps customers informed after placing an order and collects post-delivery feedback.

**Live Order Tracking:**

- Visual step-by-step status tracker:
  - `Order Placed`
  - `Preparing Food`
  - `Out for Delivery`
  - `Delivered`
- Estimated delivery countdown and live order summary card.

**Order History & Reordering:**

- Chronological list of past and active orders.
- Detailed digital invoice / receipt view for each order.
- One-click **Reorder** button to add past items back into the cart.

**Ratings & Reviews:**

- Post-delivery star rating ($1$ to $5$ stars) for food quality and delivery experience.
- Written customer review submission displayed on restaurant profiles.

**Expected Output:** A transparent post-order experience featuring live status updates, digital receipts, quick reordering, and customer reviews.

---

### Module 6: Restaurant Partner & Admin Dashboard

**Responsible: Team Member 6**

This module provides operational dashboards for restaurant owners and platform administrators.

**Restaurant Partner Console:**

- Add new menu items with name, category, price, Veg/Non-Veg tag, and image.
- Edit existing dishes or toggle stock availability (`In Stock` / `Out of Stock`).
- Live incoming order queue with **Accept**, **Reject**, and status progression controls (`Preparing` $\rightarrow$ `Out for Delivery` $\rightarrow$ `Delivered`).

**Super Admin Overview:**

- Platform analytics cards (Total Orders, Total Revenue, Active Restaurants, Registered Users).
- Restaurant approval and listing management (approve, suspend, or remove restaurants).
- Platform-wide promo code creation and management.

**Expected Output:** A centralized management console empowering restaurant staff to fulfill orders and administrators to govern the platform.

---

## 5. Cuisine & Food Categories

The platform initially supports the following food and cuisine categories:

| Category            | Popular Dishes & Items                                      |
| :------------------ | :---------------------------------------------------------- |
| South Indian        | Masala Dosa, Idli Vada, Pongal, Filter Coffee, Meals        |
| Biryani & Rice      | Hyderabadi Dum Biryani, Chicken Biryani, Veg Pulao, Fried Rice |
| North Indian        | Butter Naan, Paneer Butter Masala, Dal Makhani, Tandoori    |
| Fast Food & Burgers | Classic Cheese Burger, French Fries, Wraps, Sandwiches      |
| Pizza & Italian     | Margherita Pizza, Farmhouse Pizza, White Sauce Pasta        |
| Chinese & Asian     | Hakka Noodles, Gobi Manchurian, Momos, Spring Rolls         |
| Desserts & Bakery   | Gulab Jamun, Chocolate Brownie, Ice Cream, Pastries         |
| Beverages           | Fresh Fruit Juices, Cold Coffee, Milkshakes, Soft Drinks    |

---

## 6. Unique Features

These features make **FSOW** intuitive, responsive, and practical for real-world food ordering:

### 6.1 Real-Time Order Status Pipeline

Customers do not have to guess when their food will arrive. When a restaurant updates an order status in the Partner Console, the customer's Order Tracking page reflects the milestone (`Placed` $\rightarrow$ `Preparing` $\rightarrow$ `Out for Delivery` $\rightarrow$ `Delivered`) immediately.

### 6.2 Smart Dish Customization & Dynamic Pricing

Users can customize portion sizes, spice levels, and add-ons through an interactive modal that recalculates prices in real time before adding items to the cart.

### 6.3 Instant Promo Code & GST Breakdown

Built-in coupon validation applies percentage or flat discounts automatically while showing a clear breakdown of item totals, delivery charges, and taxes.

### 6.4 One-Click Reorder from History

Customers can revisit their past orders and re-add their favorite meal combinations to the cart with a single click.

### 6.5 Instant Stock Availability Toggle

Restaurant owners can mark dishes as `Out of Stock` during busy kitchen hours, immediately preventing customers from ordering unavailable items.

### 6.6 Role-Based Multi-Portal Experience

A unified codebase supports three distinct user experiences—**Customer**, **Restaurant Partner**, and **Administrator**—tailored to each role's permissions.

---

## 7. Technology Stack

| Layer                  | Technology                                 |
| :--------------------- | :----------------------------------------- |
| Frontend Framework     | React.js (Vite)                            |
| Styling                | Tailwind CSS                               |
| Routing                | React Router (`react-router-dom`)          |
| State Management       | React Context API (`AuthContext`, `CartContext`) |
| Backend & Database     | Node.js / Express, MongoDB                 |
| Icons                  | Lucide React (`lucide-react`)              |
| Version Control        | Git and GitHub Organization                |
| Development IDE        | Google Antigravity / VS Code               |
| Deployment             | Vercel / Netlify                           |

## Running the integrated application

The customer storefront and checkout live in `frontend/`; the API that serves
restaurants, menus, carts, coupons, addresses, and orders runs from
`backend/src/server.js`.

```sh
npm ci
npm ci --prefix frontend
npm ci --prefix backend
```

Copy `.env.example` to `.env`, ensure MongoDB is available, then seed menu data
and start both services:

```sh
node backend/src/seed.js
npm run dev
```

Run `npm run build` to build the integrated `frontend/` application.

---

## 8. Database Architecture

The application uses cloud document/relational collections structured as follows:

| Collection / Table | Purpose                                                |
| :----------------- | :----------------------------------------------------- |
| `users`            | Customer, restaurant partner, and admin account profiles |
| `addresses`        | Saved customer delivery addresses                      |
| `restaurants`      | Restaurant profiles, ratings, cuisines, and open status |
| `menuItems`        | Dishes, categories, prices, customizations, and stock status |
| `coupons`          | Promotional discount codes, rules, and validity        |
| `orders`           | Customer order details, billing totals, and live status |
| `reviews`          | Post-delivery customer star ratings and written feedback |

### Important Relationships

- One user can save multiple delivery addresses.
- One restaurant owner manages one restaurant profile.
- One restaurant contains multiple menu items across categories.
- One customer can place multiple orders.
- One order contains multiple menu items and tracks a single status lifecycle.
- One delivered order can receive a customer rating and review.

---

## 9. Application Workflow

### Customer Workflow

1. Customer registers or logs into FSOW.
2. Browses the home page, searches for a dish/restaurant, or applies Veg/Rating filters.
3. Opens a restaurant storefront and explores categorized menu items.
4. Customizes dish options (portion size, add-ons) and adds items to the cart.
5. Opens the cart, applies a promo code, selects a delivery address, and chooses a payment method.
6. Places the order and receives a unique Order ID.
7. Tracks real-time order progress (`Placed` $\rightarrow$ `Preparing` $\rightarrow$ `Out for Delivery` $\rightarrow$ `Delivered`).
8. Submits a star rating and review after receiving the meal.

### Restaurant Partner Workflow

1. Restaurant partner logs in with partner credentials.
2. Adds new dishes, updates prices, or toggles item stock availability.
3. Monitors incoming customer orders in the live queue.
4. Accepts orders and updates status milestones as food is prepared and dispatched.

### Admin Workflow

1. Administrator logs into the Admin Dashboard.
2. Monitors total orders, platform revenue, and active restaurants.
3. Approves or manages restaurant listings and user accounts.
4. Creates and manages platform-wide promotional coupon codes.

---

## 10. Project Development Phases

| Phase   | Development Work                                                 |
| :------ | :--------------------------------------------------------------- |
| Phase 1 | Repository setup, base React + Vite configuration, and routing   |
| Phase 2 | User authentication, role management, and profile setup          |
| Phase 3 | Home page discovery, search/filters, and restaurant menu views   |
| Phase 4 | Shopping cart, coupon validation, and checkout flow              |
| Phase 5 | Live order status tracking, order history, and review system     |
| Phase 6 | Restaurant partner console and super admin analytics dashboard   |
| Phase 7 | End-to-end integration, Pull Request reviews, and deployment     |

---

## 11. Team Member Allocation

| Team Member | Assigned Module                          | Key Responsibilities                                    |
| :---------- | :--------------------------------------- | :------------------------------------------------------ |
| Member 1    | Authentication & Profile Management      | Login, registration, roles, profile & saved addresses   |
| Member 2    | Home & Restaurant Discovery              | Landing page, cuisine categories, search, and filters   |
| Member 3    | Restaurant Menu & Dish Customization     | Storefront view, categorized menu, and add-on modals    |
| Member 4    | Cart, Coupons & Checkout                 | Cart state, promo codes, GST bill calculation, checkout |
| Member 5    | Order Tracking, History & Reviews        | Live status tracker, past orders, reorder, and ratings  |
| Member 6    | Restaurant Partner & Admin Dashboard     | Menu CRUD, stock toggles, order queue, and admin stats  |

All six members collaborate within a shared GitHub Organization repository using feature branches (`feature/<module-name>`) and peer-reviewed Pull Requests.

---

## 12. Future Enhancements

- Live GPS map tracking of delivery riders using Leaflet / Google Maps API.
- AI-powered dish and restaurant recommendations based on order history.
- Real payment gateway integration (Razorpay / Stripe live mode).
- Scheduled meal pre-orders and subscription tiffin plans.
- Multi-language interface support (English and Tamil).
- Progressive Web App (PWA) support for mobile installation.
- Automated email and push notifications for order status milestones.

---

## 13. Expected Outcome

**FSOW (Food Service on the Web)** aims to deliver a seamless, responsive, and reliable online food ordering experience while serving as a structured, collaborative engineering project for a six-member development team.

It streamlines restaurant discovery, dish customization, transparent checkout, and real-time order tracking into one cohesive web application.

**FSOW – Crave It. Order It. Track It.**

---

## 14. Project Information

| Property      | Details                                                    |
| :------------ | :--------------------------------------------------------- |
| Project Name  | FSOW — Food Service on the Web                             |
| Project Type  | Full-Stack Web Application                                 |
| Domain        | Online Food Delivery & Restaurant Discovery Platform       |
| Architecture  | Component-Based Client + Cloud Backend (BaaS)              |
| Frontend      | React.js (Vite) & Tailwind CSS                             |
| Backend / DB  | Firebase / Supabase                                        |
| Team Size     | 6 Members                                                  |
| Primary Users | Customers, Restaurant Partners, and Platform Administrators |

---

<p align="center">
  <strong>FSOW — Food Service on the Web</strong><br>
  <em>Crave It. Order It. Track It.</em>
</p>

## Public Deployment (Render + MongoDB Atlas)

The root `render.yaml` defines a Render Blueprint with a static frontend and a
Python API. The frontend receives the deployed API URL from Render. The API
requires a MongoDB Atlas connection string; do not commit it to the repository.

1. Create a MongoDB Atlas database and database user. Configure Atlas network
   access so the Render API can connect.
2. In Render, create a new Blueprint from this repository and deploy the
   `render.yaml` services.
3. Enter the Atlas connection string when Render prompts for `MONGODB_URI`.
   Include the database name, for example `fsow_db`, in the URI.
4. If you change the frontend service name or custom domain, update
   `CORS_ORIGINS` on the API service to the frontend's HTTPS origin.
5. To load the demo restaurants, set `MONGODB_URI` in the ignored
   `backend/.env` file to the Atlas URI and run `python seed.py` from the
   `backend` directory against a new, empty database only. This script deletes
   existing restaurant and menu-item records before inserting its demo data.

The local development commands and `.env.example` files continue to use local
MongoDB and localhost URLs.
