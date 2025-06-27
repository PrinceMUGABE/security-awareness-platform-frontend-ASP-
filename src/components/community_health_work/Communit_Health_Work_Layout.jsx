/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { Outlet } from 'react-router-dom';
import { FaBars } from 'react-icons/fa';

function Communit_Health_Work_Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  return (
    <div className='bg-gray-100 min-h-screen'>
      <div className='flex'>
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

        {/* Main Content */}
        <div 
          className={`flex-1 transition-all duration-300 overflow-x-auto ${
            sidebarOpen && window.innerWidth >= 768 ? 'ml-64' : 
            !sidebarOpen && window.innerWidth >= 768 ? 'ml-20' : 'ml-0'
          }`}
        >
          {/* Mobile Header - Only shown on mobile */}
          <header className="md:hidden bg-blue-900 text-white p-4 flex justify-between items-center">
            <button onClick={toggleSidebar} className="p-2">
              <FaBars className="h-6 w-6" />
            </button>
            <div className="text-xl font-bold">NCSA Portal</div>
            <div className="w-6"></div> {/* Spacer for alignment */}
          </header>

          {/* Main Content Section */}
          <main className='p-4 md:p-6'>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

export default Communit_Health_Work_Layout;