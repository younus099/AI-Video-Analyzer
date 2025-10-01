import React from 'react';
import './MenuBar.css';

const MenuBar = () => {
  const menuItems = [
    { label: 'Themes', icon: '🎨', disabled: true },
    { label: 'Settings', icon: '⚙️', disabled: true },
    { label: 'Export', icon: '📤', disabled: true },
    { label: 'Help', icon: '❓', disabled: true },
  ];

  return (
    <div className="menu-bar">
      <div className="menu-content">
        <div className="menu-section">
          <h3>Options</h3>
          <div className="menu-items">
            {menuItems.map((item, index) => (
              <button
                key={index}
                className={`menu-item ${item.disabled ? 'disabled' : ''}`}
                disabled={item.disabled}
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-label">{item.label}</span>
                {item.disabled && <span className="coming-soon">Coming Soon</span>}
              </button>
            ))}
          </div>
        </div>
        
        <div className="menu-info">
          <p>More features will be added in future updates</p>
        </div>
      </div>
    </div>
  );
};

export default MenuBar;