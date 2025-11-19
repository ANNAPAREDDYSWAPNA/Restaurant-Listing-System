import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './SearchRestaurants.css';

const UNSPLASH_ACCESS_KEY = 'UfVObpffM1CETUup6K6QXkoiSK8mhsMyYzBUfiVOXE8';

const SearchRestaurants = () => {
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [distance, setDistance] = useState('');
  const [restaurants, setRestaurants] = useState([]);
  const [error, setError] = useState(null);
  const [images, setImages] = useState({});

  const searchRestaurants = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/restaurants/nearby', {
        params: { lat: latitude, lon: longitude, radius: distance }
      });
      setRestaurants(response.data);
      await fetchImages(response.data);
    } catch (error) {
      setError(error.message || 'An error occurred while fetching data');
    }
  };

  const fetchImages = async (restaurants) => {
    try {
      const imagePromises = restaurants.map(async (restaurant, index) => {
        try {
          const res = await axios.get('https://api.unsplash.com/search/photos', {
            params: {
              query: 'restaurant', // or 'food'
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

  return (
    <div className='search-restaurants'>
      <h1>Search Restaurants Near Me</h1>
      <form onSubmit={(e) => { e.preventDefault(); searchRestaurants(); }}>
        <label>
          Latitude:
          <input
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            required
          />
        </label>
        <label>
          Longitude:
          <input
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            required
          />
        </label>
        <label>
          Distance (km):
          <input
            type="number"
            step="any"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
            required
          />
        </label>
        <button type="submit">Search</button>
      </form>

      {error && <div className="error">Error: {error}</div>}

      <div className="card-grid">
        {restaurants.length === 0 ? (
          <p>No restaurants found within the given range.</p>
        ) : (
          restaurants.map(restaurant => (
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
          ))
        )}
      </div>
    </div>
    
  );
};

export default SearchRestaurants;
