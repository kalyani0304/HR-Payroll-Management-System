import React, { useState } from 'react';
import { FaSun, FaMoon, FaBell, FaShieldAlt, FaBuilding, FaSave } from 'react-icons/fa';
import useTheme from '../../hooks/useTheme';
import useToast from '../../hooks/useToast';
import Breadcrumb from '../../components/Breadcrumb';

export const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [notifSettings, setNotifSettings] = useState({
    emailAlerts: true,
    leaveApproved: true,
    attendanceAlerts: false,
    payrollAlerts: true
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactor: false,
    sessionTimeout: "30"
  });

  const handleSaveNotif = (e) => {
    e.preventDefault();
    showToast("Notification preferences updated successfully.", "success");
  };

  const handleSaveSecurity = (e) => {
    e.preventDefault();
    showToast("Security policies updated successfully.", "success");
  };

  return (
    <div>
      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Dashboard', path: '/' }, { label: 'Settings' }]} />

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="font-display fw-bold mb-1">Global Configuration</h2>
          <p className="text-muted m-0">Configure dashboard layout parameters and notifications.</p>
        </div>
      </div>

      <div className="row g-4 max-width-container">
        {/* Theme Settings Card */}
        <div className="col-12 col-lg-6">
          <div className="card-custom p-4 h-100">
            <h4 className="font-display h5 fw-bold mb-3 border-bottom pb-2 d-flex align-items-center gap-2">
              {theme === 'dark' ? <FaMoon className="text-warning" /> : <FaSun className="text-warning" />} Theme Preference
            </h4>
            <p className="text-muted" style={{ fontSize: '0.85rem' }}>
              Choose application look. Switch between crisp light skins or dark mode environments.
            </p>
            <div className="d-flex align-items-center justify-content-between mt-4">
              <span className="fw-medium">Toggle Dark Theme Mode</span>
              <button 
                className="btn btn-outline-primary py-2 px-4 border-color" 
                onClick={toggleTheme}
              >
                {theme === 'dark' ? "Switch to Light Skin" : "Switch to Dark Skin"}
              </button>
            </div>
          </div>
        </div>

        {/* Security Settings Card */}
        <div className="col-12 col-lg-6">
          <div className="card-custom p-4 h-100">
            <h4 className="font-display h5 fw-bold mb-3 border-bottom pb-2 d-flex align-items-center gap-2">
              <FaShieldAlt className="text-primary" /> Security Policy
            </h4>
            <form onSubmit={handleSaveSecurity}>
              <div className="mb-3 d-flex align-items-center justify-content-between">
                <div>
                  <span className="fw-medium d-block">Two-Factor Authentication</span>
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>Secure your payroll logins.</span>
                </div>
                <div className="form-check form-switch">
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    checked={securitySettings.twoFactor}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, twoFactor: e.target.checked })}
                    style={{ cursor: 'pointer' }}
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label fw-medium" style={{ fontSize: '0.875rem' }}>Session Inactivity Timeout (Minutes)</label>
                <select 
                  className="form-select border-color"
                  value={securitySettings.sessionTimeout}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: e.target.value })}
                >
                  <option value="15">15 Minutes</option>
                  <option value="30">30 Minutes</option>
                  <option value="60">60 Minutes</option>
                </select>
              </div>
              <div className="d-flex justify-content-end border-top pt-3">
                <button type="submit" className="btn btn-primary btn-sm px-4 border-0 d-flex align-items-center gap-1">
                  <FaSave /> Save Policies
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Notifications Settings Card */}
        <div className="col-12">
          <div className="card-custom p-4">
            <h4 className="font-display h5 fw-bold mb-3 border-bottom pb-2 d-flex align-items-center gap-2">
              <FaBell className="text-success" /> Notification Triggers
            </h4>
            <form onSubmit={handleSaveNotif}>
              <div className="row g-3">
                <div className="col-12 col-md-6 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="fw-medium d-block">Email Alerts Digest</span>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>Send summary logs at end of month.</span>
                  </div>
                  <div className="form-check form-switch">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      checked={notifSettings.emailAlerts}
                      onChange={(e) => setNotifSettings({ ...notifSettings, emailAlerts: e.target.checked })}
                    />
                  </div>
                </div>

                <div className="col-12 col-md-6 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="fw-medium d-block">Leave Approval Updates</span>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>Notify immediately on decision updates.</span>
                  </div>
                  <div className="form-check form-switch">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      checked={notifSettings.leaveApproved}
                      onChange={(e) => setNotifSettings({ ...notifSettings, leaveApproved: e.target.checked })}
                    />
                  </div>
                </div>

                <div className="col-12 col-md-6 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="fw-medium d-block">Attendance Punch Alerts</span>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>Remind to punch check-out before leaving.</span>
                  </div>
                  <div className="form-check form-switch">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      checked={notifSettings.attendanceAlerts}
                      onChange={(e) => setNotifSettings({ ...notifSettings, attendanceAlerts: e.target.checked })}
                    />
                  </div>
                </div>

                <div className="col-12 col-md-6 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="fw-medium d-block">Payroll Salary Statements</span>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>Alert when monthly payslip is compiled.</span>
                  </div>
                  <div className="form-check form-switch">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      checked={notifSettings.payrollAlerts}
                      onChange={(e) => setNotifSettings({ ...notifSettings, payrollAlerts: e.target.checked })}
                    />
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end border-top pt-3 mt-4">
                <button type="submit" className="btn btn-primary px-4 border-0 d-flex align-items-center gap-1">
                  <FaSave /> Save Preferences
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        .max-width-container {
          max-width: 900px;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
};

export default Settings;
