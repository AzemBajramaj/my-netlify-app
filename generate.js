// DTB Auto Key Generator - Netlify Serverless Function
// File: netlify/functions/generate.js

const KEY_SIGNATURE = 'qo91nw91njw812';

// Generate random alphanumeric string
const generateRandomChars = (length) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Main handler
exports.handler = async (event, context) => {
  // CORS headers for cross-origin requests
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Only accept POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse request body
    const { plan, deviceId, expiryTime, questionsLimit } = JSON.parse(event.body);

    // Validate required fields
    if (!plan || !deviceId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Missing required fields: plan, deviceId' })
      };
    }

    // Validate plan type
    const validPlans = ['1K', '10K', '50K'];
    if (!validPlans.includes(plan)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Invalid plan type. Must be 1K, 10K, or 50K' })
      };
    }

    // Generate the license key
    const part1 = generateRandomChars(8);
    const part2 = generateRandomChars(8);
    const key = `${part1}-${KEY_SIGNATURE}-${part2}-${plan}`;

    // Calculate expiry (use provided or default to 1 month)
    const expiresAt = expiryTime || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    // Determine questions limit based on plan
    let limit = questionsLimit;
    if (!limit) {
      switch (plan) {
        case '1K': limit = 1000; break;
        case '10K': limit = 10000; break;
        case '50K': limit = 'unlimited'; break;
      }
    }

    // Return the generated key
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        key: key,
        expiresAt: expiresAt,
        questionsLimit: limit,
        plan: plan
      })
    };

  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to generate key: ' + error.message })
    };
  }
};