# FAZI Promotion Backend Configuration

The FAZI promotion system now handles configuration parameters on the backend for better security and consistency.

## Backend Environment Variables

Add these to your backend `.env` file:

```env
# FAZI Promotion Configuration (Backend Only)
FAZI_INTEGRATION_TYPE=1
FAZI_CASINO_ID=your_casino_id
```

## Field Descriptions

### `FAZI_INTEGRATION_TYPE`
- **Purpose**: Integration type for FAZI API
- **Type**: Number
- **Default**: `1`
- **Example**: `1` or `2`

### `FAZI_CASINO_ID`
- **Purpose**: Casino identifier for FAZI
- **Type**: String
- **Required**: Yes
- **Example**: `"YourCasinoName"` or `"CasinoBrand"`

### **Display Format:**
```typescript
// Example display options:
"John Doe (john@example.com)"
"Jane Smith (jane@example.com)"
"User (user@example.com)" // When no name provided
"John Doe (+1234567890)" // When email is null/empty, shows phone
"User (N/A)" // When both email and phone are null/empty
```

### **User Filtering:**
- ✅ **Name Required**: Only users with `firstname` are included
- ✅ **Contact Priority**: Email first, then phone, then "N/A"
- ✅ **Clean Display**: Properly formatted user names with contact info

## Benefits

1. **Security**: Sensitive configuration is not exposed to the frontend
2. **Consistency**: All promotions use the same casino/integration settings
3. **Simplicity**: Reduced form complexity for users
4. **Maintainability**: Configuration changes don't require frontend updates
5. **Centralized Control**: All FAZI parameters managed server-side

## Form Fields Removed

The following fields have been removed from the user interface:
- ❌ External Promotion ID (Backend only)
- ❌ Integration Type (Backend only)
- ❌ Casino ID (Backend only)
- ❌ Currency (Backend only)

## Current Form Fields

The modal now only shows these user-configurable fields:
- ✅ **Name** (Text input) - Easy reference for the promotion
- ✅ **Free Rounds Count**
- ✅ **Valid From/To Dates**
- ✅ **Bet Selection** (Value/Level)
- ✅ **Bet Value/Level**
- ✅ **Games** (Multi-select dropdown)
- ✅ **Players** (Multi-select dropdown) - Select from database users (only users with firstname)

## Admin Table Display

The promotions table now shows:
- ✅ **Player Names**: Instead of user IDs, displays "User Name (Email/Phone)"
- ✅ **Searchable**: Can search by player names, emails, or phones
- ✅ **Fallback**: Shows "User {ID}" if user not found
- ✅ **Truncated**: Shows first 2 players with "+X more" for additional players

## Backend Integration

The backend automatically initializes these parameters:

```typescript
const integrationType = parseInt(process.env.FAZI_INTEGRATION_TYPE || "1");
const casinoId = process.env.FAZI_CASINO_ID || "";
const currency = "EUR";

// Frontend only sends user data:
const promotionData = {
  name: formData.name,
  validFrom: formData.validFrom,
  validTo: formData.validTo,
  freeRoundsCount: formData.freeRoundsCount,
  games: formData.games,
  externalPlayerIds: formData.externalPlayerIds, // Array of user IDs from multi-select
  betSelection: formData.betSelection,
  betLevel: formData.betLevel,
  betValue: formData.betValue
};
```

## Database Schema

The promotions table includes all fields:

```sql
CREATE TABLE fazi_promotions (
  id SERIAL PRIMARY KEY,
  fazi_promotion_id INTEGER UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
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

## Setup Instructions

1. Add the environment variables to your backend `.env` file
2. Ensure `FAZI_CASINO_ID` is set (required)
3. Restart your backend server
4. The frontend will automatically use backend-configured values

## Example Configuration

```env
# Backend .env file
FAZI_INTEGRATION_TYPE=1
FAZI_CASINO_ID=BetstreamCasino
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

## Security Benefits

- **No Frontend Exposure**: Sensitive FAZI configuration is never sent to the browser
- **Server Validation**: All parameters are validated server-side
- **Consistent Configuration**: All promotions use the same backend settings
- **Reduced Attack Surface**: Less configuration data exposed to client-side