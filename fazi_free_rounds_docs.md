# FAZI - Free Rounds Documentation

## Table of Contents
- [Game Provider to Wallet API Calls](#game-provider-to-wallet-api-calls)
  - [Promo Win API Call](#promo-win-api-call)
  - [Retry Promo Win Mechanism](#retry-promo-win-mechanism)
- [Wallet to Game Provider Endpoint Calls](#wallet-to-game-provider-endpoint-calls)
  - [Create Promotion API Call](#create-promotion-api-call)
  - [Create Promotion V2 API Call](#create-promotion-v2-api-call)
  - [Cancel Promotion API Call](#cancel-promotion-api-call)
  - [Get Potential Total Bets For Promotion API Call](#get-potential-total-bets-for-promotion-api-call)
- [Error Codes](#error-codes)

---

## Game Provider to Wallet API Calls

### Promo Win API Call

This is an example of API call for promo cumulative win and it can be adjusted according to the client's implementation.

**Route:** `/api/integration/promo-win`

**Description:**
After a promotion is activated by the player, they engage in promotional rounds. Bets placed during promotional rounds are not sent to the wallet, nor are individual winnings. Instead, winnings from promotional rounds are aggregated and stored on game provider's side until all promotional rounds have been completed. Once all promotional rounds have concluded, cumulative win is sent to wallet API.

**Parameters:**

| Name | Type | Description |
|------|------|-------------|
| token | string | Session token unique for player and game |
| userId | string (uuid) | Player Id unique in system |
| gameCode | string | Game code or name unique for game |
| gameProviderKey | string | Parameter provided by Platform unique for every RGS. API key generated to ensure security |
| promotionId | string | Unique promotion identifier in game provider system |
| transactionId | string | Unique transaction id in game provider system |
| currency | string | ISO currency code |
| amount | integer($int64) | Cumulative win amount after all promo rounds in player's currency |

**Request Body Schema:**
```json
{
  "token": "string",
  "userId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "gameCode": "string",
  "gameProviderKey": "string",
  "promotionId": "string",
  "transactionId": "string",
  "currency": "string",
  "amount": 0
}
```

**Response Schema:**
```json
{
  "result": {
    "balance": 0,
    "currency": "string",
    "extTransactionId": "string"
  },
  "message": "string",
  "responseCode": 0
}
```

**Error Codes:**

| Code | Message | Description |
|------|---------|-------------|
| 1000 | Ok | Success |
| 3009 | NotValidUser | Empty userId |
| 3000 | InternalServerError | Internal server error |
| 5204 | CurrencyIsRequired | Empty Currency |
| 6004 | TokenExpired | Token has expired |
| 6005 | NotValidToken | Various token validation errors:<br/>- Randomly generated token<br/>- Empty token<br/>- Token already used by another user in regular game<br/>- Token used by another user in their promotion<br/>- Token used by same user in previous promotion<br/>- Token used by same user in regular game<br/>- Duplicate token in same promotion, game, user |
| 1100 | TransactionIdExists | Duplicate transaction ID used for promotion or regular win |
| 8001 | PromotionNotFound | Various promotion errors:<br/>- Empty Promotion ID<br/>- Promotion ID does not exist<br/>- Promotion has ended for selected/different user<br/>- Promotion canceled for selected/different user<br/>- Promotion not enabled for selected user |
| 8002 | UserNotEligibleForPromotion | User ID not associated with promotion or not found in system |
| 8003 | NotValidTransactionId | Empty transactionId or exceeds character limitation |
| 8004 | NotValidCurrency | Currency doesn't match user's playing currency |
| 8005 | GameNotFound | GameCode does not exist or is empty |
| 8006 | GameNotEligibleForPromotion | GameCode not included in promotion |

### Retry Promo Win Mechanism

The retry mechanism consists in resending the win request in case the HTTP status code is different from OK or the response code is 3000 - Internal server error. Resending is also possible in some other case in agreement with the platform. Therefore, an unsuccessful promo win request is placed on the internal RGS retry mechanism and it is sent again until the platform returns a positive answer, i.e. response code 200 or in case of error code 1100 (TransactionIdExists). 

When promo win request is placed on the retry mechanism, after 20 seconds first resending of the request will be performed. All subsequent attempts are defined by the following table:

| Resending Sequence Number | Time Period After Previous Attempt |
|---------------------------|-------------------------------------|
| 1 | 20 seconds |
| 2 | 50 seconds |
| 3 | 60 seconds |
| 4 | 5 minutes |
| 5 | 10 minutes |

After the last attempt, it is not possible to process the promo win again and it needs to be processed manually by the platform.

---

## Wallet to Game Provider Endpoint Calls

Each API call to Game Provider requires two security headers:

1. **X-Api-Key:** This header is unique to each operator. Fazi provides this key to the client.
2. **X-Api-Signature:** This header contains the hash of the query string for GET requests or the hash of the request body for POST requests. The hash is generated using the SHA256 cryptographic hash function. The data is hashed using a key provided by Fazi. You can verify the hash calculation using the following link: [Free Online HMAC Generator / Checker Tool](https://www.freeformatter.com/hmac-generator.html).

### Create Promotion API Call

**Route:** `POST /api/promotions`

**Description:**
This API endpoint allows clients to create a new promotion by providing the necessary promotion details in the request body. Upon successful validation and creation, the server responds with the unique Fazi ID of the newly created promotion.

**Parameters:**

| Name | Type | Description | Required |
|------|------|-------------|----------|
| IntegrationType | int | Fazi integration type | Yes |
| CasinoId | string | Casino Id in Fazi system | Yes |
| Currency | string | Currency | Yes |
| ExternalPromotionId | string | Unique id | No |
| ValidFrom | datetime | ISO_8601 Start time | Yes |
| ValidTo | datetime | ISO_8601 After End Time promotion is closed | Yes |
| FreeRoundsCount | int | Number of Free Rounds | Yes |
| Games | string[] | List of Game Codes where player can activate Free Rounds | Yes |
| ExternalPlayerIds | string[] | List of user external player ids | Yes |
| BetSelection | Enum(UseBetValue, UseBetLevel) | Define how the bet value will be set | Yes |
| BetLevel | int | Bet Level | No, required if BetSelection is UseBetLevel |
| BetValue | decimal | Bet value | No, required if BetSelection is UseBetValue |

**Request Body Schema:**
```json
{
  "IntegrationType": 1,
  "CasinoId": "OperatorName",
  "Currency": "EUR",
  "ValidFrom": "2025-1-8T13:58:00+0100",
  "ValidTo": "2025-12-31T15:40:00+0100",
  "FreeRoundsCount": 10,
  "Games": ["GameNameExample01", "GameNameExample02", "GameNameExample03"],
  "ExternalPlayerIds": ["externalPlayerId_01", "externalPlayerId_02"],
  "BetSelection": "UseBetValue",
  "BetValue": 100.0
}
```

**Response - Success Schema:**
```json
{
  "FaziPromotionId": 6016
}
```

**Response - Client Error - Status Code = BadRequest(400):**
```json
{
  "ErrorCode": 5201,
  "Message": "Integration Type cannot be negative."
}
```

**Response - Authorization Error - Unauthorized(401):** Standard HTTP 401

**Response - The client does not have access rights to the content Error - Forbidden (403):** Standard HTTP 403

**Response - Server Error - Status Code = InternalServerError(500):** Standard HTTP 500

### Create Promotion V2 API Call

**Route:** `POST /api/v2/promotions`

**Description:**
This API endpoint allows clients to create a new promotion by providing the necessary promotion details in the request body. Unlike the original endpoint, the V2 version is designed for use when providing the actual bet value (not multiplied by 100). Upon successful validation and creation, the server responds with the unique Fazi ID of the newly created promotion.

**Parameters:**

| Name | Type | Description | Required |
|------|------|-------------|----------|
| IntegrationType | int | Fazi integration type | Yes |
| CasinoId | string | Casino Id in Fazi system | Yes |
| Currency | string | Currency | Yes |
| ExternalPromotionId | string | Unique id | No |
| ValidFrom | datetime | ISO_8601 Start time | Yes |
| ValidTo | datetime | ISO_8601 After End Time promotion is closed | Yes |
| FreeRoundsCount | int | Number of Free Rounds | Yes |
| Games | string[] | List of Game Codes where player can activate Free Rounds | Yes |
| ExternalPlayerIds | string[] | List of user external player ids | Yes |
| BetSelection | Enum(UseBetValue, UseBetLevel) | Define how the bet value will be set | Yes |
| BetLevel | int | Bet Level | No, required if BetSelection is UseBetLevel |
| BetValue | decimal | Bet value | No, required if BetSelection is UseBetValue |

**Request Body Schema:**
```json
{
  "IntegrationType": 1,
  "CasinoId": "OperatorName",
  "Currency": "EUR",
  "ValidFrom": "2025-1-8T13:58:00+0100",
  "ValidTo": "2025-12-31T15:40:00+0100",
  "FreeRoundsCount": 10,
  "Games": ["GameNameExample01", "GameNameExample02", "GameNameExample03"],
  "ExternalPlayerIds": ["externalPlayerId_01", "externalPlayerId_02"],
  "BetSelection": "UseBetValue",
  "BetValue": 1.0
}
```

**Response - Success Schema:**
```json
{
  "FaziPromotionId": 6017
}
```

**Response - Client Error - Status Code = BadRequest(400):**
```json
{
  "ErrorCode": 5201,
  "Message": "Integration Type cannot be negative."
}
```

**Response - Authorization Error - Unauthorized(401):** Standard HTTP 401

**Response - The client does not have access rights to the content Error - Forbidden (403):** Standard HTTP 403

**Response - Server Error - Status Code = InternalServerError(500):** Standard HTTP 500

### Cancel Promotion API Call

**Route:** `POST /api/promotions/cancel`

**Description:**
This API endpoint allows users to cancel an existing promotion by providing its unique identifier (FaziPromotionId) in the request body. Upon successful cancellation, the promotion will be disabled for future users in the system.

It is important to note that the cancellation of the promotion will not affect users who have already activated the promotion.

**Parameters:**

| Name | Type | Description | Required |
|------|------|-------------|----------|
| FaziPromotionId | int | Fazi Promotion Id | Yes |

**Request Body Schema:**
```json
{
  "FaziPromotionId": 6016
}
```

**Response - Success Schema:**
```
Status: 200 OK
```

**Response - Client Error - Status Code = BadRequest(400):**
```json
{
  "ErrorCode": 5213,
  "Message": "Promotion ID must be greater than zero."
}
```

**Response - Authorization Error - Unauthorized(401):** Standard HTTP 401

**Response - The client does not have access rights to the content Error - Forbidden (403):** Standard HTTP 403

**Response - Server Error - Status Code = InternalServerError(500):** Standard HTTP 500

### Get Potential Total Bets For Promotion API Call

**Route:** `POST /api/promotions/potential-bets`

**Description:**
This API endpoint returns a list of potential total bet values for a promotion based on the intersection of supported bet values across the specified games. The request body contains a list of game names, and the response provides a list of possible bet values (in the portal's currency) that are supported by all the selected games.

**Parameters:**

| Name | Type | Description | Required |
|------|------|-------------|----------|
| GameNames | List<string> | A list of game names that the user wants to include in the promotion | Yes |
| Currency | string | The currency code (3 uppercase letters) | Yes |

**Request Body Schema:**
```json
{
  "GameNames": ["GameNameExample01", "GameNameExample02", "GameNameExample03"],
  "Currency": "EUR"
}
```

**Response - Success Schema:**
```json
{
  "PotentialTotalBets": [
    "totalBetValue_01",
    "totalBetValue_02",
    "totalBetValue_03",
    "totalBetValue_04"
  ]
}
```

*Note: PotentialBets is of type List<decimal>*

**Response - Client Error - Status Code = BadRequest(400):** Standard HTTP 400

**Response - Authorization Error - Unauthorized(401):** Standard HTTP 401

**Response - The client does not have access rights to the content Error - Forbidden (403):** Standard HTTP 403

**Response - Server Error - Status Code = InternalServerError(500):** Standard HTTP 500

---

## Error Codes

| Error Code | Description |
|------------|-------------|
| 5201 | Integration Type cannot be negative. |
| 5202 | Invalid Integration Type value |
| 5203 | Casino Id is required. |
| 5204 | Currency is required. |
| 5205 | Valid From date must be provided and it must be in the future. |
| 5206 | Valid To date must be provided, it must be in the future, and it must be greater than Valid From. |
| 5207 | Free Rounds Count must be greater than zero. |
| 5208 | External Player Ids must not be empty. |
| 5209 | Invalid BetSelection value. Available values are 'UseBetLevel' or 'UseBetValue'. |
| 5210 | Bet Value must be provided when BetSelection is UseBetValue and must be greater than zero. |
| 5211 | BetLevel must be provided when BetSelection is UseBetLevel and must be greater than zero. |
| 5212 | Invalid bet value. The selected bet value is not supported by all the provided games. |
| 5213 | Invalid bet level. The selected bet level is not supported by all the provided games. |
| 5214 | Portal not found for the provided IntegrationType, CasinoID, and Currency. |
| 5215 | Promotion ID must be greater than zero. |
| 5216 | Create Promotion Request model cannot be null. |
| 5217 | Cancel Promotion Request model cannot be null. |
| 5218 | The list of user External Player IDs contains duplicates. Each user ID must be unique. |
| 5219 | Promotion limit exceeded. This error occurs when one or more defined limits are exceeded. The message will be automatically generated based on the exceeded limit. Possible limits include: maximum number of free spins per game awarded to a player, maximum total bet per free spin per game, and the maximum offset of the start date for the promotion per game. |