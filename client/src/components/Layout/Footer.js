import React from 'react';
import { FaInstagram } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-text">
          تم التصميم بواسطة
        </p>
        <a 
          href="https://instagram.com/zo__tech" 
          target="_blank" 
          rel="noopener noreferrer"
          className="footer-link"
        >
          <FaInstagram className="footer-icon" />
          <span>@zo__tech</span>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
