import React from 'react';
import HomePageLoggedIn from './HomePageLoggedIn';

const HomePage = () => {
  const userInfo = localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo'))
    : null;

  // Only show logged in version - Public version removed
  return <HomePageLoggedIn userInfo={userInfo} />;
};

export default HomePage;