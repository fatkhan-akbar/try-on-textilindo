# DreamBooth Implementation Guide

## Overview

Implementasi DreamBooth untuk fine-tuning Stable Diffusion dengan foto user, menghasilkan avatar yang sangat mirip dengan wajah user dalam berbagai gaya.

## Architecture

### Frontend (Next.js)
- **State Management**: React hooks untuk DreamBooth states
- **UI Components**: Training interface dengan progress tracking
- **Photo Management**: Upload, preview, dan remove photos
- **API Integration**: Communication dengan backend training service

### Backend (API Routes)
- **Training API**: `/api/dreambooth/train` - Start training process
- **Status API**: `/api/dreambooth/train?job_id=xxx` - Check training status
- **Generation API**: Integration dengan Hugging Face Inference API

## DreamBooth Workflow

### 1. Photo Collection
```typescript
// User uploads 3-10 photos
const userPhotos = [
  "data:image/jpeg;base64,...", // Photo 1
  "data:image/jpeg;base64,...", // Photo 2
  "data:image/jpeg;base64,...", // Photo 3
  // ... more photos
];
```

### 2. Training Configuration
```typescript
const trainingConfig = {
  model_name: "stabilityai/stable-diffusion-xl-base-1.0",
  instance_prompt: "photo of [USER]",
  class_prompt: "photo of a person",
  num_training_steps: 1000,
  learning_rate: 1e-6,
  train_batch_size: 1,
  gradient_accumulation_steps: 1,
  max_grad_norm: 1.0,
  mixed_precision: "fp16",
  gradient_checkpointing: true,
  use_8bit_adam: true,
  seed: 42,
  num_class_images: 50
};
```

### 3. Training Process
```python
# Python implementation with diffusers library
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler
from diffusers.utils import load_image
import torch

def train_dreambooth(photos, instance_prompt, class_prompt):
    # Load base model
    model_id = "stabilityai/stable-diffusion-xl-base-1.0"
    pipeline = StableDiffusionPipeline.from_pretrained(
        model_id,
        torch_dtype=torch.float16,
        use_safetensors=True
    )
    
    # Configure training
    pipeline.scheduler = DPMSolverMultistepScheduler.from_config(
        pipeline.scheduler.config
    )
    
    # Start DreamBooth training
    # This would use the diffusers training scripts
    # See: https://github.com/huggingface/diffusers/tree/main/examples/dreambooth
```

### 4. Generation with Fine-tuned Model
```typescript
// Generate avatar with DreamBooth model
const dreamboothPrompt = `photo of [USER] ${stylePrompt}, high quality, detailed, professional photography`;

const response = await fetch(
  `https://api-inference.huggingface.co/models/${dreamboothModelId}`,
  {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    body: JSON.stringify({
      inputs: dreamboothPrompt,
      parameters: {
        width: 512,
        height: 512,
        num_inference_steps: 50,
        guidance_scale: 7.5,
        seed: Math.floor(Math.random() * 1000000)
      }
    }),
  }
);
```

## Implementation Steps

### 1. Setup Diffusers Environment
```bash
# Clone diffusers repository
git clone https://github.com/huggingface/diffusers
cd diffusers

# Install dependencies
pip install -e .
pip install torch torchvision torchaudio
pip install accelerate transformers
```

### 2. Prepare Training Script
```python
# dreambooth_training.py
import os
import torch
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler
from diffusers.utils import load_image

def setup_dreambooth_training():
    # Load base model
    model_id = "stabilityai/stable-diffusion-xl-base-1.0"
    
    # Initialize pipeline
    pipeline = StableDiffusionPipeline.from_pretrained(
        model_id,
        torch_dtype=torch.float16,
        use_safetensors=True
    )
    
    # Configure scheduler
    pipeline.scheduler = DPMSolverMultistepScheduler.from_config(
        pipeline.scheduler.config
    )
    
    return pipeline

def train_dreambooth_model(photos, instance_prompt, class_prompt, output_dir):
    """
    Train DreamBooth model with user photos
    """
    # Implementation using diffusers training scripts
    # See: examples/dreambooth/train_dreambooth.py
    pass
