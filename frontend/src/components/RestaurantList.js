import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './RestaurantList.css';

const UNSPLASH_ACCESS_KEY = 'UfVObpffM1CETUup6K6QXkoiSK8mhsMyYzBUfiVOXE8';

const RestaurantList = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [images, setImages] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchRestaurants = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/restaurants', {
        params: { page, limit: 12 }
      });
      setRestaurants(response.data.restaurants);
      setTotalPages(response.data.totalPages);
      setCurrentPage(response.data.currentPage);
      await fetchImages(response.data.restaurants);
    } catch (error) {
      setError(error.message || 'An error occurred while fetching data');
    } finally {
      setLoading(false);
    }
  };

  const fetchImages = async (restaurants) => {
    try {
      const imagePromises = restaurants.map(async (restaurant, index) => {
        try {
          const res = await axios.get('https://api.unsplash.com/search/photos', {
            params: {
              query: 'cuisines', // or 'food'
              client_id: UNSPLASH_ACCESS_KEY,
              per_page: 30, // Get more images to increase the chance of uniqueness
              page: Math.floor(index / 30) + 1 // Use different pages to avoid getting the same image
            }
          });
  
          const url = res.data.results.length > 0
            ? res.data.results[Math.floor(Math.random() * res.data.results.length)].urls?.regular || 'https://via.placeholder.com/400'
            : 'https://via.placeholder.com/400';
  
          return {
            id: restaurant._id,
            url
          };
        } catch (innerError) {
          console.error(`Error fetching image for ${restaurant.restaurantName}:`, innerError);
          return {
            id: restaurant._id,
            url: 'https://via.placeholder.com/400'
          };
        }
      });
  
      const imageResults = await Promise.all(imagePromises);
      const imageMap = imageResults.reduce((acc, { id, url }) => {
        acc[id] = url;
        return acc;
      }, {});
      
      setImages(imageMap);
    } catch (imageError) {
      console.error('Error fetching images:', imageError);
    }
  };
  

  useEffect(() => {
    fetchRestaurants(currentPage);
  }, [currentPage]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="restaurant-list">
      <div className="heading-container">
        <h1>Restaurant List</h1>
        <Link to="/search" className="search-button">
          <i className="fas fa-search"></i> Search for Restaurants
        </Link>
      </div>
      {restaurants.length === 0 ? (
        <p>No restaurants found.</p>
      ) : (
        <div className="card-grid">
          {restaurants.map(restaurant => (
            <div className="card" key={restaurant._id}>
              <div className="card-image">
                <img 
                  src={images[restaurant._id] || 'https://via.placeholder.com/400'}
                  alt={restaurant.restaurantName}
                />
              </div>
              <div className="card-content">
                <h2>{restaurant.restaurantName}</h2>
                <Link to={`/restaurants/${restaurant._id}`} className="details-button">
                  Get Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="pagination">
        <button 
          onClick={() => handlePageChange(currentPage - 1)} 
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>Page {currentPage} of {totalPages}</span>
        <button 
          onClick={() => handlePageChange(currentPage + 1)} 
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default RestaurantList;
