import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./MainLayout.css";

const MainLayout = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const role = user?.role;

  const allMenuItems = [
    {
      name: "Dashboard",
      icon: "📊",
      path: "/dashboard",
      roles: [
        "ADMIN",
        "INVENTORY_MANAGER",
        "SALES_EXECUTIVE",
        "SUPPLIER",
      ],
    },

    {
      name: "My Purchase Orders",
      icon: "📋",
      path: "/my-purchase-orders",
      roles: ["SUPPLIER"],
    },

    {
      name: "Products",
      icon: "📦",
      path: "/products",
      roles: [
        "ADMIN",
        "INVENTORY_MANAGER",
      ],
    },

    {
      name: "Warehouses",
      icon: "🏭",
      path: "/warehouses",
      roles: [
        "ADMIN",
        "INVENTORY_MANAGER",
      ],
    },

    {
      name: "Inventory",
      icon: "📋",
      path: "/inventory",
      roles: [
        "ADMIN",
        "INVENTORY_MANAGER",
      ],
    },

    {
      name: "Stock Movement",
      icon: "🔄",
      path: "/stock-movements",
      roles: [
        "ADMIN",
        "INVENTORY_MANAGER",
      ],
    },

    {
      name: "Customers",
      icon: "👥",
      path: "/customers",
      roles: [
        "ADMIN",
        "SALES_EXECUTIVE",
      ],
    },

    {
      name: "Suppliers",
      icon: "🚚",
      path: "/suppliers",
      roles: [
        "ADMIN",
        "INVENTORY_MANAGER",
      ],
    },

    {
      name: "Purchases",
      icon: "🛒",
      path: "/purchases",
      roles: [
        "ADMIN",
        "INVENTORY_MANAGER",
      ],
    },

    {
      name: "Sales Orders",
      icon: "💰",
      path: "/sales-orders",
      roles: [
        "ADMIN",
        "SALES_EXECUTIVE",
      ],
    },

    {
      name: "Invoices",
      icon: "🧾",
      path: "/invoices",
      roles: [
        "ADMIN",
        "SALES_EXECUTIVE",
      ],
    },

    {
      name: "Reports",
      icon: "📈",
      path: "/reports",
      roles: [
        "ADMIN",
      ],
    },

    {
      name: "User Management",
      icon: "👤",
      path: "/users",
      roles: [
        "ADMIN",
      ],
    },
  ];

  const menuItems = allMenuItems.filter((item) =>
    item.roles.includes(role)
  );

  const getRoleLabel = () => {
    switch (role) {
      case "ADMIN":
        return "Administrator";

      case "INVENTORY_MANAGER":
        return "Inventory Manager";

      case "SALES_EXECUTIVE":
        return "Sales Executive";

      case "SUPPLIER":
        return "Supplier";

      default:
        return "User";
    }
  };

  const getInitial = () => {
    if (!user?.fullName) {
      return "U";
    }

    return user.fullName.charAt(0).toUpperCase();
  };

  return (
    <div className="main-layout">

      {/* ================================
          SIDEBAR
      ================================= */}

      <aside className="sidebar">

        {/* Logo */}
        <div className="sidebar-logo">

          <div className="logo-icon">
            S
          </div>

          <div>
            <h2>StockFlow</h2>
            <span>ERP System</span>
          </div>

        </div>

        {/* Menu */}
        <nav className="sidebar-menu">

          <p className="menu-title">
            MAIN MENU
          </p>

          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `menu-item ${isActive ? "active" : ""}`
              }
            >
              <span className="menu-icon">
                {item.icon}
              </span>

              <span>
                {item.name}
              </span>
            </NavLink>
          ))}

          {/* System */}
          <p className="menu-title settings-title">
            SYSTEM
          </p>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `menu-item ${isActive ? "active" : ""}`
            }
          >
            <span className="menu-icon">
              ⚙️
            </span>

            <span>
              Settings
            </span>
          </NavLink>

        </nav>

        {/* ================================
            SIDEBAR BOTTOM
        ================================= */}

        <div className="sidebar-bottom">

          <div className="user-box">

            <div className="user-avatar">
              {getInitial()}
            </div>

            <div className="user-info">

              <strong>
                {user?.fullName || "User"}
              </strong>

              <span>
                {getRoleLabel()}
              </span>

            </div>

          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <span>🚪</span>
            Logout
          </button>

        </div>

      </aside>

      {/* ================================
          MAIN AREA
      ================================= */}

      <div className="main-area">

        {/* Navbar */}
        <header className="top-navbar">

          <div className="page-title">
            <span>
              StockFlow ERP
            </span>
          </div>

          <div className="navbar-right">

            <button className="notification-button">
              🔔
              <span className="notification-dot"></span>
            </button>

            <div className="navbar-user">

              <div className="navbar-avatar">
                {getInitial()}
              </div>

              <div>

                <strong>
                  {user?.fullName || "User"}
                </strong>

                <span>
                  {getRoleLabel()}
                </span>

              </div>

            </div>

          </div>

        </header>

        {/* Page Content */}
        <main className="page-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default MainLayout;