```

### 3. API Integration
```typescript
// app/api/dreambooth/train/route.ts
export async function POST(request: NextRequest) {
  const { photos, instance_prompt, class_prompt } = await request.json();
  
  // 1. Save photos to storage
  const photoUrls = await savePhotosToStorage(photos);
  
  // 2. Start DreamBooth training
  const trainingJob = await startDreamBoothTraining({
    photos: photoUrls,
    instance_prompt,
    class_prompt,
    num_training_steps: 1000
  });
  
  // 3. Return job ID for status tracking
  return NextResponse.json({
    success: true,
    job_id: trainingJob.id
  });
}
```

### 4. Status Monitoring
```typescript
// Check training status
const checkTrainingStatus = async (jobId: string) => {
  const response = await fetch(`/api/dreambooth/train?job_id=${jobId}`);
  const data = await response.json();
  
  return {
    status: data.status.status, // 'pending', 'training', 'completed', 'failed'
    progress: data.status.progress,
    eta: data.status.eta_seconds
  };
};
```

## Best Practices

### Photo Requirements
- **Quantity**: 3-10 photos minimum
- **Quality**: High resolution, clear face visibility
- **Variety**: Different angles, expressions, lighting
- **Format**: JPEG/PNG, max 5MB per photo

### Training Parameters
- **Steps**: 1000-2000 for optimal results
- **Learning Rate**: 1e-6 (conservative)
- **Batch Size**: 1 (memory efficient)
- **Mixed Precision**: fp16 for speed

### Prompt Engineering
```typescript
// Good prompts
const goodPrompts = [
  "photo of [USER] in casual wear",
  "photo of [USER] in formal business suit",
  "photo of [USER] in superhero costume",
  "photo of [USER] in traditional clothing"
];

// Avoid
const badPrompts = [
  "photo of [USER] with different face", // Don't change identity
  "photo of [USER] as another person",   // Don't change identity
  "photo of [USER] with different body"  // Focus on clothing/style
];
```

## Deployment Considerations

### GPU Requirements
- **Training**: NVIDIA RTX 4090 (24GB VRAM) minimum
- **Inference**: RTX 3080 (10GB VRAM) minimum
- **Memory**: 32GB+ system RAM

### Storage
- **Model Checkpoints**: ~4GB per fine-tuned model
- **Training Data**: ~1GB per user (photos + temporary files)
- **Backup**: Regular backups of trained models

### Scaling
- **Queue System**: Redis for job management
- **Load Balancing**: Multiple GPU instances
- **Caching**: CDN for generated images

## Integration with Hugging Face

### Model Hosting
```python
# Upload fine-tuned model to Hugging Face Hub
from huggingface_hub import HfApi

def upload_model_to_hub(model_path, repo_name):
    api = HfApi()
    api.upload_folder(
        folder_path=model_path,
        repo_id=f"your-username/{repo_name}",
        repo_type="model"
    )
```

### Inference API
```typescript
// Use fine-tuned model via Hugging Face Inference API
const generateWithFineTunedModel = async (prompt: string) => {
  const response = await fetch(
    `https://api-inference.huggingface.co/models/your-username/${modelName}`,
    {
      headers: { Authorization: `Bearer ${HF_TOKEN}` },
      method: "POST",
      body: JSON.stringify({ inputs: prompt })
    }
  );
  
  return response.blob();
};
```

## Security & Privacy

### Data Protection
- **Photo Storage**: Encrypted at rest
- **Model Isolation**: Separate models per user
- **Data Retention**: Automatic cleanup after training
- **Access Control**: User authentication required

### Model Security
- **Checkpoint Protection**: Signed model files
- **Access Logging**: Track model usage
- **Rate Limiting**: Prevent abuse

## Monitoring & Analytics

### Training Metrics
- **Loss Tracking**: Monitor training progress
- **Quality Assessment**: Automated image quality checks
- **User Feedback**: Collect generation quality ratings

### Performance Metrics
- **Training Time**: Average time per model
- **Success Rate**: Percentage of successful trainings
- **User Satisfaction**: Avatar similarity ratings

## Future Enhancements

### Advanced Features
- **LoRA Integration**: Faster training with LoRA
- **Textual Inversion**: Additional personalization
- **Style Transfer**: Apply artistic styles to avatars
- **Batch Processing**: Multiple avatars generation

### Optimization
- **Model Compression**: Smaller, faster models
- **Caching**: Pre-generated common styles
- **CDN Integration**: Faster image delivery
- **Mobile Optimization**: Lightweight models for mobile

## References

- [Hugging Face Diffusers](https://github.com/huggingface/diffusers)
- [DreamBooth Paper](https://dreambooth.github.io/)
- [Stable Diffusion Documentation](https://huggingface.co/docs/diffusers/api/pipelines/stable_diffusion)
- [DreamBooth Training Guide](https://huggingface.co/docs/diffusers/training/dreambooth)






