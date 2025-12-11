// Function to get query parameters from the URL
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

// Function to get backend URLs from config
async function getUrls() {
    const response = await fetch('/v1/api/config');
    return response.json();
}

// Wrapper function to initialize API URLs
async function initializeApiUrls() {
    const urls = await getUrls();
    return urls.backendUrl; // Assuming backend URL is stored under 'backendUrl'
}

// Function to fetch user details using token
async function fetchUserDetails(token) {
    try {
        const backendUrl = await initializeApiUrls(); // Get backend URL dynamically

        const response = await fetch(`${backendUrl}/api/auth/getUser`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error("Failed to fetch user details");

        const data = await response.json();
        return data.user;
    } catch (error) {
        console.error("Error fetching user details:", error);
        return null;
    }
}

// Function to update balance after bet/win
async function updateBalance(userId, amount, token, bankCash) {
    try {
        const backendUrl = await initializeApiUrls();

        const response = await fetch(`${backendUrl}/api/balance/update`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ userId: userId, balance: amount })
        });

        if (!response.ok) throw new Error("Failed to update balance");

        const data = await response.json();
        return data.balance; // Return updated balance
    } catch (error) {
        console.error("Error updating balance:", error);
        return null;
    }
}

// Function to log user activity (bets, winnings, game, result)
async function logActivity(userId, betAmount, winAmount, gameName, result, token) {
    try {
        const backendUrl = await initializeApiUrls();

        await fetch(`${backendUrl}/api/activity/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                userId: userId,
                betAmount: betAmount,
                winAmount: winAmount,
                gameName: gameName,
                result: result,
                timestamp: new Date().toISOString()
            })
        });
        console.log(`Activity logged: Bet: ${betAmount}, Win: ${winAmount}, Game: ${gameName}, Result: ${result}`);
    } catch (error) {
        console.error("Error logging activity:", error);
    }
}

async function updateBankCash(amountChange, token) {
    try {

        const backendUrl = await initializeApiUrls();

        let response = await fetch(`${backendUrl}/api/bankCash/update-bank-cash`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`

            },
            body: JSON.stringify({ amountChange: amountChange }) // Update bank cash
        });
        let data = await response.json();
        console.log("Updated bank cash:", data.bank_cash);
        return data.bank_cash
    } catch (error) {
        console.error("Error updating bank cash:", error);
    }
}

async function updateJackpot(amountChange, token) {
    try {
        const backendUrl = await initializeApiUrls();

        const response = await fetch(`${backendUrl}/api/jackpot/update`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                mega: amountChange.mega,
                major: amountChange.major,
                minor: amountChange.minor,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update jackpot");
        }

        console.log("✅ Updated jackpot:", data.updated);
        return data.updated;
    } catch (error) {
        console.error("❌ Error updating jackpot:", error);
        return null;
    }
}

// Export functions for use in other files
export { getQueryParam, fetchUserDetails, updateBalance, logActivity, getUrls, updateBankCash, updateJackpot };
