#!/usr/bin/env node

/**
 * FAZI Integration Test Script
 * 
 * This script tests the FAZI free rounds integration endpoints
 * Run with: node test-fazi-integration.js
 */

const fetch = require('node-fetch');

const BASE_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const ACCESS_TOKEN = process.env.TEST_ACCESS_TOKEN || 'your-test-token';

async function testFaziIntegration() {
    console.log('🧪 Testing FAZI Integration...\n');

    try {
        // Test 1: Get FAZI Promotions
        console.log('1. Testing GET /api/admin/fazi-promotions');
        const promotionsResponse = await fetch(`${BASE_URL}/api/admin/fazi-promotions`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        if (promotionsResponse.ok) {
            const promotions = await promotionsResponse.json();
            console.log('✅ Promotions endpoint working');
            console.log(`   Found ${promotions.data?.length || 0} promotions\n`);
        } else {
            console.log('❌ Promotions endpoint failed');
            console.log(`   Status: ${promotionsResponse.status}\n`);
        }

        // Test 2: Get Potential Bets
        console.log('2. Testing GET /api/admin/fazi-promotions/potential-bets');
        const potentialBetsResponse = await fetch(
            `${BASE_URL}/api/admin/fazi-promotions/potential-bets?gameNames=AfricanTreasure,AgeOfRome&currency=EUR`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${ACCESS_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (potentialBetsResponse.ok) {
            const potentialBets = await potentialBetsResponse.json();
            console.log('✅ Potential bets endpoint working');
            console.log(`   Supported bets: ${potentialBets.data?.PotentialTotalBets?.join(', ') || 'None'}\n`);
        } else {
            console.log('❌ Potential bets endpoint failed');
            console.log(`   Status: ${potentialBetsResponse.status}\n`);
        }

        // Test 3: Create Promotion (Mock)
        console.log('3. Testing POST /api/admin/fazi-promotions (Mock)');
        const createPromotionData = {
            integrationType: 1,
            casinoId: "TestCasino",
            currency: "EUR",
            validFrom: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
            validTo: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Next week
            freeRoundsCount: 10,
            games: ["AfricanTreasure", "AgeOfRome"],
            externalPlayerIds: ["player1", "player2"],
            betSelection: "UseBetValue",
            betValue: 1.0
        };

        const createResponse = await fetch(`${BASE_URL}/api/admin/fazi-promotions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(createPromotionData)
        });

        if (createResponse.ok) {
            const createResult = await createResponse.json();
            console.log('✅ Create promotion endpoint working');
            console.log(`   Created promotion ID: ${createResult.data?.faziPromotionId}\n`);
        } else {
            const error = await createResponse.json();
            console.log('❌ Create promotion endpoint failed');
            console.log(`   Status: ${createResponse.status}`);
            console.log(`   Error: ${error.message}\n`);
        }

        // Test 4: Test Promo Win Webhook
        console.log('4. Testing POST /api/fazi/promo-win');
        const promoWinData = {
            token: "test-token",
            userId: "123",
            gameCode: "AfricanTreasure",
            gameProviderKey: process.env.FAZI_SECRET_KEY || "test-key",
            promotionId: "1",
            transactionId: "test-tx-001",
            currency: "EUR",
            amount: 1000 // 10 EUR in cents
        };

        const promoWinResponse = await fetch(`${BASE_URL}/api/fazi/promo-win`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(promoWinData)
        });

        if (promoWinResponse.ok) {
            const promoWinResult = await promoWinResponse.json();
            console.log('✅ Promo win webhook working');
            console.log(`   Response code: ${promoWinResult.responseCode}\n`);
        } else {
            const error = await promoWinResponse.json();
            console.log('❌ Promo win webhook failed');
            console.log(`   Status: ${promoWinResponse.status}`);
            console.log(`   Error: ${error.message}\n`);
        }

        console.log('🎉 FAZI Integration Test Complete!');

    } catch (error) {
        console.error('❌ Test failed with error:', error.message);
    }
}

// Environment check
console.log('🔧 Environment Check:');
console.log(`   Backend URL: ${BASE_URL}`);
console.log(`   Access Token: ${ACCESS_TOKEN ? 'Set' : 'Not set'}`);
console.log(`   FAZI Secret Key: ${process.env.FAZI_SECRET_KEY ? 'Set' : 'Not set'}\n`);

if (!ACCESS_TOKEN || ACCESS_TOKEN === 'your-test-token') {
    console.log('⚠️  Please set TEST_ACCESS_TOKEN environment variable');
    console.log('   Example: TEST_ACCESS_TOKEN=your-token node test-fazi-integration.js\n');
}

// Run tests
testFaziIntegration(); 