// src/components/Home.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGeoInfo, logout } from '../services/api';
import Map from './Map';
import './Home.css';

const Home = () => {
  const [geoInfo, setGeoInfo] = useState(null);
  const [ipInput, setIpInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [selectedHistoryItems, setSelectedHistoryItems] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadUserGeoInfo();
    loadHistory();
  }, []);

  const loadUserGeoInfo = async () => {
    try {
      const data = await getGeoInfo();
      setGeoInfo(data);
      setError('');
    } catch (err) {
      setError('Failed to load geolocation data');
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = () => {
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  };

  const saveToHistory = (ip, data) => {
    const newEntry = {
      id: Date.now(),
      ip,
      data,
      timestamp: new Date().toLocaleString(),
    };
    const updated = [newEntry, ...history];
    setHistory(updated);
    localStorage.setItem('searchHistory', JSON.stringify(updated));
  };

  const validateIP = (ip) => {
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(ip)) return false;
    const parts = ip.split('.');
    return parts.every(part => parseInt(part) >= 0 && parseInt(part) <= 255);
  };

  const handleSearch = async () => {
    if (!ipInput.trim()) {
      setError('Please enter an IP address');
      return;
    }

    if (!validateIP(ipInput)) {
      setError('Invalid IP address format');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await getGeoInfo(ipInput);
      setGeoInfo(data);
      saveToHistory(ipInput, data);
    } catch (err) {
      setError('Failed to fetch geolocation data for this IP');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setIpInput('');
    setError('');
    loadUserGeoInfo();
  };

  const handleHistoryClick = (item) => {
    setGeoInfo(item.data);
    setIpInput(item.ip);
    setError('');
  };

  const handleCheckboxChange = (id) => {
    setSelectedHistoryItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    const updated = history.filter(item => !selectedHistoryItems.includes(item.id));
    setHistory(updated);
    localStorage.setItem('searchHistory', JSON.stringify(updated));
    setSelectedHistoryItems([]);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="home-container">
      <header className="header">
        <h1>IP Geolocation Tracker</h1>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>

      <div className="content">
        <div className="search-section">
          <h2>Search IP Address</h2>
          <div className="search-bar">
            <input
              type="text"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
              placeholder="Enter IP address (e.g., 8.8.8.8)"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch}>Search</button>
            <button onClick={handleClear} className="clear-btn">Clear</button>
          </div>
          {error && <div className="error">{error}</div>}
        </div>

        {geoInfo && (
          <div className="geo-info">
            <h2>Geolocation Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <strong>IP Address:</strong> {geoInfo.ip}
              </div>
              <div className="info-item">
                <strong>City:</strong> {geoInfo.city}
              </div>
              <div className="info-item">
                <strong>Region:</strong> {geoInfo.region}
              </div>
              <div className="info-item">
                <strong>Country:</strong> {geoInfo.country}
              </div>
              <div className="info-item">
                <strong>Location:</strong> {geoInfo.loc}
              </div>
              <div className="info-item">
                <strong>Organization:</strong> {geoInfo.org}
              </div>
              <div className="info-item">
                <strong>Postal:</strong> {geoInfo.postal}
              </div>
              <div className="info-item">
                <strong>Timezone:</strong> {geoInfo.timezone}
              </div>
            </div>

            {geoInfo.loc && <Map location={geoInfo.loc} city={geoInfo.city} />}
          </div>
        )}

        {history.length > 0 && (
          <div className="history-section">
            <div className="history-header">
              <h2>Search History</h2>
              {selectedHistoryItems.length > 0 && (
                <button onClick={handleDeleteSelected} className="delete-btn">
                  Delete Selected ({selectedHistoryItems.length})
                </button>
              )}
            </div>
            <div className="history-list">
              {history.map((item) => (
                <div key={item.id} className="history-item">
                  <input
                    type="checkbox"
                    checked={selectedHistoryItems.includes(item.id)}
                    onChange={() => handleCheckboxChange(item.id)}
                  />
                  <div className="history-content" onClick={() => handleHistoryClick(item)}>
                    <strong>{item.ip}</strong>
                    <span>{item.data.city}, {item.data.country}</span>
                    <small>{item.timestamp}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;