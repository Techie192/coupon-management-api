<div align="center">

<img src="assets/logo.svg" alt="Coupon Management API logo" width="96" height="96">

# Coupon Management API

**A RESTful service for creating, validating and redeeming discount coupons.**

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?logo=postman&logoColor=white)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Isha%20Patel-0A66C2)](https://linkedin.com/in/isha-patel-ba4365314)

[Overview](#overview) · [Quick start](#quick-start) · [API reference](#api-reference) · [Business rules](#business-rules) · [Design decisions](#design-decisions) · [Testing](#testing-with-postman) · [Author](#author)

</div>

---

<a id="overview"></a>

## Overview

The Coupon Management API lets an online store define discount coupons and check them at checkout. A coupon can give a percentage or a fixed amount off, and can be limited by minimum order value, maximum discount, expiry date and total number of uses.

It is built with **Node.js, Express.js and MongoDB (Mongoose)**.

| Capability | Endpoint |
|------------|----------|
| Create a coupon | `POST /api/coupons` |
| List all coupons | `GET /api/coupons` |
| Get a coupon by ID | `GET /api/coupons/:id` |
| Update a coupon (full / partial) | `PUT` / `PATCH /api/coupons/:id` |
| Delete a coupon | `DELETE /api/coupons/:id` |
| Search by code | `GET /api/coupons/search/:code` |
| Check minimum order amount | `POST /api/coupons/check-minimum` |
| Calculate a discount | `POST /api/coupons/calculate-discount` |
| Validate a coupon | `POST /api/coupons/validate` |
| Apply a coupon | `POST /api/coupons/apply` |

---

## Built with

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js">
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
</p>

**Tools**

<p>
  <img src="https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white" alt="Postman">
  <img src="https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white" alt="npm">
  <img src="https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white" alt="Git">
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub">
  <img src="https://img.shields.io/badge/VS%20Code-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white" alt="VS Code">
</p>

---

## How a coupon moves through the system

```text
   Admin                              Customer at checkout
     │                                          │
     ▼                                          ▼
 ┌────────┐      ┌───────────────┐      ┌───────────────┐      ┌───────────┐
 │ Create │ ───▶ │   Validate    │ ───▶ │   Calculate   │ ───▶ │   Apply   │
 │ coupon │      │ (read only)   │      │   discount    │      │ (uses 1)  │
 └────────┘      └───────┬───────┘      └───────────────┘      └─────┬─────┘
                         │                                           │
                         ▼                                           ▼
              x Rejected: inactive, expired,              x Rejected: usage limit reached
              or order below the minimum
```

---

<a id="quick-start"></a>

## Quick start

**Requirements:** Node.js 18 or higher and a MongoDB database (local or Atlas).

```bash
git clone https://github.com/Techie192/coupon-management-api.git
cd coupon-management-api
npm install
```

Create a `.env` file in the project root:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
```

Start the server:

```bash
node server.js
```

The API is now available at `http://localhost:5001`. Create a first coupon:

```bash
curl -X POST http://localhost:5001/api/coupons -H "Content-Type: application/json" -d '{"code":"SAVE25","discountType":"percentage","discountValue":25,"minOrderAmount":500,"maxDiscount":200,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":100,"status":"active"}'
```

Then check what it would save on an order of 1000:

```bash
curl -X POST http://localhost:5001/api/coupons/calculate-discount -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

> **Note:** The curl examples use single quotes and work in macOS, Linux, Git Bash and WSL. On Windows CMD or PowerShell, use the [Postman collection](#testing-with-postman).

---

<a id="data-model"></a>

## Data model

| Field | Type | Description |
|-------|------|-------------|
| `code` | String | Unique coupon code, e.g. `SAVE25` |
| `discountType` | String | `percentage` or `fixed` |
| `discountValue` | Number | Percent, or fixed amount, taken off the order |
| `minOrderAmount` | Number | Minimum order value required to use the coupon |
| `maxDiscount` | Number | Upper limit on the discount amount |
| `expiryDate` | Date | ISO 8601 date after which the coupon is invalid |
| `usageLimit` | Number | Total number of times the coupon may be used |
| `status` | String | `active` or `inactive` |

---

<a id="api-reference"></a>

## API reference

Base URL: `http://localhost:5001/api/coupons`. Expand an endpoint to see a ready-to-run request.

<a id="coupon-management"></a>

### Coupon management

<details>
<summary><b>POST</b> <code>/api/coupons</code> &nbsp;Create a coupon</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons -H "Content-Type: application/json" -d '{"code":"SAVE30","discountType":"percentage","discountValue":30,"minOrderAmount":500,"maxDiscount":300,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":150,"status":"active"}'
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons</code> &nbsp;List all coupons</summary>

<br>

```bash
curl http://localhost:5001/api/coupons
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons/:id</code> &nbsp;Get a coupon by ID</summary>

<br>

Replace `COUPON_ID` with an `_id` from your database.

```bash
curl http://localhost:5001/api/coupons/COUPON_ID
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons/search/:code</code> &nbsp;Search by code</summary>

<br>

```bash
curl http://localhost:5001/api/coupons/search/SAVE25
```

</details>

<details>
<summary><b>PUT</b> <code>/api/coupons/:id</code> &nbsp;Update a coupon (full)</summary>

<br>

Send the complete coupon body.

```bash
curl -X PUT http://localhost:5001/api/coupons/COUPON_ID -H "Content-Type: application/json" -d '{"code":"SAVE25","discountType":"percentage","discountValue":20,"minOrderAmount":600,"maxDiscount":250,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":120,"status":"active"}'
```

</details>

<details>
<summary><b>PATCH</b> <code>/api/coupons/:id</code> &nbsp;Update a coupon (partial)</summary>

<br>

Send only the fields to change.

```bash
curl -X PATCH http://localhost:5001/api/coupons/COUPON_ID -H "Content-Type: application/json" -d '{"discountValue":15,"maxDiscount":150}'
```

</details>

<details>
<summary><b>DELETE</b> <code>/api/coupons/:id</code> &nbsp;Delete a coupon</summary>

<br>

```bash
curl -X DELETE http://localhost:5001/api/coupons/COUPON_ID
```

</details>

<a id="checkout-operations"></a>

### Checkout operations

<details>
<summary><b>POST</b> <code>/api/coupons/check-minimum</code> &nbsp;Check the minimum order amount</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/check-minimum -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":500}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/calculate-discount</code> &nbsp;Calculate the discount</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/calculate-discount -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/validate</code> &nbsp;Validate a coupon (no use recorded)</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/validate -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/apply</code> &nbsp;Apply a coupon (records one use)</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/apply -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

---

<a id="business-rules"></a>

## Business rules

<a id="eligibility"></a>

### Eligibility

A coupon is accepted only if all of these hold:

| # | Check | Fails when |
|---|-------|-----------|
| 1 | The code exists | The code is not in the database |
| 2 | `status` is `active` | The coupon is switched off |
| 3 | Not expired | The current date is past `expiryDate` |
| 4 | Order is large enough | `orderAmount` is below `minOrderAmount` |
| 5 | Uses remain | The number of uses has reached `usageLimit` |

### Discount calculation

```text
percentage:  discount = orderAmount × discountValue / 100
             discount = min(discount, maxDiscount)     (if maxDiscount is set)

fixed:       discount = discountValue

finalAmount = orderAmount − discount
```

Example with `SAVE25` (25% off, `maxDiscount` 200):

| Order amount | 25% of order | After cap | Final amount |
|-------------:|-------------:|----------:|-------------:|
| 600 | 150 | 150 | 450 |
| 1000 | 250 | 200 | 800 |
| 2000 | 500 | 200 | 1800 |

---

<a id="design-decisions"></a>

## Design decisions

- **Validate and apply are separate.** Validating is a safe preview that can be called as often as needed. Only applying consumes a use, so a shopper browsing a cart cannot exhaust a coupon's limit.
- **Small checkout endpoints.** `check-minimum` and `calculate-discount` can be called on their own, which lets a front end show the minimum order message or the savings without running the full validation.
- **`PUT` and `PATCH` both exist.** `PUT` replaces a coupon with a complete body, and `PATCH` changes only the fields that are sent.
- **Layered structure.** Routes map URLs to controllers, controllers hold the logic, the model defines the data, and a dedicated error middleware handles failures in one place.

---

<a id="project-structure"></a>

## Project structure

<details>
<summary>View the folder layout</summary>

<br>

```text
coupon-management-api/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   └── couponController.js    # logic for each endpoint
├── middleware/
│   └── errorMiddleware.js     # error handling
├── models/
│   └── Coupon.js              # Coupon schema
├── routes/
│   └── couponRoutes.js        # URL to controller mapping
├── postman/                   # Postman workspace files
├── .postman/
│   └── resources.yaml
├── server.js                  # application entry point
├── Coupon_Management_API.postman_collection.json   # importable Postman collection
├── package.json
└── README.md
```

</details>

---

<a id="testing-with-postman"></a>

## Testing with Postman

The repository includes `Coupon_Management_API.postman_collection.json` in the project root. It contains 13 ready-made requests covering every endpoint above.

1. Open Postman and select **Import**.
2. Choose `Coupon_Management_API.postman_collection.json`.
3. Start the server and run **Create Coupon** first. The other requests use the code `SAVE25`.
4. The requests for get by ID, update, partial update and delete contain sample IDs. Replace them with an `_id` from your own database.

---

<a id="possible-next-steps"></a>

## Possible next steps

- Authentication, so only administrators can create, update or delete coupons
- Per-customer usage limits
- Restricting a coupon to specific products or categories
- Automated tests for the controllers

---

<a id="author"></a>

## Author

**Isha Patel**
Final-year B.Tech CSE student (Big Data Analytics) focused on backend development with Node.js, Express and MongoDB.

<p>
  <a href="https://linkedin.com/in/isha-patel-ba4365314"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/linkedin/linkedin-original.svg" alt="LinkedIn" width="22" height="22" align="center"></a>
  <a href="https://linkedin.com/in/isha-patel-ba4365314"><b>Connect on LinkedIn</b></a>
  &nbsp;&nbsp;
  <a href="https://github.com/Techie192"><img src="https://img.shields.io/badge/GitHub-Techie192-181717?logo=github&logoColor=white" alt="GitHub"></a>
</p>

Questions or suggestions are welcome through [GitHub issues](https://github.com/Techie192/coupon-management-api/issues) or LinkedIn.
