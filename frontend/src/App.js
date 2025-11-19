import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import RestaurantList from './components/RestaurantList';
import RestaurantDetail from './components/RestaurantDetail';
import SearchRestaurants from './components/SearchRestaurants';
import UploadImage from './components/UploadImage';
import '@fortawesome/fontawesome-free/css/all.min.css';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<RestaurantList />} />
        <Route path="/restaurants/:id" element={<RestaurantDetail />} />
        <Route path="/search" element={<SearchRestaurants />} />
        <Route path="/image" element={<UploadImage />} />
      </Routes>
    </Router>
  );
};

export default App;
