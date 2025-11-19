// loadData.js
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser'); 
const Restaurant = require('./models/Restaurant');

const mongoURI = 'mongodb://0.0.0.0:27017/zomato';

// Connect to MongoDB
mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Path to the CSV file
const csvFilePath = path.join(__dirname, 'zomato.csv');

// to load data into MongoDB
const loadData = async () => {
  const restaurants = [];

  fs.createReadStream(csvFilePath)
    .pipe(csv())
    .on('data', (row) => {
      try {
        const cleanedRestaurant = {};
        for (let key of Object.keys(row)) {
          const cleanKey = key.trim();  
          cleanedRestaurant[cleanKey] = row[key];
         break;
        }

        const restaurant = {
            restaurantId:cleanedRestaurant['restaurantId'],
          restaurantName: row.restaurantName,
          countryCode: row.countryCode,
          city: row.city,
          address: row.address,
          locality: row.locality,
          localityVerbose: row.localityVerbose,
          longitude: parseFloat(row.longitude.trim()) || 0, 
          latitude: parseFloat(row.latitude.trim()) || 0,   
          cuisines: row.cuisines ? row.cuisines.split(',').map(cuisine => cuisine.trim()) : [], 
          averageCostForTwo: parseNumber(row.averageCostForTwo),
          currency: row.currency,
          hasTableBooking: row.hasTableBooking === 'Yes',
          hasOnlineDelivery: row.hasOnlineDelivery === 'Yes',
          isDeliveringNow: row.isDeliveringNow === 'Yes',
          switchToOrderMenu: row.switchToOrderMenu === 'Yes',
          priceRange: parseNumber(row.priceRange),
          aggregateRating: parseFloat(row.aggregateRating) || 0, 
          ratingColor: row.ratingColor,
          ratingText: row.ratingText,
          votes: parseNumber(row.votes)
        };

        // Log the parsed data for debugging
        
        console.log(restaurant);

        // Validate that restaurantId is valid
        if (restaurant.restaurantId === null) {
          console.warn(`Skipping row with invalid restaurantId: ${JSON.stringify(row)}`);
          return;
        }

        // Add valid restaurant to the array
        restaurants.push(restaurant);
      } catch (error) {
        console.error(`Error processing row: ${JSON.stringify(row)}`, error);
      }
    })
    .on('end', async () => {
      try {
        // Insert data into MongoDB
        if (restaurants.length > 0) {
          await Restaurant.insertMany(restaurants);
          console.log('Data successfully inserted into MongoDB');
        } else {
          console.log('No valid data to insert.');
        }
      } catch (err) {
        console.error('Error inserting data:', err);
      } finally {
        // Close the connection
        mongoose.connection.close();
      }
    });
};

// Helper function to parse numbers and handle empty or invalid values
const parseNumber = (value) => {
  const trimmedValue = (value || '').trim();  // Trim leading/trailing spaces
  const parsed = parseInt(trimmedValue, 10);
  return isNaN(parsed) ? null : parsed;
};

loadData();