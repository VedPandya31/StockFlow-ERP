# StockFlow ERP

### Smart Inventory & Warehouse Management System

StockFlow ERP is a full-stack Enterprise Resource Planning (ERP) application designed to manage **inventory, warehouses, products, suppliers, customers, purchasing, sales orders, invoices, stock movements, reports and user access** from a centralized platform.

The project is built using **Java Spring Boot, React.js, PostgreSQL, Spring Security, JWT and Docker**.

---

## 🚀 Features

### 🔐 Authentication & Security
- JWT-based authentication
- BCrypt password encryption
- Role-based access control
- Protected REST APIs
- Secure user management
- Enable / Disable users

### 👥 User Roles

| Role | Access |
|---|---|
| ADMIN | Complete system management |
| INVENTORY_MANAGER | Products, warehouses, inventory and purchasing |
| SALES_EXECUTIVE | Customers, sales orders and invoices |
| SUPPLIER | Supplier dashboard and own purchase orders |

---

## 📦 Product Management

- Create products
- Update products
- Search products
- Product SKU management
- Category management
- Brand management
- Activate / Deactivate products

---

## 🏭 Warehouse & Inventory

- Multiple warehouse management
- Inventory tracking
- Stock In
- Stock Out
- Stock reservation
- Warehouse transfer
- Stock movement history
- Low-stock monitoring
- Out-of-stock monitoring

---

## 🚚 Supplier & Purchase Management

- Supplier management
- Supplier activation / deactivation
- Purchase order creation
- Purchase order approval
- Purchase order cancellation
- Goods receipt workflow
- Supplier-specific purchase order access

### Purchase Workflow

Supplier
   ↓
Purchase Order
   ↓
DRAFT
   ↓
APPROVED
   ↓
Goods Receipt
   ↓
RECEIVED
   ↓
Inventory Updated

---

## 👤 Customer Management

- Customer registration
- Customer information management
- Customer search
- Activate / Deactivate customers
- Customer integration with sales orders

---

## 🛒 Sales Order Management

Sales orders follow a controlled lifecycle:

PENDING
   ↓
CONFIRMED
   ↓
COMPLETED
   ↓
Automatic Invoice
   ↓
ISSUED
   ↓
PAID

Features include:

- Create sales orders
- Customer-based sales
- Stock reservation
- Order confirmation
- Order completion
- Order cancellation
- Automatic invoice generation

---

## 🧾 Invoice Management

- Automatic invoice generation after completed sales order
- Invoice number generation
- Invoice status management
- ISSUED status
- PAID status
- CANCELLED status
- Payment tracking
- Revenue calculation
- Email notification

---

## 📊 Dashboard & Reports

The dashboard provides real-time business information such as:

- Total products
- Total customers
- Total suppliers
- Total warehouses
- Sales orders
- Purchase orders
- Inventory records
- Low-stock products
- Out-of-stock products
- Total invoices
- Paid invoices
- Total revenue
- Paid revenue

### Reports

- Sales Report
- Inventory Report
- Purchase Report
- Revenue Report

---

## 📧 Email Notifications

StockFlow ERP supports email notifications for important business events.

Examples:

- Sales order completion
- Invoice creation
- Invoice payment

SMTP is used for email communication.

---

# 🏗️ System Architecture

                    ┌───────────────────┐
                    │      User         │
                    └─────────┬─────────┘
                              │
                              ▼
                    ┌───────────────────┐
                    │   React Frontend  │
                    └─────────┬─────────┘
                              │
                         REST API
                              │
                              ▼
                    ┌───────────────────┐
                    │ Spring Boot API   │
                    └─────────┬─────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
        Controllers       Services       Spring Security
              │               │               │
              └───────────────┼───────────────┘
                              │
                              ▼
                    ┌───────────────────┐
                    │ Spring Data JPA   │
                    │    / Hibernate    │
                    └─────────┬─────────┘
                              │
                              ▼
                    ┌───────────────────┐
                    │    PostgreSQL     │
                    └───────────────────┘


---

# 🛠️ Technology Stack

## Backend

- Java 17
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- JWT
- Lombok
- Jakarta Validation
- Maven
- Swagger / OpenAPI

## Frontend

- React.js
- React Router
- Axios
- CSS
- Vite

## Database

- PostgreSQL

## DevOps

