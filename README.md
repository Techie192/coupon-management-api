<h1 align="center">🎟️ Coupon Management API</h1>

<p align="center">
  <i>Every discount needs rules. This API is the one checking them.</i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/Tested%20with-Postman-FF6C37?logo=postman&logoColor=white" alt="Postman">
  <a href="https://linkedin.com/in/isha-patel-ba4365314"><img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2" alt="LinkedIn"></a>
</p>

<p align="center">
  <b>Jump to:</b>
  <a href="#quickstart">Quick start</a> ·
  <a href="#endpoints">Endpoints</a> ·
  <a href="#math">Discount math</a> ·
  <a href="#postman">Postman</a> ·
  <a href="#author">Author</a>
</p>

---

## 🧭 What is this?

A REST API that creates, manages and redeems discount coupons. A coupon can be a percentage off or a fixed amount off, and it can have a minimum order, a maximum discount, an expiry date and a usage limit.

The checkout steps each have their own endpoint, so a shop can ask *"how much would I save?"* without actually spending the coupon.

> 📋 Every command below sits in a code block. Use the copy button in the top-right corner of the block on GitHub.

---

## 🛤️ The life of a coupon

```text
   ┌──────────┐     ┌──────────────┐     ┌──────────────────┐     ┌───────────┐
   │  CREATE  │ ──▶ │   VALIDATE   │ ──▶ │  CALCULATE       │ ──▶ │   APPLY   │
   │  SAVE25  │     │ "can it be   │     │  DISCOUNT        │     │ one use   │
   │          │     │  used?"      │     │ "how much off?"  │     │ is spent  │
   └──────────┘     └──────────────┘     └──────────────────┘     └───────────┘
                          │                                             │
                          ▼                                             ▼
                  ❌ expired, inactive,                        ❌ usage limit reached
                     order too small
```

---

## 🚪 The five checks

Before a coupon is accepted, it has to get past all five:

| # | Check | Fails when |
|---|-------|-----------|
| 1 | Does it exist? | The code isn't in the database |
| 2 | Is it switched on? | `status` is not `active` |
| 3 | Is it still fresh? | Today is past `expiryDate` |
| 4 | Is the order big enough? | `orderAmount` is below `minOrderAmount` |
| 5 | Are there uses left? | Uses so far have reached `usageLimit` |

---

<a id="quickstart"></a>

## ⚡ Try it in 60 seconds

**1. Clone and install**

```bash
git clone https://github.com/Techie192/coupon-management-api.git
cd coupon-management-api
npm install
```

**2. Add a `.env` file**

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
```

**3. Start the server**

```bash
node server.js
```

**4. Create a coupon**

```bash
curl -X POST http://localhost:5001/api/coupons -H "Content-Type: application/json" -d '{"code":"SAVE25","discountType":"percentage","discountValue":25,"minOrderAmount":500,"maxDiscount":200,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":100,"status":"active"}'
```

**5. See what it would save you**

```bash
curl -X POST http://localhost:5001/api/coupons/calculate-discount -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

