# Free Round Explanation

Based on the FAZI Free Rounds documentation, here is how Free Rounds work and why they're valuable for your game service.

## What are Free Rounds?

Free Rounds (also called Free Spins) are promotional features where players can play casino games without using their own money. Instead, the casino provides a predetermined number of free spins with a specific bet value, and any winnings from these free rounds are credited to the player's account.

## How Free Rounds Work

### 1. **Promotion Creation**
- You create a promotion with specific parameters:
  - **Free Rounds Count**: How many free spins to give (e.g., 10, 20, 50)
  - **Games**: Which games are eligible (in your case, "WildHot40" and "BonusEpicCrown")
  - **Bet Value/Level**: The bet amount for each free spin
  - **Valid Period**: When the promotion is active
  - **Target Players**: Specific players or all players

### 2. **Player Activation**
- Players activate the promotion within the specified games
- They don't need to place real money bets during free rounds

### 3. **Gameplay Process**
- Players play through all their free rounds
- **Important**: Individual bets and wins during free rounds are NOT sent to your wallet system
- All winnings are accumulated on the game provider's side

### 4. **Cumulative Win Settlement**
- After all free rounds are completed, the total winnings are sent to your wallet via the `/api/integration/promo-win` endpoint
- This is a single transaction representing the cumulative winnings from all free rounds

## Why Add Free Rounds to Your Game Service?

### 1. **Player Acquisition & Retention**
- **Attract New Players**: Free rounds are a low-risk way for new players to try your games
- **Retain Existing Players**: Reward loyal players with free spins
- **Increase Engagement**: Players are more likely to return when they have free rounds to use

### 2. **Revenue Generation**
- **Player Conversion**: Players who win on free rounds are more likely to deposit real money
- **Extended Play Sessions**: Free rounds keep players engaged longer
- **Cross-Game Promotion**: Players might discover new games through free round promotions

### 3. **Marketing & Promotional Tool**
- **Seasonal Campaigns**: Perfect for holidays, special events, or new game launches
- **Targeted Promotions**: You can offer different free round packages to different player segments
- **Competitive Advantage**: Many players specifically look for casinos offering free spins

### 4. **Risk Management**
- **Controlled Costs**: You set the exact bet value and number of rounds
- **Predictable Budget**: You know the maximum potential cost upfront
- **No Real Money Risk**: Players can't lose their own money during free rounds

### 5. **Technical Benefits**
- **Simple Integration**: The FAZI system handles the complex logic
- **Automatic Settlement**: No manual intervention needed for win processing
- **Retry Mechanism**: Built-in retry system ensures reliable win processing

## Example Use Cases

1. **New Player Welcome Bonus**: 20 free spins on "WildHot40" for new registrations
2. **Loyalty Rewards**: 10 free spins on "BonusEpicCrown" for players who haven't played in a week
3. **Game Launch Promotion**: 50 free spins on a new game to drive initial traffic
4. **Deposit Match**: 15 free spins for every €20 deposit

## Key Considerations

- **Game Selection**: You've already filtered to "WildHot40" and "BonusEpicCrown" - these are likely your most popular or profitable games
- **Bet Values**: Use the potential bets API to ensure you're offering realistic bet amounts
- **Player Targeting**: You can target specific players or offer to all players
- **Timing**: Set appropriate validity periods to create urgency

Free Rounds are essentially a marketing investment that can significantly boost player engagement and revenue when implemented strategically. They're particularly valuable in the competitive online casino market where player acquisition costs are high.