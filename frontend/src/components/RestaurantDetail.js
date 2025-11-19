import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './RestaurantDetail.css'; // Make sure to create this CSS file for styling

const RestaurantDetail = () => {
  const [restaurant, setRestaurant] = useState(null);
  const [error, setError] = useState(null);
  const { id } = useParams(); // Use _id

  useEffect(() => {
    const fetchRestaurant = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/restaurants/${id}`);
        setRestaurant(response.data);
      } catch (error) {
        setError(error.message || 'An error occurred while fetching data');
      }
    };

    fetchRestaurant();
  }, [id]);

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  if (!restaurant) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="restaurant-detail">
      <div className="detail-info">
        <h1 className="restaurant-name">{restaurant.restaurantName}</h1>
        <p><strong>Address:</strong> {restaurant.address}</p>
        <p><strong>City:</strong> {restaurant.city}</p>
        <p><strong>Locality:</strong> {restaurant.localityVerbose}</p>
        <p><strong>Cuisines:</strong> {restaurant.cuisines.join(', ')}</p>
        <p><strong>Average Cost for Two:</strong> {restaurant.averageCostForTwo} {restaurant.currency}</p>
        <p><strong>Rating:</strong> {restaurant.aggregateRating} ({restaurant.votes} votes)</p>
        <p><strong>Price Range:</strong> {restaurant.priceRange}</p>
        <p><strong>Table Booking:</strong> {restaurant.hasTableBooking ? 'Yes' : 'No'}</p>
        <p><strong>Online Delivery:</strong> {restaurant.hasOnlineDelivery ? 'Yes' : 'No'}</p>
        <p><strong>Delivering Now:</strong> {restaurant.isDeliveringNow ? 'Yes' : 'No'}</p>
        <p><strong>Order Menu Available:</strong> {restaurant.switchToOrderMenu ? 'Yes' : 'No'}</p>
      </div>
    </div>
  );
};

export default RestaurantDetail;
