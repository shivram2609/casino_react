Page Contents

Error 1: ErrNotEnoughMoney

Error 2: ErrIllegalCurrency

Error 3: ErrNegativeDeposit

Error 4: ErrNegativeWithdrawal

Error 5: ErrSpendingBudgetExceeded

Error 6: ErrMaxBetLimitExceeded

**Seamless API v2** allows the game provider to interact with player balances on the operators' side by API.

This API is based on the [JSON-RPC 2.0](http://www.jsonrpc.org/specification) protocol.

The server implementation should use [JSON-RPC 2.0 over HTTPS](https://www.simple-is-better.org/json-rpc/transport_http.html) for transport.

Set up a [webhook URL](https://docs.mascot.games/en/seamless/v2#webhook-setup) where we will send requests.

This setup will enable you to create a game session with the **Operator API** and receive your first request to return the player's balance.

Set up a simple HTTP application that expects to receive JSON-RPC 2.0 requests.

Implement at least the `getBalance` method to be able to create and start game sessions via the **Operator API**.

Please note that spins and other in-game features will only be available after the `withdrawAndDeposit` method has been implemented.

> **Note:** Ensure you respond with a `200 OK` status, the `Content-Type` header is strictly `application/json`, and the HTTP response body has a valid JSON-RPC 2.0 response object.

> **Warning:** Ensure your response ID matches the request ID. If it does not, the Game Provider will not consider the response valid.

The [authentication process](https://docs.mascot.games/en/seamless/v2#authentication) can be delegated to a reverse proxy (e.g. Nginx).

We support both `http://` and `https://` schemes.

The `http://` scheme works without authentication, allowing you to set aside the authentication step during development.

For production setups, `https://` is required.

> **Note:** Ensure that the webhook address resolves to a publicly accessible IP address.

Enter your webhook URL in the `Callback Address` field in our back office and save it.

![certificate_creation.png](https://docs.mascot.games/certificate_creation.png)

**Examples:**

-   `http://dev.example.com/seamless/v2`
-   `https://seamless.example.com/`

To ensure security, the Seamless API server should verify a client certificate to authorize requests.

Use the following Certificate Authority for verification: [seamless-ca.pem](https://raw.githubusercontent.com/casino25/php-api-client/master/ssl/seamless/seamless-ca.pem).

Download and prepare it for setup:

Here's an example of an Nginx configuration for TLS traffic termination and request authentication:

Nginx will receive requests, verify the client certificate, and pass the requests to the HTTP handler of your service.

It will effectively terminate TLS traffic and handle authentication for you.

These methods should be implemented on the operator's side so that the Game Provider can handle money transactions and players' balances during the game play.

This method returns the current balance of the player's account.

It may also return the number of remaining free rounds if a `bonusId` parameter is included in the request and there is an available bonus balance.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `callerId` | Integer | Yes | A numeric operator ID used to distinguish between operator accounts. |
| `playerName` | String | Yes | Player identifier provided by the operator through the Operator API. |
| `currency` | String | Yes | A three-character [ISO 4217](https://en.wikipedia.org/wiki/ISO_4217) currency code for the amount. |
| `gameId` | String | No | Game identifier used by the game provider. |
| `bonusId` | String | No | Bonus identifier used by the operator to create a bonus game session with free rounds.
If `bonusId` is passed, the game session is considered bonus.

 |
| `sessionId` | String | No | Game session identifier used by the game provider. |
| `sessionAlternativeId` | String | No | Additional alternative game session identifier used by the operator. |

**Response parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `balance` | Integer | Yes | Current player balance. |
| `freeroundsLeft` | Integer | No | Number of remaining free rounds on the player's bonus account. |

**Request example:**

**Response example:**

> **Note:** In this case, `4400` represents **44.00** `EUR`.

## [¶](https://docs.mascot.games/en/seamless/v2#withdrawanddeposit) withdrawAndDeposit

This method provides a more efficient way to process deposits and withdrawals, requiring only one call instead of two.

To perform a money transaction, follow these steps:

1.  **Charge free rounds**:

-   if `bonusId != ""` and `chargeFreerounds > 0`:
    -   **yes**: deduct the requested free rounds value `chargeFreerounds` from the player's balance and skip the **Make bet** step.
    -   **no**: go to the **Make bet** step.

2.  **Make bet**: Subtract the `withdraw` amount from the player's balance.
3.  **Add win**: Add the `deposit` amount to the player's balance.

> **Note**: If the connection is interrupted and no response is received, resulting in an uncertain state, the system will initiate a rollback transaction with the next `rollbackTransaction` request.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `callerId` | Integer | Yes | A numeric operator ID used to distinguish between operator accounts. |
| `playerName` | String | Yes | Player identifier provided by the operator through the Operator API. |
| `withdraw` | Integer | Yes | Amount to withdraw from the player's account, specified in cents. |
| `deposit` | Integer | Yes | Amount to deposit into the player's account, specified in cents. |
| `currency` | String | Yes | A three-character [ISO 4217 currency code](https://docs.mascot.games/en/reference_data#currencies) for the amount. |
| `transactionRef` | String | Yes | Money transaction identifier used by the game provider. |
| `gameRoundRef` | String | No | Game round identifier used by the game provider. |
| `gameId` | String | No | Game identifier used by the game provider. |
| `bonusId` | String | No | Bonus identifier used by the operator to create a bonus game session with free rounds.
If `bonusId` is passed, the game session is considered bonus.

 |
| `sessionId` | String | No | Game session identifier used by the game provider. |
| `sessionAlternativeId` | String | No | Additional alternative game session identifier used by the operator. |
| `reason` | String | No | The reason the method is called by the game provider.

Primarily used to indicate the need to close the current game round.

See the **`reason` options** description below.

 |
| `chargeFreerounds` | Integer | No | The number of free rounds to subtract from the player's free rounds balance. |
| `spinDetails` | Object | No | Spin details.  
See **`spinDetails` Object** description below. |

**`reason` options:**

| Key | Description |
| --- | --- |
| `GAME_PLAY` | Keep the game round open. |
| `GAME_PLAY_FINAL` | Close the game round. |

**`spinDetails` Object:**

**Response parameters:**

> **Attention!** The operator must ensure the uniqueness of the `transactionId` value provided by the operator's side.

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `newBalance` | Integer | Yes | The player's balance, specified in cents, after the transaction is executed. |
| `transactionId` | String | Yes | Money transaction identifier on the operator's side.
If you do not have your own money transaction IDs, the simplest option is to use our transaction ID from the `transactionRef` field. We guarantee its uniqueness.

 |
| `freeroundsLeft` | Integer | No | Number of remaining free rounds on the player's bonus account. |

**Request example:**

> **Note:** In this example, the game intends to either charge 1 free round or make a bet of 0.20 EUR and then add a win of 1.00 EUR.

**Response example:**

If an error occurs during the `withdrawAndDeposit` requests, the game session may request a money transaction rollback.

This method call notifies the operator that the game has requested a money transaction rollback.

The rollback does not need to be executed immediately; instead, save the request and delay execution if possible.

If the game provider platform fails to request a rollback execution, it will repeat the rollback requests every 60 seconds for 24 hours.

Since a money transaction involves both a withdrawal and a deposit, the method will revert both the bet and the win at the same time.

To roll back a money transaction, you need to reverse all actions performed during the `withdrawAndDeposit` method call.

If the requested transaction does not exist yet, save it and mark it as rolled back. Return an error if another `withdrawAndDeposit` request with this `transactionRef` is received.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `callerId` | Integer | Yes | A numeric operator ID used to distinguish between operator accounts. |
| `playerName` | String | Yes | Player identifier provided by the operator through the Operator API. |
| `transactionRef` | String | Yes | Money transaction identifier used by the game provider. |
| `gameRoundRef` | String | No | Game round identifier used by the game provider. |
| `gameId` | String | No | Game identifier used by the game provider. |
| `bonusId` | String | No | Bonus identifier used by the operator to create a bonus game session with free rounds.
If `bonusId` is passed, the game session is considered bonus.

 |
| `sessionId` | String | No | Game session identifier used by the game provider. |
| `sessionAlternativeId` | String | No | Additional alternative game session identifier used by the operator. |

**Response parameters:**  
_This method has no response parameters._

> **Warning:** we expect the `result` field to be **an empty object**. Look at the example below.

**Request example:**

**Response example:**

If a player plays a bonus game and a casino configured with Balance type: seamless\_v2 and Free Round type: wallet, the game session will call the `collectBonusReward` method upon completion.

This method call notifies the operator that the bonus game has ended and provides information about the player's winnings.

If the game provider platform fails to receive confirmation of reward collection, it will repeat the `collectBonusReward` request using an exponential backoff strategy: every minute multiplied by 2^N, where N is the retry attempt number. Retries will continue for up to 24 hours.

Since bonus rounds may involve internal balances, the operator must ensure that the winnings are correctly reflected in the player's wallet balance.

To process the bonus reward, apply the winnings specified in the `collectBonusReward` payload to the appropriate player account.

If the referenced bonus transaction has not been registered yet, save the request and mark it as rewarded. Return an error if another `collectBonusReward` request with the same transactionRef is received.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `callerId` | Integer | Yes | A numeric operator ID used to distinguish between operator accounts. |
| `playerName` | String | Yes | Player identifier provided by the operator through the Operator API. |
| `depositAmount` | Integer | Yes | Amount to deposit into the player's account, specified in cents. |
| `currency` | String | Yes | A three-character [ISO 4217 currency code](https://docs.mascot.games/en/reference_data#currencies) for the amount. |
| `transactionRef` | String | Yes | Money transaction identifier used by the game provider. |
| `bonusId` | String | Yes | A bonus identifier used by the operator to create a bonus game session with free rounds. |
| `gameRoundRef` | String | No | Game round identifier used by the game provider. |
| `gameId` | String | No | A game identifier. |
| `sessionId` | String | No | Game session identifier used by the game provider. |
| `sessionAlternativeId` | String | No | Additional alternative game session identifier used by the operator. |

**Request example:**

**Response example:**

The server on the operator's side should be configured to send the errors listed below if the cause of the error matches the provided descriptions.

To return any other error not defined by our system, you can use codes **greater than 1000**. These errors will **require a money transaction rollback**.

> **Note:** For the game provider, only the _**integer**_ error code is significant, as error determination is based on reading the error code, not the associated message.
> 
> Consequently, you can use any custom error message in the `message` field.

> **Warning:** Some errors returned in response to our requests may **require a rollback of the money transaction**. Check the error description for additional information.

**Reserved codes:**

| Code | Message | Meaning |
| --- | --- | --- |
| `-32700` | Parse error | Invalid JSON was received by the server. An error occurred on the server while parsing the JSON text. |
| `-32600` | Invalid Request | The JSON sent is not a valid Request object. |
| `-32601` | Method not found | The specified method does not exist or is not available. |
| `-32602` | Invalid params | Invalid parameters were provided for the method. |
| `-32603` | Internal error | Internal JSON-RPC error. |
| `-32000` to `-32099` | Server error | Reserved for implementation-defined server errors. |
| `0` to `1000` | Operator error | Defined operator errors by the Game Provider. |

For more information about error objects, refer to the [JSON-RPC 2.0 specification](https://www.jsonrpc.org/specification#error_object).

**Example:**

The game provider attempted to withdraw an amount specified in the `withdraw` field of the [withdrawAndDeposit](https://docs.mascot.games/en/seamless/v2#withdrawAndDeposit) request, but the player’s balance was insufficient.

When this error is returned, the game provider considers the money transaction as **not executed**.

**The rollback cycle is not started in this case.**

The game provider sends a request with a currency code in the `currency` field of the [withdrawAndDeposit](https://docs.mascot.games/en/seamless/v2#withdrawAndDeposit) request that is not supported by the operator's server.

When this error is returned, the game provider considers the money transaction as **not executed**.

**The rollback cycle is not started in this case.**

The value of the `deposit` field in the [withdrawAndDeposit](https://docs.mascot.games/en/seamless/v2#withdrawAndDeposit) request is less than zero or incorrect. This value should be zero or greater.

When this error is returned, the game provider considers the money transaction as **not executed**.

**The rollback cycle is not started in this case.**

The value of the `withdraw` field in the [withdrawAndDeposit](https://docs.mascot.games/en/seamless/v2#withdrawAndDeposit) request is less than zero or incorrect. This value should be zero or greater.

When this error is returned, the game provider considers the money transaction as **not executed**.

**The rollback cycle is not started in this case.**

The game provider attempted to `withdraw` money from the player's balance in the [withdrawAndDeposit](https://docs.mascot.games/en/seamless/v2#withdrawAndDeposit) request, but the player has reached their budget limit. As a result, a "_Play limit has been reached_" popup is displayed in the game interface, if possible.

When this error is returned, the game provider considers the money transaction as **not executed**.

**The rollback cycle is not started in this case.**

The game provider tried to `withdraw` money from the player's balance in the [withdrawAndDeposit](https://docs.mascot.games/en/seamless/v2#withdrawAndDeposit) request, but the bet has reached the maximum bet limit on the operator's side. As a result, a popup message is displayed in the game interface, if possible.

When this error is returned, the game provider considers the money transaction as **not executed**.

**The rollback cycle is not started in this case.**

During the [withdrawAndDeposit](https://docs.mascot.games/en/seamless/v2#withdrawAndDeposit) request execution, the operator tried to process the request but encountered an internal error.

When this error is returned, the game provider considers the money transaction as **not executed**. The player will see an error in the game and will be required to refresh the game session page.

**The rollback cycle is not started in this case.**

This error code should be returned in the [withdrawAndDeposit](https://docs.mascot.games/en/seamless/v2#withdrawAndDeposit) response if the request cannot be handled at the moment for any reason and a money transaction rollback cycle needs to be initiated.

When this error occurs, the game provider treats the transaction as **not executed**, and the player will see an internal error message in the game, requiring them to refresh the game session page.

**Requires a rollback, if possible.**