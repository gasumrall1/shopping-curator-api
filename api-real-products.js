// Shopping Curator - Real Product API Backend
// This file is meant to be deployed to Vercel as a serverless function
// DO NOT try to run this directly - deploy to Vercel!
//
// DEPLOYMENT:
// 1. Create GitHub repo
// 2. Create folder: api/
// 3. Create file: api/search.js
// 4. Copy THIS code into api/search.js
// 5. Push to GitHub
// 6. Go to https://vercel.com
// 7. Connect GitHub repo
// 8. Click Deploy
// 9. Your API is live!

const RAPIDAPI_KEY = '9c93b9ee95msh480e2a6b083e1cep12a416jsn5e51c9e3d550';

// AMAZON SEARCH
async function searchAmazon(query) {
  try {
    const url = new URL('https://real-time-amazon-data.p.rapidapi.com/search');
    url.searchParams.append('query', query);
    url.searchParams.append('country', 'US');
    url.searchParams.append('sort_by', 'RELEVANCE');
    url.searchParams.append('page', '1');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'real-time-amazon-data.p.rapidapi.com',
        'x-rapidapi-key': RAPIDAPI_KEY
      }
    });

    if (!response.ok) return [];
    const data = await response.json();

    return (data.data?.products || []).slice(0, 4).map(product => ({
      id: `amazon-${product.asin}`,
      name: product.product_title || 'Product',
      store: 'Amazon',
      asin: product.asin,
      price: parseFloat(product.product_price?.replace('$', '').replace(',', '') || 0),
      image: product.product_photo || 'https://via.placeholder.com/300x300?text=Amazon',
      rating: parseFloat(product.product_star_rating) || 0,
      reviews: parseInt(product.product_num_ratings?.replace(/,/g, '') || 0),
      description: product.product_title || 'Premium product',
      specs: [
        { label: 'Store', value: 'Amazon' },
        { label: 'Rating', value: `${product.product_star_rating || 'N/A'} stars` },
        { label: 'Reviews', value: `${product.product_num_ratings || 0} reviews` },
        { label: 'Prime', value: product.is_prime ? 'Yes' : 'Check availability' }
      ],
      url: product.product_url
    }));
  } catch (error) {
    console.error('Amazon search error:', error);
    return [];
  }
}

// WALMART SEARCH
async function searchWalmart(query) {
  try {
    const url = new URL('https://walmart-data.p.rapidapi.com/products/search');
    url.searchParams.append('query', query);
    url.searchParams.append('limit', '4');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'walmart-data.p.rapidapi.com',
        'x-rapidapi-key': RAPIDAPI_KEY
      }
    });

    if (!response.ok) return [];
    const data = await response.json();

    return (data.data || []).slice(0, 4).map(product => ({
      id: `walmart-${product.id || product.name}`,
      name: product.name || 'Product',
      store: 'Walmart',
      price: parseFloat(product.price || 0),
      image: product.image || 'https://via.placeholder.com/300x300?text=Walmart',
      rating: parseFloat(product.rating || 0),
      reviews: parseInt(product.reviews || 0),
      description: product.name || 'Great product',
      specs: [
        { label: 'Store', value: 'Walmart' },
        { label: 'Price', value: `$${parseFloat(product.price || 0).toFixed(2)}` },
        { label: 'In Stock', value: 'Check availability' },
        { label: 'Shipping', value: 'Free over $35' }
      ],
      url: product.url || 'https://walmart.com'
    }));
  } catch (error) {
    console.error('Walmart search error:', error);
    return [];
  }
}

