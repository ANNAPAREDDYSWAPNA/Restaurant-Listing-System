const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Restaurant');

const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in km

  const lat1Rad = lat1 * (Math.PI / 180);
  const lon1Rad = lon1 * (Math.PI / 180);
  const lat2Rad = lat2 * (Math.PI / 180);
  const lon2Rad = lon2 * (Math.PI / 180);

  const dLat = lat2Rad - lat1Rad;
  const dLon = lon2Rad - lon1Rad;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};


router.get('/restaurants/nearby', async (req, res) => {
  try {
    console.log('Received request for /restaurants/nearby');
    console.log('Query Parameters:', req.query); // Debugging line

    const { lat, lon, radius } = req.query;

    if (!lat || !lon || !radius) {
      return res.status(400).json({ message: 'Missing query parameters' });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    const radiusInKm = parseFloat(radius);

    if (isNaN(latitude) || isNaN(longitude) || isNaN(radiusInKm)) {
      return res.status(400).json({ message: 'Invalid query parameters' });
    }

    // Validate latitude and longitude ranges
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({ message: 'Latitude or Longitude out of range' });
    }

    // Find all restaurants
    const restaurants = await Restaurant.find();
    console.log('Restaurants Data:', restaurants); // Debugging line

    // Filter restaurants based on distance
    const nearbyRestaurants = restaurants.filter((restaurant) => {
      const distance = getDistance(latitude, longitude, restaurant.latitude, restaurant.longitude);
      console.log(`Distance to restaurant (${restaurant.latitude}, ${restaurant.longitude}): ${distance} km`); // Debugging line
      return distance <= radiusInKm;
    });

    console.log('Nearby Restaurants:', nearbyRestaurants); // Debugging line
    res.json(nearbyRestaurants);
  } catch (error) {
    console.error('Error fetching nearby restaurants:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get a list of restaurants with pagination
router.get('/restaurants', async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query; 
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const restaurants = await Restaurant.find()
      .skip(skip)
      .limit(parseInt(limit))
      .select('restaurantName city address');
    const totalRestaurants = await Restaurant.countDocuments();

    res.json({
      totalRestaurants,
      restaurants,
      totalPages: Math.ceil(totalRestaurants / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get details of a specific restaurant by ID
router.get('/restaurants/:id', async (req, res) => {
  try {
    const restaurantId = req.params.id;
    console.log(`Fetching restaurant with ID: ${restaurantId}`); 
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    console.error('Error fetching restaurant:', error); // Debugging line
    res.status(500).json({ message: error.message });
  }
});

// router.get('/search', async (req, res) => {
//   try {
//     const { cuisines } = req.query;
//     if (!cuisines) {
//       return res.status(400).json({ message: 'Cuisines query parameter is required' });
//     }

//     const cuisineArray = cuisines.split(',').map(c => c.trim()); // Trim whitespace

//     const restaurants = await Restaurant.find({
//       cuisines: { $in: cuisineArray }
//     });

//     res.json({ restaurants });
//   } catch (error) {
//     console.error('Error fetching restaurants by cuisine:', error);
//     res.status(500).json({ message: 'An error occurred while searching for restaurants by cuisine.' });
//   }
// });
module.exports = router;
