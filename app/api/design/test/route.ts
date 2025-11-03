import { NextRequest, NextResponse } from 'next/server';

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    success: true,
    message: 'Fashion Design Test API is working!',
    timestamp: new Date().toISOString(),
    endpoints: {
      generate: '/api/design/generate',
      suggestions: '/api/design/suggestions',
      test: '/api/design/test'
    }
  });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    
    return NextResponse.json({
      success: true,
      message: 'Test POST request successful',
      received_data: body,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Invalid JSON in request body' 
      },
      { status: 400 }
    );
  }
}



