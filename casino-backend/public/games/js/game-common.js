document.addEventListener("DOMContentLoaded", function () {
    let frontendUrl;
    let user = null;
    let balance = 0;
    let betAmount = 0;
    let token;

    // Fetch config for frontend URL
    fetch('/config')
        .then(response => response.json())
        .then(config => {
            frontendUrl = config.frontendUrl;
        });

    async function fetchUserDetails() {
        try {
            const response = await fetch(`/api/auth/getUser?token=${token}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });

            if (!response.ok) throw new Error("Failed to fetch user details");

            const data = await response.json();
            balance = data.user.balance ? parseFloat(data.user.balance) : 0;
            user = data.user;

            console.log("Fetched balance:", balance);
            initializeGame(balance); // Call the game initialization function
        } catch (error) {
            console.error("Error fetching user details:", error);
        }
    }

    async function updateBalance(amount) {
        try {
            const response = await fetch(`/api/balance/update`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user.id,
                    balance: amount 
                })
            });

            if (!response.ok) throw new Error("Failed to update balance");

            const data1 = await response.json();
            balance = data1.balance;
            console.log("Updated balance:", balance);
        } catch (error) {
            console.error("Error updating balance:", error);
        }
    }

    async function logActivity(betAmount, winAmount, gameName, result) {
        try {
            await fetch(`/api/activity/save`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user.id,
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

    function initializeCommonEvents(oMain) {
        $(oMain).on("recharge", function () {
            var iMoney = 100;
            if (s_oGame !== null) {
                s_oGame.setMoney(iMoney);
            }
        });

        $(oMain).on("end_session", function () {
            console.log("end_session");
            window.top.location.href = frontendUrl + "/";
        });

        $(oMain).on("bet_placed", async function (evt, placedBet) {
            if (balance < placedBet) {
                alert("Insufficient balance!");
                return;
            }
            betAmount = placedBet;
            await updateBalance(-betAmount);
        });

        $(oMain).on("save_score", async function (evt, iScore) {
            console.log("save_score", evt, iScore);
            winAmount = iScore - balance;
            let result = winAmount > betAmount ? "win" : winAmount === betAmount ? "even" : "lose";

            if (winAmount > 0) {
                await updateBalance(winAmount);
            }
            await logActivity(betAmount, winAmount, "Plinko", result);
        });

        $(oMain).on("show_interlevel_ad", function () {
            console.log("Showing Ad");
        });
    }

    function initializeGame(userBalance, gameConfig) {
        console.log("Initializing game with balance:", userBalance);

        var oMain = new CMain({
            ...gameConfig, // Dynamic configuration passed from the game
            money: userBalance
        });

        initializeCommonEvents(oMain);
    }

    token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
        alert("Authentication token missing. Please login again.");
    } else {
        fetchUserDetails();
    }

    window.initializeGame = initializeGame; // Expose function globally for game-specific files
});
