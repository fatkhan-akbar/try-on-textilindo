# Avatar Prompt Guide

## Overview

File `prompts/avatar-prompts.json` berisi kumpulan prompt-prompt yang dioptimalkan untuk generate avatar dengan hasil yang berkualitas tinggi menggunakan Stable Diffusion dan DreamBooth.

## Struktur File JSON

### 1. Avatar Prompts
Prompt-prompt untuk generate avatar umum (tanpa DreamBooth):

#### General Styles
- **Professional**: Business attire, corporate look
- **Casual**: Everyday wear, relaxed style
- **Formal**: Elegant attire, sophisticated look

#### Fashion Styles
- **Streetwear**: Urban fashion, trendy style
- **Vintage**: Retro clothing, classic style
- **Bohemian**: Artistic clothing, free spirit
- **Minimalist**: Clean lines, simple style

#### Occasion Specific
- **Wedding**: Bridal wear, formal occasion
- **Party**: Festive clothing, celebration
- **Sports**: Athletic wear, active lifestyle
- **Outdoor**: Nature wear, adventure style

#### Artistic Styles
- **Fantasy**: Magical clothing, mystical themes
- **Sci-Fi**: Futuristic clothing, technological themes
- **Steampunk**: Victorian-mechanical style
- **Cyberpunk**: Neon clothing, urban night themes

#### Cultural Styles
- **Traditional**: Cultural attire, heritage
- **Modern Cultural**: Contemporary traditional fusion

#### Seasonal Styles
- **Summer**: Light fabrics, bright themes
- **Winter**: Warm fabrics, cozy themes
- **Spring**: Fresh fabrics, natural themes
- **Autumn**: Earthy fabrics, warm themes

### 2. DreamBooth Prompts
Prompt-prompt khusus untuk DreamBooth fine-tuning:

#### Base Prompt
```
"photo of [USER]"
```

#### Style Modifiers
- **Clothing**: 20+ pilihan pakaian
- **Poses**: 10+ pilihan pose
- **Backgrounds**: 10+ pilihan background
- **Lighting**: 10+ pilihan lighting
- **Quality Modifiers**: 10+ pilihan quality

#### Complete Examples
10 contoh prompt lengkap yang sudah dioptimalkan

### 3. Negative Prompts
Daftar prompt negatif untuk menghindari hasil yang tidak diinginkan

### 4. Generation Parameters
Parameter untuk generate gambar:
- **Default**: 512x512, 50 steps, guidance 7.5
- **High Quality**: 768x768, 75 steps, guidance 8.0
- **Fast**: 512x512, 30 steps, guidance 7.0

## Cara Penggunaan

### 1. Import Prompt Manager
```typescript
import { promptManager } from '../utils/promptUtils';
```

### 2. Generate Random Prompt
```typescript
// Get random professional prompt
const prompt = promptManager.getRandomPrompt('general_styles', 'professional');

// Get random streetwear prompt
const streetwearPrompt = promptManager.getRandomPrompt('fashion_styles', 'streetwear');
```

### 3. Build DreamBooth Prompt
```typescript
// Build custom DreamBooth prompt
const dreamboothPrompt = promptManager.buildDreamBoothPrompt(
  'photo of [USER]',
  'wearing casual clothing',
  'standing confidently',
  'in an urban cityscape',
  'with natural lighting',
  'high quality, detailed, professional photography'
);
```

### 4. Get Random DreamBooth Modifiers
```typescript
const modifiers = promptManager.getRandomDreamBoothModifiers();
const prompt = promptManager.buildDreamBoothPrompt(
  'photo of [USER]',
  modifiers.clothing,
  modifiers.pose,
  modifiers.background,
  modifiers.lighting,
  modifiers.quality
);
```

### 5. Get Generation Parameters
```typescript
// Get default parameters
const params = promptManager.getGenerationParameters('default');

// Get high quality parameters
const highQualityParams = promptManager.getGenerationParameters('high_quality');

// Get fast generation parameters
const fastParams = promptManager.getGenerationParameters('fast');
```

### 6. Get Negative Prompts
```typescript
const negativePrompts = promptManager.getNegativePrompts();
```

## Contoh Implementasi dalam Aplikasi

### Generate Avatar dengan Regular Prompt
```typescript
const handleGenerateAvatar = async () => {
  const prompt = promptManager.getRandomPrompt('fashion_styles', 'streetwear');
  const params = promptManager.getGenerationParameters('default');
  
  const response = await fetch(API_URL, {
    method: 'POST',
    body: JSON.stringify({
      inputs: prompt,
      parameters: params
    })
  });
};
```

