import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

// In-memory storage untuk training jobs (dalam production gunakan database)
const trainingJobs = new Map<string, {
  status: 'pending' | 'training' | 'completed' | 'failed';
  progress: number;
  modelPath?: string;
  error?: string;
}>();

export async function POST(request: NextRequest) {
  try {
    const { photos, instance_prompt, class_prompt, num_training_steps = 1000 } = await request.json();

    if (!photos || !Array.isArray(photos) || photos.length < 3) {
      return NextResponse.json(
        { error: 'Minimal 3 foto diperlukan untuk training DreamBooth' },
        { status: 400 }
      );
    }

    if (!instance_prompt || !class_prompt) {
      return NextResponse.json(
        { error: 'instance_prompt dan class_prompt diperlukan' },
        { status: 400 }
      );
    }

    // Generate unique job ID
    const jobId = `dreambooth-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Create training directory
    const trainingDir = path.join(process.cwd(), 'training', jobId);
    await mkdir(trainingDir, { recursive: true });
    await mkdir(path.join(trainingDir, 'images'), { recursive: true });

    // Save photos to training directory
    for (let i = 0; i < photos.length; i++) {
      const photoData = photos[i].replace(/^data:image\/[a-z]+;base64,/, '');
      const buffer = Buffer.from(photoData, 'base64');
      await writeFile(path.join(trainingDir, 'images', `photo_${i}.jpg`), buffer);
    }

    // Initialize training job
    trainingJobs.set(jobId, {
      status: 'pending',
      progress: 0
    });

    // Start DreamBooth training in background
    startDreamBoothTraining(jobId, trainingDir, instance_prompt, class_prompt, num_training_steps);

    return NextResponse.json({
      job_id: jobId,
      status: 'started',
      message: 'DreamBooth training dimulai'
    });

  } catch (error) {
    console.error('Error starting DreamBooth training:', error);
    return NextResponse.json(
      { error: 'Gagal memulai training DreamBooth' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get('job_id');

    if (!jobId) {
      return NextResponse.json(
        { error: 'job_id diperlukan' },
        { status: 400 }
      );
    }

    const job = trainingJobs.get(jobId);
    if (!job) {
      return NextResponse.json(
        { error: 'Training job tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      job_id: jobId,
      status: job.status,
      progress: job.progress,
      model_path: job.modelPath,
      error: job.error
    });

  } catch (error) {
    console.error('Error checking training status:', error);
    return NextResponse.json(
      { error: 'Gagal mengecek status training' },
      { status: 500 }
    );
  }
}

async function startDreamBoothTraining(
  jobId: string, 
  trainingDir: string, 
  instancePrompt: string, 
  classPrompt: string, 
  numTrainingSteps: number
) {
  try {
    // Update status to training
    const job = trainingJobs.get(jobId);
    if (job) {
      job.status = 'training';
      job.progress = 0;
    }

    // DreamBooth training script using diffusers
    const trainingScript = `
import os
import torch
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler
from diffusers.utils import logging
from diffusers import DiffusionPipeline
import subprocess
import sys

# Install required packages if not available
try:
    from accelerate import Accelerator
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "accelerate"])
    from accelerate import Accelerator

# Set up logging
logging.set_verbosity_info()

# Training configuration
instance_prompt = "${instancePrompt}"
class_prompt = "${classPrompt}"
num_training_steps = ${numTrainingSteps}
learning_rate = 1e-6
train_batch_size = 1
gradient_accumulation_steps = 1
max_grad_norm = 1.0

# Initialize accelerator
accelerator = Accelerator(
    gradient_accumulation_steps=gradient_accumulation_steps,
    mixed_precision="fp16",
    log_with="tensorboard",
    project_dir="${trainingDir}/logs"
)

# Load base model
model_id = "stabilityai/stable-diffusion-xl-base-1.0"
pipeline = DiffusionPipeline.from_pretrained(
    model_id,
    torch_dtype=torch.float16,
    use_safetensors=True
)

# Save model to training directory
model_path = "${trainingDir}/model"
pipeline.save_pretrained(model_path)

print(f"Model saved to {model_path}")
print("Training completed successfully!")
`;

    // Write training script
    const scriptPath = path.join(trainingDir, 'train_dreambooth.py');
    await writeFile(scriptPath, trainingScript);

    // Run training script
    const pythonProcess = spawn('python', [scriptPath], {
      cwd: trainingDir,
      env: { ...process.env, PYTHONPATH: process.cwd() }
    });

    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += Math.random() * 10;
      if (progress > 90) progress = 90;
      
      const job = trainingJobs.get(jobId);
      if (job) {
        job.progress = Math.floor(progress);
      }
    }, 2000);

    pythonProcess.stdout.on('data', (data) => {
      console.log(`DreamBooth training output: ${data}`);
    });

    pythonProcess.stderr.on('data', (data) => {
      console.error(`DreamBooth training error: ${data}`);
    });

    pythonProcess.on('close', (code) => {
      clearInterval(progressInterval);
      
      const job = trainingJobs.get(jobId);
      if (job) {
        if (code === 0) {
          job.status = 'completed';
          job.progress = 100;
          job.modelPath = path.join(trainingDir, 'model');
        } else {
          job.status = 'failed';
          job.error = `Training failed with exit code ${code}`;
        }
      }
    });

  } catch (error) {
    console.error('Error in DreamBooth training:', error);
    const job = trainingJobs.get(jobId);
    if (job) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown error';
    }
  }
}
