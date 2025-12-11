import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { gameId, token } = await request.json();

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mascot/demo-session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ gameId })
        });

        if (!response.ok) {
            throw new Error('Failed to create demo session');
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Demo session creation error:', error);
        return NextResponse.json(
            { error: 'Failed to create demo session' },
            { status: 500 }
        );
    }
} 