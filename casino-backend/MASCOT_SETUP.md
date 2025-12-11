# Mascot Games Integration Setup

This document describes how to set up the Mascot games integration for the casino platform.

## Environment Variables

Add the following environment variables to your `.env` file:

```bash
# Mascot Configuration
MASCOT_API_URL=https://api.mascot.games/v1/
MASCOT_CALLER_ID=12345
MASCOT_PEM_FILE_PATH=/path/to/your/apikey.pem
MASCOT_PEM_PASSPHRASE=your_pem_passphrase_if_any
MASCOT_BANK_GROUP_ID=GoldenBet_EUR

# Frontend Configuration
NEXT_PUBLIC_MASCOT_GAME_MODE=live
```

## Required Files

1. **Client Certificate (PEM file)**: You need to generate a client certificate as described in the Mascot documentation:
   - Generate a private key and CSR
   - Submit the CSR to Mascot back office
   - Download the signed certificate
   - Create the `apikey.pem` file by combining the private key and certificate

2. **Game Images**: Place game thumbnail images in the frontend public directory:
   ```
   casino-frontend/public/mascot_images/
   ├── game_id_1.jpg
   ├── game_id_2.jpg
   └── ...
   ```

## API Endpoints

### Operator API v1 (Frontend)
- `GET /api/mascot/games` - Get list of available games
- `POST /api/mascot/demo-session` - Create demo game session
- `POST /api/mascot/live-session` - Create live game session

### Seamless API v2 (Game Provider Webhooks)
- `POST /api/mascot/seamless` - Handle all Seamless API v2 methods:
  - `getBalance` - Get player balance
  - `withdrawAndDeposit` - Process bet/win transactions
  - `rollbackTransaction` - Rollback failed transactions
  - `collectBonusReward` - Process bonus rewards

## Database Tables

The integration creates the following database tables:
- `mascot_transactions` - Store game transactions
- `mascot_rollbacks` - Store rollback transactions

## Configuration Steps

1. **Generate Client Certificate**:
   ```bash
   # Create SSL directory
   mkdir ssl && cd ssl
   
   # Generate private key and CSR
   openssl req -new -newkey rsa:2048 -keyout client.key -out client.csr
   
   # Submit CSR to Mascot back office and download certificate
   # Then create apikey.pem
   cat client.key client.crt > apikey.pem
   ```

2. **Set up Webhook URL**:
   - Configure the webhook URL in Mascot back office: `https://your-domain.com/api/mascot/seamless`

3. **Test Integration**:
   - Start with demo mode: `NEXT_PUBLIC_MASCOT_GAME_MODE=demo`
   - Test game listing and session creation
   - Switch to live mode for production

## Error Handling

The integration includes comprehensive error handling and logging:
- All requests are logged to `mascot_requests.txt`
- All errors are logged to `mascot_errors.txt`
- JSON-RPC 2.0 error codes are returned as per Mascot specification

## Security

- Client certificate authentication is required for all API calls
- Caller ID validation ensures only authorized requests are processed
- All monetary amounts are handled in cents as per Mascot specification
- Transaction deduplication prevents double-processing 