// TARGET SEARCH
async function searchTarget(query) {
  try {
    const url = new URL('https://target-com-shopping-api.p.rapidapi.com/product_search');
    url.searchParams.append('keyword', query);
    url.searchParams.append('limit', '4');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'target-com-shopping-api.p.rapidapi.com',
        'x-rapidapi-key': RAPIDAPI_KEY
      }
    });

    if (!response.ok) return [];
    const data = await response.json();

    return (data.products || []).slice(0, 4).map(product => ({
      id: `target-${product.tcin}`,
      name: product.title || 'Product',
      store: 'Target',
      tcin: product.tcin,
      price: parseFloat(product.price?.current_retail || 0),
      image: product.primary_image_url || 'https://via.placeholder.com/300x300?text=Target',
      rating: parseFloat(product.rating?.value || 0),
      reviews: parseInt(product.rating?.count || 0),
      description: product.title || 'Quality product',
      specs: [
        { label: 'Store', value: 'Target' },
        { label: 'Price', value: `$${parseFloat(product.price?.current_retail || 0).toFixed(2)}` },
        { label: 'Availability', value: 'Check store' },
        { label: 'Circle Offers', value: 'Available' }
      ],
      url: product.product_url || 'https://target.com'
    }));
  } catch (error) {
    console.error('Target search error:', error);
    return [];
  }
}

// EBAY SEARCH
async function searchEbay(query) {
  try {
    const url = new URL('https://ebay-search.p.rapidapi.com/search');
    url.searchParams.append('_keywords', query);
    url.searchParams.append('_sacat', '0');
    url.searchParams.append('limit', '4');

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'ebay-search.p.rapidapi.com',
        'x-rapidapi-key': RAPIDAPI_KEY
      }
    });

    if (!response.ok) return [];
    const data = await response.json();

    return (data.findItemsAdvancedResponse?.[0]?.searchResult?.[0]?.item || []).slice(0, 4).map(product => ({
      id: `ebay-${product.itemId?.[0] || product.title?.[0]}`,
      name: product.title?.[0] || 'Product',
      store: 'eBay',
      itemId: product.itemId?.[0],
      price: parseFloat(product.sellingStatus?.[0]?.currentPrice?.[0]?.__value__ || 0),
      image: product.galleryURL?.[0] || 'https://via.placeholder.com/300x300?text=eBay',
      rating: 4.5,
      reviews: parseInt(product.sellingStatus?.[0]?.bidCount?.[0] || 0),
      description: product.title?.[0] || 'Auction item',
      specs: [
        { label: 'Store', value: 'eBay' },
        { label: 'Price', value: `$${parseFloat(product.sellingStatus?.[0]?.currentPrice?.[0]?.__value__ || 0).toFixed(2)}` },
        { label: 'Condition', value: product.condition?.[0] || 'Check listing' },
        { label: 'Shipping', value: 'Calculated at checkout' }
      ],
      url: product.viewItemURL?.[0] || 'https://ebay.com'
    }));
  } catch (error) {
    console.error('eBay search error:', error);
    return [];
  }
}

// MAIN SEARCH FUNCTION
async function searchAllRetailers(query) {
  try {
    const [amazon, walmart, target, ebay] = await Promise.all([
      searchAmazon(query),
      searchWalmart(query),
      searchTarget(query),
      searchEbay(query)
    ]);

    const allProducts = [...amazon, ...walmart, ...target, ...ebay];
    
    // Remove duplicates and sort by rating
    const seen = new Set();
    const unique = allProducts.filter(p => {
      const key = `${p.name.substring(0, 30)}-${p.store}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    unique.sort((a, b) => b.rating - a.rating);
    return unique.slice(0, 20);
  } catch (error) {
    console.error('Search error:', error);
    return [];
  }
}

// VERCEL HANDLER - This is what Vercel calls
export default async function handler(req, res) {
  // CORS headers to allow frontend to call this
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
  
  // Handle OPTIONS request
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Get search query from URL parameter
  const { q } = req.query;

  // Validate input
  if (!q || q.trim() === '') {
    return res.status(400).json({
      error: 'Query parameter required',
      message: 'Please provide search query using ?q=yourquery',
      results: []
    });
  }

  try {
    // Search all retailers
    const results = await searchAllRetailers(q.trim());
    
    // Return results
    return res.status(200).json({
      success: true,
      query: q,
      results: results,
      count: results.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({
      error: 'Search failed',
      message: error.message,
      results: []
    });
  }
}
