import { NextRequest, NextResponse } from 'next/server';

// Interface untuk request body
interface DesignGenerationRequest {
  prompt: string;
  style?: string;
  category?: string;
  dreambooth_model?: string;
  parameters?: {
    width?: number;
    height?: number;
    num_inference_steps?: number;
    guidance_scale?: number;
    seed?: number;
  };
}

// Interface untuk response
interface DesignGenerationResponse {
  success: boolean;
  image_url?: string;
  prompt_used?: string;
  parameters?: any;
  error?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse<DesignGenerationResponse>> {
  try {
    const body: DesignGenerationRequest = await request.json();
    
    // Validasi input
    if (!body.prompt || body.prompt.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Prompt tidak boleh kosong' },
        { status: 400 }
      );
    }

    // Default parameters
    const defaultParams = {
      width: 512,
      height: 512,
      num_inference_steps: 50,
      guidance_scale: 7.5,
      seed: Math.floor(Math.random() * 1000000)
    };

    // Merge dengan user parameters
    const parameters = { ...defaultParams, ...body.parameters };

    // Build prompt untuk desain pakaian
    let finalPrompt = body.prompt;
    
    // Tambahkan style modifier jika ada
    if (body.style) {
      finalPrompt += `, ${body.style} style`;
    }
    
    // Tambahkan category modifier jika ada
    if (body.category) {
      finalPrompt += `, ${body.category} category`;
    }
    
    // Tambahkan quality modifiers
    finalPrompt += ', high quality, detailed, professional fashion design, clean background, centered composition';

    // Pilih model berdasarkan availability
    let modelToUse = "stabilityai/stable-diffusion-xl-base-1.0"; // Gunakan model yang sudah terbukti bekerja
    
    // Jika ada DreamBooth model, gunakan itu
    if (body.dreambooth_model) {
      modelToUse = body.dreambooth_model;
    }

    // API URL untuk Hugging Face
    const API_URL = `https://api-inference.huggingface.co/models/${modelToUse}`;

    // Generate desain pakaian
    console.log(`Generating design with model: ${modelToUse}`);
    console.log(`Final prompt: ${finalPrompt}`);
    console.log(`Parameters:`, parameters);
    
    // Add timeout and retry logic
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 minute timeout
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY || ''}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: finalPrompt,
        parameters: parameters,
        options: { wait_for_model: true }
      }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    console.log(`Hugging Face API response status: ${response.status}`);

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
      parameters: parameters
    });

  } catch (error) {
    console.error('Error generating fashion design:', error);
    
    let errorMessage = 'Unknown error occurred';
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        errorMessage = 'Request timeout. API terlalu lambat, silakan coba lagi.';
      } else if (error.message.includes('Failed to fetch')) {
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
    message: 'Fashion Design Generation API is running',
    supported_models: [
      'stabilityai/stable-diffusion-2-1-base',
      'stabilityai/stable-diffusion-xl-base-1.0'
    ],
    features: [
      'Text-to-image generation',
      'DreamBooth model support',
      'Customizable parameters',
      'Style and category modifiers'
    ]
  });
}
