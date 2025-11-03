# Fashion Design API Documentation

## Overview

API untuk generate desain pakaian menggunakan Stable Diffusion v2.1 + DreamBooth dengan Hugging Face Inference API.

## Endpoints

### 1. Generate Fashion Design

**POST** `/api/design/generate`

Generate desain pakaian berdasarkan prompt dan parameter yang diberikan.

#### Request Body

```json
{
  "prompt": "Gaun A-line sutra merah dengan detail bordir",
  "style": "Evening Formal",
  "category": "Formal Wear",
  "dreambooth_model": "optional-dreambooth-model-id",
  "parameters": {
    "width": 512,
    "height": 512,
    "num_inference_steps": 50,
    "guidance_scale": 7.5,
    "seed": 12345
  }
}
```

#### Response

```json
{
  "success": true,
  "image_url": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
  "prompt_used": "Gaun A-line sutra merah dengan detail bordir, formal wear category, evening formal style, high quality, detailed, professional fashion design, clean background, centered composition, fashion photography",
  "parameters": {
    "width": 512,
    "height": 512,
    "num_inference_steps": 50,
    "guidance_scale": 7.5,
    "seed": 12345
  }
}
```

### 2. Get Fashion Suggestions

**GET** `/api/design/suggestions`

Dapatkan suggestions dan categories untuk fashion design.

#### Query Parameters

- `category`: Nama kategori (optional)
- `style`: Nama style (optional)
- `q`: Query search (optional)

#### Examples

```bash
# Get all categories
GET /api/design/suggestions

# Get styles in a category
GET /api/design/suggestions?category=Casual%20Wear

# Get style details
GET /api/design/suggestions?category=Casual%20Wear&style=Streetwear

# Search suggestions
GET /api/design/suggestions?q=streetwear
```

#### Response

```json
{
  "success": true,
  "categories": [
    {
      "name": "Casual Wear",
      "styles": ["Streetwear", "Athleisure", "Minimalist"]
    },
    {
      "name": "Formal Wear", 
      "styles": ["Business Professional", "Evening Formal", "Wedding"]
    }
  ],
  "total_categories": 4
}
```

### 3. Process Fashion Prompt

**POST** `/api/design/suggestions`

Validasi dan enhance fashion prompt dengan suggestions.

#### Request Body

```json
{
  "prompt": "gaun merah",
  "category": "Formal Wear",
  "style": "Evening Formal"
}
```

#### Response

```json
{
  "success": true,
  "original_prompt": "gaun merah",
  "enhanced_prompt": "gaun merah, formal wear category, evening formal style, high quality, detailed, professional fashion design, clean background, centered composition, fashion photography",
  "category": "Formal Wear",
  "style": "Evening Formal",
  "examples": [
    "evening gown with jewelry",
    "cocktail dress with heels"
  ],
  "validation": {
    "isValid": true
  }
}
```

## Fashion Categories & Styles

### 1. Casual Wear
- **Streetwear**: Urban, trendy, comfortable street fashion
- **Athleisure**: Sporty, comfortable, everyday active wear  
- **Minimalist**: Simple, clean, understated elegance

### 2. Formal Wear
- **Business Professional**: Corporate, sophisticated, office appropriate
- **Evening Formal**: Elegant, sophisticated, special occasion
- **Wedding**: Romantic, elegant, celebration wear

### 3. Fashion Forward
- **Avant-garde**: Experimental, artistic, boundary-pushing
- **Vintage**: Retro, nostalgic, classic styles
- **Bohemian**: Free-spirited, artistic, natural elements

### 4. Seasonal
- **Summer**: Light, breathable, warm weather appropriate
- **Winter**: Warm, cozy, cold weather appropriate

## Generation Parameters

### Default Parameters
```json
{
  "width": 512,
  "height": 512,
  "num_inference_steps": 50,
  "guidance_scale": 7.5
}
```

### High Quality Parameters
```json
{
  "width": 768,
  "height": 768,
  "num_inference_steps": 75,
  "guidance_scale": 8.0
}
```

### Fast Generation Parameters
```json
{
  "width": 512,
  "height": 512,
  "num_inference_steps": 30,
  "guidance_scale": 7.0
}
```

## Models Supported

- **Primary**: `stabilityai/stable-diffusion-2-1-base`
- **Alternative**: `stabilityai/stable-diffusion-xl-base-1.0`
- **Custom**: DreamBooth fine-tuned models

## Error Handling

### Common Errors

```json
{
  "success": false,
  "error": "Prompt tidak boleh kosong"
}
```

```json
{
  "success": false,
  "error": "API Error: HTTP 500: Internal Server Error"
}
```

### Validation Errors

```json
{
  "success": false,
  "error": "Prompt tidak valid",
  "suggestions": [
    "Deskripsi terlalu pendek. Tambahkan detail tentang pakaian yang diinginkan.",
    "Tambahkan kata kunci fashion seperti 'pakaian', 'baju', 'dress', atau 'outfit'"
  ]
}
```

## Usage Examples

### Frontend Integration

```typescript
// Generate fashion design
const generateDesign = async (prompt: string, category?: string, style?: string) => {
  const response = await fetch('/api/design/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, category, style })
  });
  
  const result = await response.json();
  if (result.success) {
    return result.image_url;
  } else {
    throw new Error(result.error);
  }
};

// Get fashion suggestions
const getSuggestions = async (query: string) => {
  const response = await fetch(`/api/design/suggestions?q=${encodeURIComponent(query)}`);
  const result = await response.json();
  return result.suggestions;
};
```

### Prompt Engineering

```typescript
// Build enhanced prompt
const enhancedPrompt = fashionManager.buildDesignPrompt(
  "gaun merah dengan detail bordir",
  "Formal Wear",
  "Evening Formal",
  "dengan aksen kristal"
);

// Result: "gaun merah dengan detail bordir, formal wear category, evening formal style, dengan aksen kristal, high quality, detailed, professional fashion design, clean background, centered composition, fashion photography"
```

## Best Practices

### 1. Prompt Engineering
- **Be Specific**: Gunakan deskripsi yang detail tentang pakaian
- **Include Style**: Sertakan kategori dan style untuk hasil yang lebih baik
- **Quality Modifiers**: Selalu gunakan quality modifiers untuk hasil optimal

### 2. Parameter Selection
- **Default**: Gunakan untuk testing dan development
- **High Quality**: Gunakan untuk production dan hasil final
- **Fast**: Gunakan untuk preview dan rapid prototyping

### 3. Error Handling
- **Validate Input**: Selalu validasi prompt sebelum generate
- **Handle Timeouts**: Implement timeout handling untuk API calls
- **User Feedback**: Berikan feedback yang jelas untuk user

## Rate Limits & Performance

- **Model Loading**: Models akan di-load secara otomatis
- **Response Time**: 10-60 detik tergantung complexity dan parameters
- **Concurrent Requests**: Support multiple concurrent requests
- **Caching**: Implement client-side caching untuk hasil yang sama

## Security & Privacy

- **API Key**: Gunakan environment variable untuk API key
- **Input Validation**: Semua input divalidasi dan sanitized
- **Error Logging**: Error logs tidak expose sensitive information
- **Rate Limiting**: Implement rate limiting untuk prevent abuse