> The curl commands use single quotes, which work in macOS, Linux, Git Bash and WSL. On Windows CMD or PowerShell, use the Postman collection instead (see [below](#-test-it-with-postman)).

---

## 🧾 What a coupon looks like

<details>
<summary><b>Click to see the coupon fields</b></summary>

| Field | Type | What it does |
|-------|------|--------------|
| `code` | String | The code customers type, e.g. `SAVE25` |
| `discountType` | String | `percentage` or `fixed` |
| `discountValue` | Number | The percent, or the fixed amount, taken off |
| `minOrderAmount` | Number | Smallest order the coupon works on |
| `maxDiscount` | Number | The most this coupon can ever take off |
| `expiryDate` | Date | When the coupon stops working |
| `usageLimit` | Number | How many times it can be used in total |
| `status` | String | `active` or `inactive` |

</details>

---

<a id="math"></a>

## 🧮 Math time

```text
percentage:  discount = orderAmount × discountValue / 100
             then capped at maxDiscount (if one is set)

fixed:       discount = discountValue

finalAmount = orderAmount − discount
```

Say `SAVE25` is 25% off with a 200 cap:

| Cart total | 25% would be | After the cap | You pay |
|-----------:|-------------:|--------------:|--------:|
| 600 | 150 | 150 | 450 |
| 1000 | 250 | **200** | 800 |
| 2000 | 500 | **200** | 1800 |

From 800 upwards the cap does the work, and the discount stops growing.

---

<a id="endpoints"></a>

## 🗺️ Endpoint map

Base URL: `http://localhost:5001/api/coupons`. Tap an endpoint to open it.

### 📦 Manage coupons

<details>
<summary><b>POST</b> <code>/api/coupons</code> · Create a coupon</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons -H "Content-Type: application/json" -d '{"code":"SAVE30","discountType":"percentage","discountValue":30,"minOrderAmount":500,"maxDiscount":300,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":150,"status":"active"}'
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons</code> · List all coupons</summary>

<br>

```bash
curl http://localhost:5001/api/coupons
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons/:id</code> · Get one coupon by ID</summary>

<br>

Swap `COUPON_ID` for an `_id` from your database.

```bash
curl http://localhost:5001/api/coupons/COUPON_ID
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons/search/:code</code> · Find a coupon by its code</summary>

<br>

```bash
curl http://localhost:5001/api/coupons/search/SAVE25
```

</details>

<details>
<summary><b>PUT</b> <code>/api/coupons/:id</code> · Replace a coupon's details</summary>

<br>

Send the full coupon body.

```bash
curl -X PUT http://localhost:5001/api/coupons/COUPON_ID -H "Content-Type: application/json" -d '{"code":"SAVE25","discountType":"percentage","discountValue":20,"minOrderAmount":600,"maxDiscount":250,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":120,"status":"active"}'
```

</details>

<details>
<summary><b>PATCH</b> <code>/api/coupons/:id</code> · Change just a few fields</summary>

<br>

```bash
curl -X PATCH http://localhost:5001/api/coupons/COUPON_ID -H "Content-Type: application/json" -d '{"discountValue":15,"maxDiscount":150}'
```

</details>

<details>
<summary><b>DELETE</b> <code>/api/coupons/:id</code> · Remove a coupon</summary>

<br>

```bash
curl -X DELETE http://localhost:5001/api/coupons/COUPON_ID
```

</details>

### 🛒 At checkout

<details>
<summary><b>POST</b> <code>/api/coupons/check-minimum</code> · Is the order big enough?</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/check-minimum -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":500}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/calculate-discount</code> · How much would it save?</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/calculate-discount -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/validate</code> · Can this coupon be used? (no use spent)</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/validate -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/apply</code> · Use it (one use is spent)</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/apply -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

---

<a id="postman"></a>

## 📮 Test it with Postman

The collection lives in `postman/collections/Coupon Management API/`. Each request has its own `.request.yaml` file (Postman's Git format), and the full collection is also saved as a single JSON file.

1. Open Postman and click **Import**.
2. Choose `Coupon_Management_API.postman_collection.json` from that folder.
3. Start the server, then run **Create Coupon** first. The other requests use `SAVE25`.
4. The requests with an ID in the URL contain sample IDs. Replace them with an `_id` from your own database.

---

## 🗂️ Project layout

<details>
<summary><b>Click to see the folder structure</b></summary>

```text
coupon-management-api/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   └── couponController.js    # logic for every coupon endpoint
├── middleware/
│   └── errorMiddleware.js     # error handling
├── models/
│   └── Coupon.js              # Coupon schema
├── routes/
│   └── couponRoutes.js        # URL → controller mapping
├── postman/
│   └── collections/
│       └── Coupon Management API/
│           ├── .resources/
│           ├── *.request.yaml                              # one file per request
│           └── Coupon_Management_API.postman_collection.json
├── .postman/
│   └── resources.yaml
├── server.js                  # app entry point
├── package.json
└── README.md
```

</details>

---

<a id="author"></a>

## 👩‍💻 Author

**Isha Patel**: final-year B.Tech CSE student (Big Data Analytics), focused on backend development with Node.js, Express and MongoDB.

<p>
  <a href="https://linkedin.com/in/isha-patel-ba4365314"><img src="https://img.shields.io/badge/LinkedIn-Connect%20with%20me-0A66C2" alt="LinkedIn"></a>
  <a href="https://github.com/Techie192"><img src="https://img.shields.io/badge/GitHub-Techie192-181717?logo=github&logoColor=white" alt="GitHub"></a>
</p>

Found a bug or have an idea? Open an [issue](https://github.com/Techie192/coupon-management-api/issues) or say hello on LinkedIn. If this project helped you, a ⭐ on the repo is appreciated.
