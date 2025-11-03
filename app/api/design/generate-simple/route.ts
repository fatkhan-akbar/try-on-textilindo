import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validasi input
    if (!body.prompt || body.prompt.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Prompt tidak boleh kosong' },
        { status: 400 }
      );
    }

    // Gunakan model yang sudah terbukti bekerja (sama dengan avatar generation)
    const MODEL_TO_USE = "stabilityai/stable-diffusion-xl-base-1.0";
    const API_URL = `https://api-inference.huggingface.co/models/${MODEL_TO_USE}`;

    // Build prompt untuk desain pakaian
    let finalPrompt = body.prompt;
    
    // Tambahkan quality modifiers
    finalPrompt += ', high quality, detailed, professional fashion design, clean background, centered composition, fashion photography';

    console.log(`Generating fashion design with prompt: ${finalPrompt}`);

    // Generate desain pakaian
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY || ''}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: finalPrompt,
        parameters: {
          width: 512,
          height: 512,
          num_inference_steps: 50,
          guidance_scale: 7.5,
          seed: Math.floor(Math.random() * 1000000)
        },
        options: { wait_for_model: true }
      }),
    });

    console.log(`API response status: ${response.status}`);

    // Handle response
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch (parseError) {
        try {
          const errorText = await response.text();
          errorMessage = errorText || errorMessage;
        } catch (textError) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
      }
      
      throw new Error(`API Error: ${errorMessage}`);
    }

    // Check content type
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('image/')) {
      throw new Error('Response bukan gambar. API mungkin sedang bermasalah.');
    }

    // Convert response ke blob
    const imageBlob = await response.blob();
    
    // Convert blob ke base64 untuk response
    const arrayBuffer = await imageBlob.arrayBuffer();
    const base64String = Buffer.from(arrayBuffer).toString('base64');
    const dataUrl = `data:${contentType};base64,${base64String}`;

    return NextResponse.json({
      success: true,
      image_url: dataUrl,
      prompt_used: finalPrompt,
      model_used: MODEL_TO_USE
    });

  } catch (error) {
    console.error('Error generating fashion design:', error);
    
    let errorMessage = 'Unknown error occurred';
    
    if (error instanceof Error) {
      if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Koneksi jaringan bermasalah. Silakan cek koneksi internet Anda.';
      } else if (error.message.includes('API Error')) {
        errorMessage = error.message;
      } else {
        errorMessage = error.message;
      }
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: `Gagal generate desain pakaian: ${errorMessage}` 
      },
      { status: 500 }
    );
  }
}

// GET method untuk health check
export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    success: true,
    message: 'Simple Fashion Design Generation API is running',
    model: 'stabilityai/stable-diffusion-xl-base-1.0',
    status: 'ready'
  });
}



