# FAZI Free Rounds Integration Setup

## Overview
This implementation provides a complete FAZI free rounds integration with admin management interface and webhook handling.

## Environment Variables Required

Add these to your `.env` file:

```env
# FAZI Integration
FAZI_API_URL=https://api.fazi.com
FAZI_API_KEY=your_fazi_api_key_here
FAZI_SECRET_KEY=your_fazi_secret_key_here
```

## Database Migration

The following table will be created automatically:

```sql
CREATE TABLE fazi_promotions (
  id SERIAL PRIMARY KEY,
  fazi_promotion_id INTEGER UNIQUE NOT NULL,
  external_promotion_id VARCHAR(255),
  integration_type INTEGER NOT NULL,
  casino_id VARCHAR(255) NOT NULL,
  currency VARCHAR(10) NOT NULL,
  valid_from TIMESTAMP NOT NULL,
  valid_to TIMESTAMP NOT NULL,
  free_rounds_count INTEGER NOT NULL,
  games JSON NOT NULL,
  external_player_ids JSON NOT NULL,
  bet_selection VARCHAR(50) NOT NULL,
  bet_level INTEGER,
  bet_value FLOAT,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints

### Admin Endpoints (Protected)
- `GET /api/admin/fazi-promotions` - List all promotions
- `POST /api/admin/fazi-promotions` - Create new promotion
- `POST /api/admin/fazi-promotions/cancel` - Cancel promotion
- `GET /api/admin/fazi-promotions/potential-bets` - Get supported bet values

### FAZI Webhook Endpoints
- `POST /api/fazi/promo-win` - Handle cumulative free round wins

## Admin Interface

Access the admin interface at:
- `/admin/fazi-promotions` - Manage FAZI promotions
- `/admin/withdrawals` - Manage withdrawal requests

## Features

### Promotion Management
- Create promotions with multiple games and players
- Track promotion status (active/cancelled/expired)
- Cancel promotions (updates both FAZI and local database)
- Search and filter promotions

### Free Rounds Processing
- Handles cumulative wins from free rounds
- Validates promotion exists before processing
- Prevents duplicate transactions
- Updates player balance correctly

### Bet Validation
- Fetches potential bet values for selected games
- Ensures bet values are supported across all games
- Prevents promotion creation with invalid bet values

## Security
- API signature generation for FAZI calls
- Proper authentication and authorization
- Input validation and error handling

## Testing

1. **Create a Promotion**:
   - Go to `/admin/fazi-promotions`
   - Click "Create New Promotion"
   - Fill in the required fields
   - Submit the form

2. **Test Webhook**:
   - Send a POST request to `/api/fazi/promo-win`
   - Include required fields: token, userId, gameCode, gameProviderKey, promotionId, transactionId, currency, amount

3. **Cancel a Promotion**:
   - In the promotions list, click "Cancel" on an active promotion
   - Verify the status changes to "cancelled"

## Troubleshooting

### Common Issues

1. **FAZI API Connection Failed**:
   - Check your `FAZI_API_URL`, `FAZI_API_KEY`, and `FAZI_SECRET_KEY`
   - Ensure the FAZI API is accessible from your server

2. **Promotion Creation Failed**:
   - Verify all required fields are provided
   - Check that bet values are supported by selected games
   - Ensure player IDs are valid

3. **Webhook Not Working**:
   - Verify the `gameProviderKey` matches your `FAZI_SECRET_KEY`
   - Check that the promotion exists in the database
   - Ensure the user exists and has a valid token

### Logs
Check the following log files for debugging:
- `fazi_requests.txt` - All FAZI API requests
- `fazi_errors.txt` - FAZI API errors

## Support
For issues with the FAZI integration, check:
1. FAZI API documentation
2. Server logs for error messages
3. Database for promotion status
4. Network connectivity to FAZI API 