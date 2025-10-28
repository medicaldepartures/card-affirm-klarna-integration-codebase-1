import { channel } from 'diagnostics_channel';
import { NextResponse } from 'next/server';
import { generatePaymentSessionRequest } from '../../../utils/payload-generator';
import { TestScenario } from '../../../types/sample-data';

// Disable caching for this API route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request: Request) {
  console.log('🔵 🔵 🔵 API Route /api/create-session called at:', new Date().toISOString());

  try {
    const body = await request.json();
    console.log('📦 Request body received:', body);

    // Extract configuration from request body
    const countryCode = body.countryCode || 'US';
    const scenario = (body.scenario || 'approved') as TestScenario;
    const customAmount = body.amount;
    const customReference = body.reference;
    const selectedPaymentMethods = body.selectedPaymentMethods || ['card'];

    console.log('✅ Creating session with:', { countryCode, scenario, customAmount, customReference });

    // Check if API key is configured
    if (!process.env.NEXT_PUBLIC_ADYEN_API_KEY) {
      return NextResponse.json(
        {
          error: 'NOT_CONFIGURED',
          message: 'Adyen API key is not configured.',
          instructions: [
            'Add NEXT_PUBLIC_ADYEN_API_KEY to your .env.local file',
            'Add NEXT_PUBLIC_ADYEN_MERCHANT_ACCOUNT to your .env.local file',
            'Get credentials from https://ca-test.adyen.com/'
          ]
        },
        { status: 501 }
      );
    }

    // Generate session request using sample data
    const sessionRequest = generatePaymentSessionRequest(
      countryCode,
      scenario,
      customAmount,
      customReference,
      selectedPaymentMethods
    );

    console.log('Session request:', JSON.stringify(sessionRequest, null, 2));
    console.log('🔗 Return URL being sent to Adyen:', sessionRequest.returnUrl);

    // Get API key and log for debugging (remove in production)
    const apiKey = process.env.NEXT_PUBLIC_ADYEN_API_KEY;

    // Generate UNIQUE idempotency key for each request 
    // (This was the caching issue - using the same clientKey every time!)
    const idempotencyKey = `${sessionRequest.reference}-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    console.log('🔑 Using UNIQUE idempotency key:', idempotencyKey);

    // Make fetch request to Adyen API (matching exact curl format with lowercase headers)
    const response = await fetch('https://checkout-test.adyen.com/v71/sessions', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey!.trim(),
        'idempotency-key': idempotencyKey,  // UNIQUE key prevents Adyen from returning cached sessions!
        'content-type': 'application/json'
      },
      body: JSON.stringify(sessionRequest),
      cache: 'no-store'
    });

    console.log('🌐 Adyen API response status:', response.status);

    if (!response.ok) {
      const errorData = await response.text();
      console.error('❌ Adyen API error:', response.status, errorData);
      throw new Error(`Adyen API error: ${response.status} - ${errorData}`);
    }

    const session = await response.json();
    // console.log('✅ Session created successfully!');
    // console.log('📋 Session ID:', session.id);
    // console.log('📋 Session Data present:', !!session.sessionData);
    console.log('📋 Full session response:', JSON.stringify(session, null, 2));

    // Return response with no-cache headers
    return NextResponse.json(
      {
        sessionId: session.id,
        sessionData: session.sessionData
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      }
    );
  } catch (error: any) {
    console.error('Error creating Adyen session:', error);
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: error.message,
        details: error.response?.data || 'No additional details'
      },
      { status: 500 }
    );
  }
}
