import "./Settings.css";

const Settings = () => {
  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>
            Manage your StockFlow account and application settings
          </p>
        </div>
      </div>

      <div className="settings-grid">

        {/* Account */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">👤</div>

            <div>
              <h2>Account</h2>
              <p>Your account information</p>
            </div>
          </div>

          <div className="settings-info">
            <div className="info-row">
              <span>Name</span>
              <strong>Ved Pandya</strong>
            </div>

            <div className="info-row">
              <span>Email</span>
              <strong>ved@gmail.com</strong>
            </div>

            <div className="info-row">
              <span>Role</span>
              <strong>Administrator</strong>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">🔐</div>

            <div>
              <h2>Security</h2>
              <p>Account security information</p>
            </div>
          </div>

          <div className="security-box">
            <div>
              <strong>Password</strong>
              <p>Your password is securely encrypted.</p>
            </div>

            <span className="security-status">
              Protected
            </span>
          </div>

          <div className="security-box">
            <div>
              <strong>Authentication</strong>
              <p>JWT based authentication is enabled.</p>
            </div>

            <span className="security-status">
              Active
            </span>
          </div>
        </div>

        {/* Application */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">⚙️</div>

            <div>
              <h2>Application</h2>
              <p>StockFlow system information</p>
            </div>
          </div>

          <div className="settings-info">
            <div className="info-row">
              <span>Application</span>
              <strong>StockFlow ERP</strong>
            </div>

            <div className="info-row">
              <span>Version</span>
              <strong>1.0.0</strong>
            </div>

            <div className="info-row">
              <span>Backend</span>
              <strong>Spring Boot</strong>
            </div>

            <div className="info-row">
              <span>Frontend</span>
              <strong>React + Vite</strong>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;