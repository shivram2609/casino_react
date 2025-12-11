Page Contents

Client Certificate Authentication

Bonus.GetPendingBonusTransactions

**Operator API v1** is based on the [JSON-RPC 2.0](http://www.jsonrpc.org/specification) protocol.

It operates over HTTPS, so the [JSON-RPC 2.0 over HTTPS](https://www.simple-is-better.org/json-rpc/transport_http.html) documentation will also be useful.

> **Attention!**
> 
> The HTTP headers must be exactly as follows:
> 
> `Content-Type: application/json`  
> `Content-Length`: must contain the correct body length according to the [HTTP-specification](https://www.w3.org/Protocols/rfc2616/rfc2616-sec4.html#sec4.4).  
> `Accept: application/json`

All methods should be called as JSON-RPC 2.0 [Request](https://www.jsonrpc.org/specification#request_object) (not [Notification](https://www.jsonrpc.org/specification#notification)).

This means that the `id` field (a random request identifier) must be included in each request.

The game provider endpoint for **Operator API v1** is: [https://api.mascot.games/v1/](https://api.mascot.games/v1/).

It expects to receive requests with a client certificate using [JSON-RPC 2.0](http://www.jsonrpc.org/specification) protocol, as described above.

![uml diagram](https://kroki.io/d2/svg/eJxNzLsNgDAMBNDeU9wCWcAFBQ0tEhMYsEIE-SiBgu0RgSLVnU_yo9VlXU4XAyM7u51Es4Td5nglRi9hx_B2SofcmhljTbLilTGIV5pjuAqjf4OKllKx6SsNB2PwKfRrMB3-hwq2d1Wb4QFypTpf)

-   [Documentation](https://docs.mascot.games/en/operator/v1/auth/client-certificate)

If you're using PHP, you might consider using a ready-to-go client:

-   [Documentation](https://docs.mascot.games/en/operator/v1/client/php)

Returns a list of available games.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `BankGroupId` | String | No | Unique bank group identifier. |

**Response parameters:**

| Key | Type | Description |
| --- | --- | --- |
| `Games` | Array of Objects | Each object is a  
**Game Object**. |

**Game Object:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `Id` | String | Yes | This identifier is used to run a specific game.
For example, refer to the [`Session.CreateDemo`](https://docs.mascot.games/en/operator/v1#sessioncreatedemo) method.

 |
| `Name` | String | Yes | Game name. |
| `Description` | String | Yes | Short game description. |
| `SectionId` | String | Yes | Game brand identifier. |
| `Type` | String | Yes | Game type. |
| `Tags` | Array of Strings | No | Some games may be marked with special tags which can be used to determine whether a particular feature is supported or not.

**Possible tags:**  
\* `FR` - supports freeround mode.  
\* `NoD` - no demo game support.  
\* `PC` - games are only for desktop usage.  
\* `mobile` - games are only for mobile devices usage.  
\* `nowager` - the game does not support wagers. In other words, it cannot and should not be played using casino-issued bonus funds.

**Note:** There are more game tags available  
when you request a complete game list.

 |
| `Format` | String | Yes | Game format. |
| `Settings` | Object | No | **Game Settings Object**.

Requires `BankGroupId` parameter to be set.

 |
| `LinesCount` | String | No | This field displays the number of lines in the game.

For ways-based games, it appears as a range, such as `243-3125w`.

 |
| `BaseBet` | Integer | No | This field is used to calculate the desired bet in the game when using any denomination-based settings while creating a game session with the `Session.Create` method.

**Formula:**  
`The game bet = BaseBet * Denomination`.

 |

**Game Settings Object:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `CoinValue` | Integer | No | Coin value in games.
All in-game monetary values are divided by the `CoinValue` parameter before being displayed in the game.

For example, in USD, the `CoinValue` is _100_.

This means that if you provide a value of _1000_, it will be displayed as _10.00_ in the game.

 |
| `Denominations` | Array of Numbers | No | List of available denominations.

Can be used to start the game in the free rounds  
mode for the desired denomination.

Search: `freeround_denomination`.

 |

**Request example:**

> **Note:** The example above requires a bank group `GoldenBet_EUR` to be created before the method call.
> 
> Omit this parameter to remove the game settings information.

**Response example:**

Creates or updates a bank group (aka “upsert”).

> **Note:** The currency of a bank group may be set only **once**.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `Id` | String | Yes | Unique bank group identifier. |
| `Currency` | String | Yes | Bank group currency code.
This field is ignored during updates  
since the currency cannot be changed  
after the bank group is created.

 |
| `SettingsPatch` | String | No | A game settings patch to be applied to the bank group.

To reset the patch, set an empty string.

For advanced operators use.

 |

**Response parameters:**  
_This method has no response parameters._

**Request example:**

**Response example:**

> **Note:** As long as the `result` field exists and there is no `error` field, it is considered a successful response.

Creates or updates a player (aka “upsert”).

> **Note:** The bank group for a player can be set only **once**.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `Id` | String | Yes | Unique player identifier. |
| `BankGroupId` | String | Yes | Bank group identifier.
The bank group that the player is going to work with.

This field is ignored on update.

 |
| `Nick` | String | No | A player nickname.

Some of the games may display it.

**Not unique.**

 |

**Response parameters:**  
_This method has no response parameters._

**Request example:**

**Response example:**

Creates a bonus.

_The bonuses are used to create a game session to play in freerounds mode._

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `Id` | String | Yes | Unique bonus identifier. |

**Response parameters:**  
_This method has no response parameters._

**Request example:**

**Response example:**

Returns a list of unprocessed `collectBonusReward` transactions that are less than 24 hours old.

**Request parameters:**  
_This method has no request parameters._

**Response parameters:**

| Key | Type | Description |
| --- | --- | --- |
| `Transactions` | Array of Objects | Each object is a  
**Transaction Object**. |

**Transaction Object:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `Id` | String | Yes | This identifier is used to identify the transaction. |
| `PlayerId` | String | Yes | A player identifier. |
| `GameId` | String | Yes | A game identifier. |
| `SessionId` | String | Yes | Unique game session identifier. |
| `Currency` | String | Yes | A three-character [ISO 4217 currency code](https://docs.mascot.games/en/reference_data#currencies) for the `BonusWinAmount`. |
| `BonusWinAmount` | Integer | Yes | The amount to deposit into the player's account, specified in cents. |
| `BonusId` | String | Yes | A bonus identifier. |

**Request example:**

**Response example:**

Creates a game session.

A game session remains available for **10 minutes** after its creation or the last spin.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `PlayerId` | String | Yes | A player identifier. |
| `GameId` | String | Yes | A game identifier. |
| `BonusId` | String | No | A bonus identifier. |
| `RestorePolicy` | String | No | Session creation behavior. See **`RestorePolicy` options** below. |
| `Params` | Object | No | Additional optional session parameters. |
| `AlternativeId` | String | No | An alternative session identifier.
**Must be unique if set.**

 |
| `PlayerIp` | String | No | The player's original IP address can be either IPv4 or IPv6. This field is optional but recommended.

Example: `198.51.100.1`

 |

**`RestorePolicy` options:**

| Value | Description |
| --- | --- |
| `Create` | Creates a brand-new game session with a fresh state.
This policy is used by **default** if the `RestorePolicy` option is not specified.

 |
| `Restore` | **Recommended.**

Attempts to restore a previous game session state into a new game session.

If no matching game session exists with the given parameters (`PlayerId` + `GameId` + `BonusId?`), it falls back to `Create` case.

 |

> **Note:** When a new game session is created, all previous open game sessions are implicitly closed.

**`Params` options:**

| Key | Type | Description |
| --- | --- | --- |
| `denomination_level` | Integer | Sets the coin price for the game session, which may be used to adjust the bet size. It can take any value from **1** to **infinity**.
If the value is out of range, the maximum or minimum allowable value will be used.

 |
| `freeround_denomination` | Float | Sets a fixed coin price during free rounds in the specified currency.

For example: `0.01`.

**Note**: The `denomination_level` parameter is ignored when used with `freeround_denomination`.

 |
| `home_url` | String | The default value is `true`.

**Possible values:**  
\* `true`: The exit button is shown in the game and functions as a "Go back" button in the browser.  
\* `false`: The exit button is hidden.  
\* `https://custom_url/custom_path`: The exit button is shown and redirects the player to the specified URL when pressed.

 |
| `home_url_target` | String | The default value is `self`.

This setting changes the behavior of the exit button and allows you to choose the strategy for redirecting different parts of the player’s browser (iframe, tab, window) to the `home_url`.

The choice of strategy depends on how and where you plan to display the game session to the player.

For more information, refer to the `_target` attribute of the `<a>` HTML tag.

**Possible values:**  
\* `self`: Uses the current browsing context.  
\* `parent`: Uses the parent browsing context of the current one. If there is no parent, it behaves like `self`.  
\* `top`: Uses the topmost browsing context. If there are no parents at all, it behaves like `self`.

 |
| `language` | String | Sets language to a game if the game supports it, otherwise `en` is applied.

**Available list:** `en`, `fr`, `de`, `ru`, `cn`, `es`, `pl`, `it`, `tr`, `cn`, `ja`, `mt`, `ro`, `uk`, `bg`.

 |
| `rnb_disabled` | Any | Disables both **Risk** and **Buy** features in the game when set to any value other than `0`.

**Possible values:**  
\* `true`: **Risk** and **Buy** features will be disabled in the game.  
\* `0`: Acts as if the parameter was not provided; the RNB feature remains enabled.

 |
| `rnb_restrict` | String | Limits specific **RNB features** (Risk 'n' Buy) in the game.

**Possible values:**  
\* `only-buy`: Enables only the **Buy** feature; Risk is disabled.  
\* `only-risk`: Enables only the **Risk** feature; Buy is disabled.

Compatible with `rnb_disabled`.  
If `rnb_disabled=true` is set, both features will be disabled, and `rnb_restrict` will have no effect.

**Note**: If the specified feature is not supported by the game, this setting has no effect.

 |

**Response parameters:**

| Key | Type | Description |
| --- | --- | --- |
| `SessionId` | String | Unique game session identifier. |
| `SessionUrl` | String | A game session URL.
**Format:** `https://{SessionId}.mascot.games/`.

 |

**Request example:**

**Response example:**

Creates a demo game session.

These types of sessions do not require a connection to the Seamless API server.

A demo game session remains available for **30 minutes** after its creation or the last spin.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `GameId` | String | Yes | Game identifier. |
| `BankGroupId` | String | Yes | Bank group identifier. |
| `StartBalance` | Integer | No | Start balance value in cents.
If not specified, the default value is 10000 cents.

 |
| `Params` | Object | No | Additional session parameters. |
| `PlayerIp` | String | No | The player's original IP address can be either IPv4 or IPv6. This field is optional but recommended.

Example: `198.51.100.1`

 |

**`Params` options:**

| Key | Type | Description |
| --- | --- | --- |
| `denomination_level` | Integer | Sets the coin price for the game session, which may be used to adjust the bet size. It can take any value from **1** to **infinity**.
If the value is out of range, the maximum or minimum allowable value will be used.

 |
| `home_url` | String | The default value is `true`.

**Possible values:**  
\* `true`: The exit button is shown in the game and functions as a "Go back" button in the browser.  
\* `false`: The exit button is hidden.  
\* `https://custom_url/custom_path`: The exit button is shown and redirects the player to the specified URL when pressed.

 |
| `home_url_target` | String | The default value is `self`.

This setting changes the behavior of the exit button and allows you to choose the strategy for redirecting different parts of the player’s browser (iframe, tab, window) to the `home_url`.

The choice of strategy depends on how and where you plan to display the game session to the player.

For more information, refer to the `_target` attribute of the `<a>` HTML tag.

**Possible values:**  
\* `self`: Uses the current browsing context.  
\* `parent`: Uses the parent browsing context of the current one. If there is no parent, it behaves like `self`.  
\* `top`: Uses the topmost browsing context. If there are no parents at all, it behaves like `self`.

 |
| `language` | String | Sets language to a game if the game supports it, otherwise `en` is applied.

**Available list:** `en`, `fr`, `de`, `ru`, `cn`, `es`, `pl`, `it`, `tr`, `cn`, `ja`, `mt`, `ro`, `uk`, `bg`.

 |

**Response parameters:**

| Key | Type | Description |
| --- | --- | --- |
| `SessionId` | String | Unique game session identifier. |
| `SessionUrl` | String | A game session URL.
**Format:** `https://{SessionId}.mascot.games/`.

 |

**Request example:**

**Response example:**

Explicitly closes the opened game session.

> **Note:** To calculate statistics in our back-office, you may need to close the session by this method call.
> 
> This method should only be called if you want to calculate statistics immediately.
> 
> Otherwise, prefer the default way: each new session closes the previous one.  
> Refer to the `RestorePolicy` parameter in the [`Session.Create`](https://docs.mascot.games/en/operator/v1#sessioncreate) method request.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `SessionId` | String | Yes | Game session identifier. |

**Response parameters:**  
_This method has no response parameters._

**Request example:**

**Response example:**

This method returns token to compose a game history link to open the HTML page.

**Request parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `SessionId` | String | Yes | Unique game session identifier. |
| `ExpiryInSeconds` | Integer | Yes | The lifetime of the token in seconds. |

**Response parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `Token` | String | Yes | A token to access the game history interface. |
| `ExpiresAt` | String | Yes | Token expiration time in Unix timestamp format. |

**Request example:**

**Response example:**

To access full session history, use the following URL:

To display only particular round, use the following URL:

**Query parameters:**

| Key | Type | Required? | Description |
| --- | --- | --- | --- |
| `t` | String | Yes | A token to access the game history interface. |
| `lang` | String | No | A two-letter lowercase language code. |
| `round_id` | String | No | A game round identifier that can be found in money transaction operation requests, such as when a [`withdrawAndDeposit`](https://docs.mascot.games/seamless/v2#withdrawAndDeposit) request is received in the **Seamless API v2**. |

Error responses follow the structure defined by the [JSON-RPC 2.0 specification](https://www.jsonrpc.org/specification#error_object).

This error occurs when the game provider fails to create a game session during the [`Session.Create`](https://docs.mascot.games/en/operator/v1#sessioncreate) method call.

This error occurs when the game provider receives an error from your Seamless API server during the [`Session.Create`](https://docs.mascot.games/en/operator/v1#sessioncreate) method call.

This error occurs when the specified bonus ID does not exist during the [`Session.Create`](https://docs.mascot.games/en/operator/v1#sessioncreate) method call.

**Possible causes:**

-   The [`Session.Create`](https://docs.mascot.games/en/operator/v1#sessioncreate) request is malformed.
-   Incorrect parameters were provided in the request.
-   The player and/or bank group do not exist yet.
-   Your Seamless API server failed to process the player's balance request to register their starting balance.

**Possible solutions:**

-   Check the request and response examples; ensure your requests look like them.
-   Recreate the player and/or bank group. The requests are idempotent.
-   Ensure that our IP addresses are whitelisted (you can request the complete IP list from our support team).
-   Confirm that you can receive getBalance requests from us.
-   Verify the **Seamless API** webhook address.
-   Ensure the HTTP headers are exactly as follows:

Sometimes, when you open a game session, you may encounter a white page displaying only the **SERVER ERROR** message.

This error indicates that the game failed to start due to incorrect settings.

Please contact support for assistance in resolving this issue.