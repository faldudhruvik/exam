import React from 'react';

function Footer({ year = new Date().getFullYear() }) {
  return (
    <footer className="app-footer">
      Smart Campus Task &amp; Event Management System &copy; {year} | AWDF Practical Exam
    </footer>
  );
}

export default Footer;