### Generate Avatar dengan DreamBooth
```typescript
const handleGenerateDreamBoothAvatar = async () => {
  const dreamboothPrompt = promptManager.buildDreamBoothPrompt(
    'photo of [USER]',
    'wearing formal business suit',
    'sitting elegantly',
    'in a professional studio',
    'with studio lighting',
    'high quality, detailed, professional portrait'
  );
  
  const params = promptManager.getGenerationParameters('high_quality');
  
  const response = await fetch(API_URL, {
    method: 'POST',
    body: JSON.stringify({
      inputs: dreamboothPrompt,
      parameters: params
    })
  });
};
```

### Prompt Suggestions
```typescript
const handlePromptInput = (userInput: string) => {
  const suggestions = promptManager.getPromptSuggestions(userInput);
  // Display suggestions to user
};
```

## Best Practices

### 1. Prompt Engineering
- **Be Specific**: Gunakan deskripsi yang detail
- **Quality Modifiers**: Selalu sertakan quality modifiers
- **Negative Prompts**: Gunakan negative prompts untuk hasil yang lebih baik
- **Consistent Format**: Gunakan format yang konsisten

### 2. DreamBooth Specific
- **Base Prompt**: Selalu gunakan "photo of [USER]" sebagai base
- **Modifier Order**: Urutan: clothing → pose → background → lighting → quality
- **Training Photos**: Minimal 3 foto untuk hasil optimal
- **Style Consistency**: Gunakan style yang konsisten dengan foto training

### 3. Generation Parameters
- **Quality vs Speed**: Pilih parameter sesuai kebutuhan
- **Resolution**: Gunakan 768x768 untuk hasil terbaik
- **Steps**: Lebih banyak steps = lebih baik, tapi lebih lambat
- **Guidance Scale**: 7.5-8.0 untuk hasil yang seimbang

## Prompt Categories dan Styles

### General Styles
```
general_styles:
  - professional
  - casual
  - formal
```

### Fashion Styles
```
fashion_styles:
  - streetwear
  - vintage
  - bohemian
  - minimalist
```

### Occasion Specific
```
occasion_specific:
  - wedding
  - party
  - sports
  - outdoor
```

### Artistic Styles
```
artistic_styles:
  - fantasy
  - sci_fi
  - steampunk
  - cyberpunk
```

### Cultural Styles
```
cultural_styles:
  - traditional
  - modern_cultural
```

### Seasonal Styles
```
seasonal_styles:
  - summer
  - winter
  - spring
  - autumn
```

## DreamBooth Modifiers

### Clothing Options
- wearing casual clothing
- wearing formal business suit
- wearing elegant dress
- wearing streetwear fashion
- wearing vintage attire
- wearing bohemian style
- wearing minimalist fashion
- wearing wedding dress
- wearing party outfit
- wearing sports attire
- wearing outdoor clothing
- wearing fantasy costume
- wearing sci-fi outfit
- wearing steampunk attire
- wearing cyberpunk fashion
- wearing traditional clothing
- wearing summer clothes
- wearing winter outfit
- wearing spring attire
- wearing autumn clothing

### Pose Options
- standing confidently
- sitting elegantly
- walking naturally
- posing professionally
- smiling warmly
- looking thoughtful
- expressing joy
- showing determination
- appearing relaxed
- displaying confidence

### Background Options
- in a professional studio
- in an urban cityscape
- in a natural outdoor setting
- in an elegant interior
- in a modern office
- in a cozy home environment
- in a vibrant street scene
- in a peaceful garden
- in a luxurious setting
- in a minimalist space

### Lighting Options
- with natural lighting
- with studio lighting
- with dramatic lighting
- with soft lighting
- with golden hour lighting
- with professional lighting
- with ambient lighting
- with backlit lighting
- with side lighting
- with overhead lighting

### Quality Modifiers
- high quality
- detailed
- professional photography
- sharp focus
- high resolution
- crystal clear
- professional portrait
- studio quality
- premium quality
- photorealistic

## Tips untuk Hasil Terbaik

1. **Kombinasikan Modifiers**: Gunakan kombinasi clothing, pose, background, dan lighting
2. **Quality First**: Selalu sertakan quality modifiers
3. **Negative Prompts**: Gunakan negative prompts untuk menghindari artifacts
4. **Consistent Style**: Pilih style yang sesuai dengan foto training
5. **Experiment**: Coba berbagai kombinasi untuk hasil terbaik
6. **High Resolution**: Gunakan parameter high_quality untuk hasil terbaik
7. **DreamBooth Training**: Pastikan training DreamBooth sudah optimal
8. **Prompt Variations**: Coba variasi prompt untuk hasil yang berbeda






