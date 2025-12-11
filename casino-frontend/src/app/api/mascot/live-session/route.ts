import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { gameId, token, userId } = await request.json();

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mascot/live-session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ gameId, userId })
        });

        if (!response.ok) {
            throw new Error('Failed to create live session');
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Live session creation error:', error);
        return NextResponse.json(
            { error: 'Failed to create live session' },
            { status: 500 }
        );
    }
} 