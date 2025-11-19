// src/components/UploadImage.js
import React, { useState } from 'react';
import axios from 'axios';

const UploadImage = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [error, setError] = useState(null);

  const onFileChange = event => {
    setSelectedFile(event.target.files[0]);
  };

  const onUpload = async () => {
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const response = await axios.post('http://localhost:5000/api/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setRestaurants(response.data.restaurants);
      setError(null);
    } catch (error) {
      setError(error.message || 'An error occurred while uploading the image');
      setRestaurants([]);
    }
  };

  return (
    <div className="upload-image">
      <h1>Upload Food Image</h1>
      <input type="file" accept="image/*" onChange={onFileChange} />
      <button onClick={onUpload}>Upload</button>

      {error && <div className="error">Error: {error}</div>}

      {restaurants.length > 0 && (
        <div className="restaurant-list">
          <h2>Restaurants Offering the Cuisine</h2>
          <ul>
            {restaurants.map(restaurant => (
              <li key={restaurant._id}>
                <h3>{restaurant.restaurantName}</h3>
                <p>{restaurant.address}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default UploadImage;