- Docker
- Docker Compose

## API Testing

- Postman

---

# 📁 Project Structure

StockFlow-ERP/
│
├── stockflow-backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   └── Dockerfile
│
├── stockflow-frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── StockFlow_ERP_Project_Documentation_.pdf
├── docker-compose.yml
└── README.md


---

# 🔄 Complete Business Workflow

                    LOGIN
                      │
                      ▼
              JWT + ROLE
                      │
                      ▼
                 DASHBOARD
                      │
                      ▼
              MASTER DATA
                      │
        ┌─────────────┼─────────────┐
        ▼             ▼             ▼
     Product      Supplier       Customer
        │             │             │
        └─────────────┼─────────────┘
                      │
                      ▼
               PURCHASE ORDER
                      │
                      ▼
                GOODS RECEIPT
                      │
                      ▼
                  INVENTORY
                      │
              ┌───────┴───────┐
              ▼               ▼
           STOCK IN        STOCK OUT
                              │
                              ▼
                        SALES ORDER
                              │
                              ▼
                       STOCK RESERVATION
                              │
                              ▼
                           CONFIRM
                              │
                              ▼
                          COMPLETE
                              │
                              ▼
                     AUTOMATIC INVOICE
                              │
                              ▼
                           ISSUED
                              │
                              ▼
                            PAID
                              │
                              ▼
                    REVENUE / REPORTS


---

# 🔐 Security Architecture

StockFlow ERP uses Spring Security with JWT authentication.

User Login
    ↓
Credentials Verification
    ↓
JWT Token Generated
    ↓
Frontend Stores Token
    ↓
Bearer Token Sent with API Request
    ↓
JWT Validation
    ↓
Role Authorization
    ↓
Protected API Access


Passwords are protected using **BCrypt hashing**.

---

# 🐳 Docker Deployment

The project uses Docker Compose to run the backend and PostgreSQL database.

### Start the application

docker compose up -d --build


### Check containers

docker ps

### Stop containers

docker compose down


The backend runs on:

http://localhost:8080


PostgreSQL is exposed on the configured Docker host port.

---

# ⚙️ Running the Frontend

Navigate to the frontend:


cd stockflow-frontend


Install dependencies:

npm install

Start development server:


npm run dev


The frontend will normally run on:

http://localhost:5173


---

# 📚 API Documentation

The backend provides Swagger/OpenAPI documentation.

After starting the backend, Swagger UI can be accessed through:

http://localhost:8080/swagger-ui/index.html

---

# 🧪 Testing

The backend APIs were tested using **Postman**.

Testing covers:

- Authentication
- JWT authorization
- Role-based access
- Product APIs
- Category APIs
- Brand APIs
- Warehouse APIs
- Supplier APIs
- Purchase Order APIs
- Goods Receipt APIs
- Inventory APIs
- Stock Movement APIs
- Warehouse Transfer APIs
- Customer APIs
- Sales Order APIs
- Invoice APIs
- Dashboard APIs
- Report APIs

---

# 📈 Project Highlights

- Full-stack ERP application
- Role-based authentication and authorization
- RESTful Spring Boot backend
- React-based frontend
- PostgreSQL relational database
- JWT security
- Dockerized deployment
- Inventory tracking
- Purchase-to-inventory workflow
- Sales-to-invoice workflow
- Automatic invoice generation
- Supplier self-service purchase order view
- Dashboard and business reports
- Email notifications
- API testing with Postman

---

# 🔮 Future Enhancements

Possible future improvements:

- Barcode / QR code scanning
- Mobile application
- Cloud deployment
- Advanced analytics
- AI-based demand forecasting
- Real-time notifications
- Multi-company support
- Multi-branch support
- Advanced audit logging
- Advanced supplier portal
- Advanced customer portal


# 📄 Documentation

Complete project documentation is available in:

StockFlow_ERP_Project_Documentation_.pdf

The documentation covers:

- Project architecture
- Module workflows
- Database design
- Authentication
- Authorization
- Inventory workflow
- Purchase workflow
- Sales workflow
- Invoice workflow
- Docker deployment
- Testing
- Future scope

---

# 👨‍💻 Developer

**Ved Pandya**

Java Backend Developer | Spring Boot | React | PostgreSQL

GitHub:

https://github.com/VedPandya31

