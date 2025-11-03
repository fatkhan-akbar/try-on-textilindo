'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';

export default function Home() {
  const [step, setStep] = useState(1);
  const [avatarSrc, setAvatarSrc] = useState('');
  const [designSrc, setDesignSrc] = useState('');
  const [finalRenderSrc, setFinalRenderSrc] = useState('');
  const [prompt, setPrompt] = useState('');
  const [designPrompt, setDesignPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [photoPrompt, setPhotoPrompt] = useState('');
  
  // Camera states
  const [showCamera, setShowCamera] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // DreamBooth states
  const [dreamboothModel, setDreamboothModel] = useState<string>('');
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [userPhotos, setUserPhotos] = useState<string[]>([]);
  const [modelReady, setModelReady] = useState(false);
  
  // Fashion Design states
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedStyle, setSelectedStyle] = useState<string>('');
  
  // Template Avatar states
  const [showTemplateGallery, setShowTemplateGallery] = useState<boolean>(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  
  // Template avatar images
  const avatarTemplates = [
    '/images/1.webp',
    '/images/2.jpg',
    '/images/3.jpg',
    '/images/4.webp',
    '/images/5.webp',
    '/images/6.jpg',
    '/images/7.jpg',
    '/images/8.jpg'
  ];

  // Camera functions
  const startCamera = async () => {
    try {
      console.log('Starting camera...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 400, min: 320, max: 1280 },
          height: { ideal: 300, min: 240, max: 720 }
        } 
      });
      
      console.log('Camera stream obtained:', stream);
      setCameraStream(stream);
      setShowCamera(true);
      
      // Force re-render and then set video source
      setTimeout(() => {
        if (videoRef.current) {
          console.log('Setting video srcObject');
          videoRef.current.srcObject = stream;
          
          // Ensure video plays
          videoRef.current.onloadedmetadata = () => {
            console.log('Video metadata loaded, dimensions:', videoRef.current?.videoWidth, 'x', videoRef.current?.videoHeight);
            if (videoRef.current) {
              videoRef.current.play().then(() => {
                console.log('Video playing successfully');
              }).catch(e => {
                console.error('Error playing video:', e);
              });
            }
          };
          
          // Fallback if metadata doesn't load
          setTimeout(() => {
            if (videoRef.current && videoRef.current.readyState === 0) {
              console.log('Forcing video play...');
              videoRef.current.play().catch(e => console.error('Fallback play error:', e));
            }
          }, 1000);
        } else {
          console.error('Video ref not available');
        }
      }, 200);
      
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Tidak dapat mengakses kamera. Pastikan izin kamera diizinkan.');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setShowCamera(false);
  };

  const selectTemplateAvatar = (templatePath: string) => {
    setSelectedTemplate(templatePath);
    setAvatarSrc(templatePath);
    setShowTemplateGallery(false);
    setStep(2);
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        // Set canvas size to match video dimensions
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Draw video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert canvas to data URL
        const photoDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setAvatarSrc(photoDataUrl);
        setStep(2);
        
        // Stop camera after taking photo
        stopCamera();
      }
    }
  };

  // Cleanup camera on component unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        console.log('Cleaning up camera stream');
        cameraStream.getTracks().forEach(track => {
          track.stop();
          console.log('Stopped track:', track.kind);
        });
      }
    };
  }, [cameraStream]);

  // Debug effect untuk monitoring state changes
  useEffect(() => {
    console.log('Camera state changed:', { showCamera, cameraStream: !!cameraStream });
  }, [showCamera, cameraStream]);

  const handleGenerateAvatar = async () => {
    if (!prompt) return;
    setLoading(true);
    setAvatarSrc(''); // Clear previous avatar

    try {
      // List of models to try in order of preference
      const MODELS_TO_TRY = [
        "stabilityai/stable-diffusion-xl-base-1.0",
        "stabilityai/stable-diffusion-2-1",
        "stablediffusionapi/realistic-vision-v51",
        "runwayml/stable-diffusion-v1-5"
      ];

      let lastError = null;
      let successfulModel = null;

      // Try each model until one works
      for (const model of MODELS_TO_TRY) {
        try {
          console.log(`Trying model: ${model}`);
          const API_URL = `https://api-inference.huggingface.co/models/${model}`;

          const response = await fetch(
            API_URL,
            {
              headers: {
                Authorization: `Bearer ${process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY || ''}`,
                "Content-Type": "application/json",
              },
              method: "POST",
              body: JSON.stringify({
                inputs: prompt,
                parameters: {
                  width: 512,
                  height: 512,
                  num_inference_steps: 50,
                  guidance_scale: 7.5
                },
                options: { wait_for_model: true }
              }),
            }
          );

          if (response.ok) {
            console.log(`✅ Model ${model} berhasil!`);
            successfulModel = model;
            const imageBlob = await response.blob();
            const imageUrl = URL.createObjectURL(imageBlob);
            setAvatarSrc(imageUrl);
            setStep(2);
            break; // Exit loop if successful
          } else {
            const errorText = await response.text();
            console.log(`❌ Model ${model} gagal: ${response.status} - ${errorText}`);
            lastError = `Model ${model}: HTTP ${response.status} - ${errorText}`;
          }
        } catch (modelError) {
          console.log(`❌ Model ${model} error:`, modelError);
          lastError = `Model ${model}: ${modelError instanceof Error ? modelError.message : 'Unknown error'}`;
        }
      }

      // If no model worked, throw error
      if (!successfulModel) {
        throw new Error(`Semua model gagal. Error terakhir: ${lastError}`);
      }

    } catch (error) {
      console.error("Error generating avatar:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Gagal membuat avatar: ${errorMessage}. Silakan coba lagi dengan prompt yang berbeda.`);
    } finally {
      setLoading(false);
    }
  };





  // DreamBooth Fine-tuning Functions
  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const photoUrl = reader.result as string;
        setUserPhotos(prev => [...prev, photoUrl]);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = (index: number) => {
    setUserPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const startDreamBoothTraining = async () => {
    if (userPhotos.length < 3) {
      alert('Minimal 3 foto diperlukan untuk training DreamBooth yang optimal');
      return;
    }

    setIsTraining(true);
    setTrainingProgress(0);
    setModelReady(false);

    try {
      // Simulate DreamBooth training process
      const trainingSteps = 100;
      const interval = setInterval(() => {
        setTrainingProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsTraining(false);
            setModelReady(true);
            setDreamboothModel(`dreambooth-${Date.now()}`);
            return 100;
          }
          return prev + 1;
        });
      }, 100);

      // In real implementation, this would call your DreamBooth API
      // const response = await fetch('/api/dreambooth/train', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     photos: userPhotos,
      //     instance_prompt: "photo of [USER]",
      //     class_prompt: "photo of a person",
      //     num_training_steps: 1000
      //   })
      // });

    } catch (error) {
      console.error("Error training DreamBooth model:", error);
      alert('Gagal melatih model DreamBooth. Silakan coba lagi.');
      setIsTraining(false);
    }
  };

  const handleGenerateAvatarWithDreamBooth = async () => {
    if (!modelReady) {
      alert('Model DreamBooth belum siap. Silakan tunggu hingga training selesai.');
      return;
    }
    
    if (!photoPrompt || photoPrompt.trim() === '') {
      alert('Prompt tidak boleh kosong. Silakan masukkan deskripsi gaya pakaian.');
      return;
    }
    
    if (!dreamboothModel) {
      alert('Model DreamBooth tidak ditemukan. Silakan lakukan training ulang.');
      return;
    }

    setLoading(true);
    setAvatarSrc('');

    try {
              // Use DreamBooth fine-tuned model or fallback to default
        const MODEL_TO_USE = dreamboothModel || "stabilityai/stable-diffusion-xl-base-1.0";
      const API_URL = `https://api-inference.huggingface.co/models/${MODEL_TO_USE}`;

      // DreamBooth specific prompt format
      const dreamboothPrompt = dreamboothModel 
        ? `photo of [USER] ${photoPrompt}, high quality, detailed, professional photography`
        : `A person with similar facial features, ${photoPrompt}, high quality, detailed, professional photography`;

      // Add timeout and retry logic
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

      const response = await fetch(
        API_URL,
        {
              headers: {
                Authorization: `Bearer ${process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY || ''}`,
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
            },
            options: { wait_for_model: true }
          }),
          signal: controller.signal
        }
      );

      clearTimeout(timeoutId);

      // Check if response is an image
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('image/')) {
        throw new Error('Response bukan gambar. API mungkin sedang bermasalah.');
      }

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        
        // Clone response untuk membaca body tanpa mengubah original response
        const responseClone = response.clone();
        
        try {
          const errorData = await responseClone.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          try {
            const errorText = await responseClone.text();
            errorMessage = errorText || errorMessage;
          } catch (textError) {
            // Jika gagal membaca body, gunakan status text
            errorMessage = `HTTP ${response.status}: ${response.statusText}`;
          }
        }
        
        throw new Error(`API Error: ${errorMessage}`);
      }

      const resultBlob = await response.blob();
      const imageUrl = URL.createObjectURL(resultBlob);
      setAvatarSrc(imageUrl);
      setStep(2);
    } catch (error) {
      console.error("Error generating avatar with DreamBooth:", error);
      
      let errorMessage = 'Unknown error occurred';
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Request timeout. API terlalu lambat, silakan coba lagi.';
        } else if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Koneksi jaringan bermasalah. Silakan cek koneksi internet Anda.';
        } else if (error.message.includes('body stream already read')) {
          errorMessage = 'Error membaca response API. Silakan coba lagi.';
        } else {
          errorMessage = error.message;
        }
      }
      
      alert(`Gagal membuat avatar: ${errorMessage}. Pastikan model DreamBooth sudah siap dan koneksi internet stabil.`);
    } finally {
      setLoading(false);
    }
  };



  const handleGenerateDesign = async () => {
    if (!designPrompt) return;
    setLoading(true);
    setDesignSrc(''); // Clear previous design

    try {
      // Gunakan fashion design API yang sederhana terlebih dahulu
      const response = await fetch('/api/design/generate-simple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: designPrompt,
          parameters: {
            width: 512,
            height: 512,
            num_inference_steps: 50,
            guidance_scale: 7.5
          }
        }),
      });

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        
        throw new Error(`API Error: ${errorMessage}`);
      }

      const result = await response.json();
      
      if (result.success && result.image_url) {
        setDesignSrc(result.image_url);
        setStep(3);
      } else {
        throw new Error(result.error || 'Gagal generate desain pakaian');
      }
    } catch (error) {
      console.error("Error generating fashion design:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Gagal membuat desain pakaian: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVirtualTryOn = async () => {
    if (!avatarSrc || !designSrc) {
      alert('Avatar dan desain pakaian diperlukan untuk virtual try-on');
      return;
    }

    setLoading(true);
    setFinalRenderSrc(''); // Clear previous result

    try {
      console.log('Starting virtual try-on...');
      
      const response = await fetch('/api/tryon/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          avatarImage: avatarSrc,
          designImage: designSrc,
          style: selectedStyle || 'Custom',
          category: selectedCategory || 'General'
        }),
      });

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        
        throw new Error(`API Error: ${errorMessage}`);
      }

      const result = await response.json();
      
      if (result.success && result.image_url) {
        console.log('Virtual try-on completed:', result);
        setFinalRenderSrc(result.image_url);
      } else {
        throw new Error(result.error || 'Gagal melakukan virtual try-on');
      }
    } catch (error) {
      console.error("Error in virtual try-on:", error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Gagal melakukan virtual try-on: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };
  
  const handleStartOver = () => {
    setStep(1);
    setAvatarSrc('');
    setDesignSrc('');
    setFinalRenderSrc('');
    setPrompt('');
    setDesignPrompt('');
    setPhotoPrompt('');
    setDreamboothModel('');
    setIsTraining(false);
    setTrainingProgress(0);
    setUserPhotos([]);
    setModelReady(false);
  }

  return (
    <div className="container">
      {/* Hidden canvas for taking photos */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      
      <header className="header">
        <h1>Virtual Try-On Textilindo</h1>
        <p>Create your avatar, design your fashion, and see it come to life.</p>
      </header>

      <main className="main-content">
        {/* Step Indicator */}
        <div className="step-indicator">
          <div className={`step ${step >= 1 ? 'active' : ''}`}>1. Avatar</div>
          <div className={`step ${step >= 2 ? 'active' : ''}`}>2. Design</div>
          <div className={`step ${step >= 3 ? 'active' : ''}`}>3. Try-On</div>
        </div>

        {/* Step 1: Avatar Generation */}
        {step === 1 && (
          <div className="card">
            <h2>Langkah 1: Buat Avatar Anda</h2>
            
            {/* Opsi 1: Take Foto Langsung dengan Kamera */}
            <div className="input-group">
              <div style={{ marginBottom: '10px', fontSize: '0.9rem', color: '#666' }}>
                Debug: showCamera = {showCamera.toString()}, hasStream = {cameraStream ? 'true' : 'false'}
              </div>
              
              {!showCamera ? (
                <button onClick={startCamera} className="button camera-button">
                  📸 Ambil Foto dengan Kamera
                </button>
              ) : (
                <div className="camera-container" key={`camera-${showCamera}-${cameraStream ? 'active' : 'inactive'}`}>
                  {cameraStream ? (
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      muted
                      className="camera-video"
                      width="400"
                      height="300"
                      onError={(e) => console.error('Video error:', e)}
                      onLoadStart={() => console.log('Video loading started')}
                      onCanPlay={() => console.log('Video can play')}
                      style={{ border: '2px solid red' }}
                    />
                  ) : (
                    <div className="camera-placeholder">
                      <div style={{ 
                        width: '400px', 
                        height: '300px', 
                        backgroundColor: '#000', 
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '1.2rem'
                      }}>
                        ⏳ Memulai kamera...
                      </div>
                    </div>
                  )}
                  <div className="camera-status">
                    {cameraStream ? '📹 Kamera aktif' : '⏳ Memulai kamera...'}
                  </div>
                  <div className="camera-controls">
                    <button onClick={takePhoto} className="button take-photo-btn">
                      📷 Ambil Foto
                    </button>
                    <button onClick={stopCamera} className="button cancel-btn">
                      ❌ Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="separator">
              <span>atau</span>
            </div>
            
            {/* Opsi 2: Generate dengan Teks */}
            <div className="input-group">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Contoh: 'Pria, rambut pirang, mata biru'"
                className="text-input"
              />
              <button onClick={handleGenerateAvatar} disabled={loading || !prompt} className="button">
                {loading ? 'Membuat...' : 'Buat dengan Teks'}
              </button>
            </div>
            
            <div className="separator">
              <span>atau</span>
            </div>
            
            {/* Opsi 3: DreamBooth Fine-tuning untuk Avatar Personal */}
            <div className="dreambooth-section">
              <h3>🎯 DreamBooth - Fine-tuned Avatar</h3>
              <p>
                Upload 3-10 foto wajah Anda untuk melatih model DreamBooth. Model akan belajar identitas wajah Anda dan dapat menghasilkan avatar yang sangat mirip dalam berbagai gaya.
              </p>
              
              <div className="input-group">
                <label htmlFor="dreambooth-upload" className="button">
                  📸 Tambah Foto untuk Training
                </label>
                <input id="dreambooth-upload" type="file" onChange={handleAddPhoto} accept="image/*" style={{ display: 'none' }} />
                
                {userPhotos.length > 0 && (
                  <div className="training-photos-grid">
                    <p>📚 Foto untuk training ({userPhotos.length}/10):</p>
                    <div className="photos-container">
                      {userPhotos.map((photo, index) => (
                        <div key={index} className="photo-item">
                          <Image src={photo} alt={`Training Photo ${index + 1}`} width={80} height={80} className="preview-image" />
                          <button 
                            onClick={() => removePhoto(index)}
                            className="remove-photo-btn"
                            title="Hapus foto"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {!isTraining && !modelReady && userPhotos.length >= 3 && (
                  <button 
                    onClick={startDreamBoothTraining}
                    className="button training-button"
                  >
                    🚀 Mulai Training DreamBooth
                  </button>
                )}
                
                {isTraining && (
                  <div className="training-progress">
                    <p>🔄 Training DreamBooth... ({trainingProgress}%)</p>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${trainingProgress}%` }}></div>
                    </div>
                  </div>
                )}
                
                {modelReady && (
                  <div className="model-ready">
                    <p>✅ Model DreamBooth siap!</p>
                    <input
                      type="text"
                      value={photoPrompt}
                      onChange={(e) => setPhotoPrompt(e.target.value)}
                      placeholder="Contoh: 'dengan gaya casual, pakaian formal, atau kostum superhero'"
                      className="text-input"
                    />
                    <button 
                      onClick={handleGenerateAvatarWithDreamBooth}
                      disabled={loading || !photoPrompt}
                      className="button"
                    >
                      {loading ? '🎯 Generating...' : '🎯 Generate dengan DreamBooth'}
                    </button>
                  </div>
                )}
              </div>
            </div>
            
            <div className="separator">
              <span>atau</span>
            </div>
            
            {/* Opsi 4: Pilih dari Template Avatar */}
            <div className="template-avatar-section">
              <h3>🎭 Template Avatar Siap Pakai</h3>
              <p>Pilih dari koleksi template avatar yang sudah tersedia:</p>
              
              <button 
                onClick={() => setShowTemplateGallery(!showTemplateGallery)} 
                className="button template-gallery-btn"
              >
                {showTemplateGallery ? '🔒 Tutup Gallery' : '🖼️ Buka Gallery Template'}
              </button>
              
              {showTemplateGallery && (
                <div className="template-gallery">
                  <div className="template-grid">
                    {avatarTemplates.map((template, index) => (
                      <div 
                        key={index} 
                        className={`template-item ${selectedTemplate === template ? 'selected' : ''}`}
                        onClick={() => selectTemplateAvatar(template)}
                      >
                        <Image 
                          src={template} 
                          alt={`Template Avatar ${index + 1}`} 
                          width={120} 
                          height={120} 
                          className="template-image" 
                        />
                        <p className="template-label">Template {index + 1}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Fashion Design */}
        {step === 2 && (
          <div className="card">
            <h2>Langkah 2: Rancang Pakaian</h2>
            <div className="preview-container">
              <p>Avatar Anda:</p>
              {avatarSrc && <Image src={avatarSrc} alt="User Avatar" width={300} height={300} className="preview-image" />}
            </div>
            
            {/* Fashion Style Selection */}
            <div className="fashion-style-section">
              <h3>🎨 Pilih Gaya Fashion</h3>
              <div className="style-categories">
                <div className="category-group">
                  <label>Kategori:</label>
                  <select 
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="style-select"
                  >
                    <option value="">Pilih Kategori</option>
                    <option value="Casual Wear">Casual Wear</option>
                    <option value="Formal Wear">Formal Wear</option>
                    <option value="Fashion Forward">Fashion Forward</option>
                    <option value="Seasonal">Seasonal</option>
                  </select>
                </div>
                
                {selectedCategory && (
                  <div className="category-group">
                    <label>Style:</label>
                    <select 
                      onChange={(e) => setSelectedStyle(e.target.value)}
                      className="style-select"
                    >
                      <option value="">Pilih Style</option>
                      {selectedCategory === "Casual Wear" && (
                        <>
                          <option value="Streetwear">Streetwear</option>
                          <option value="Athleisure">Athleisure</option>
                          <option value="Minimalist">Minimalist</option>
                        </>
                      )}
                      {selectedCategory === "Formal Wear" && (
                        <>
                          <option value="Business Professional">Business Professional</option>
                          <option value="Evening Formal">Evening Formal</option>
                          <option value="Wedding">Wedding</option>
                        </>
                      )}
                      {selectedCategory === "Fashion Forward" && (
                        <>
                          <option value="Avant-garde">Avant-garde</option>
                          <option value="Vintage">Vintage</option>
                          <option value="Bohemian">Bohemian</option>
                        </>
                      )}
                      {selectedCategory === "Seasonal" && (
                        <>
                          <option value="Summer">Summer</option>
                          <option value="Winter">Winter</option>
                        </>
                      )}
                    </select>
                  </div>
                )}
              </div>
              
              {/* Style Examples */}
              {selectedCategory && selectedStyle && (
                <div className="style-examples">
                  <p><strong>Contoh {selectedStyle}:</strong></p>
                  <div className="examples-list">
                    {selectedStyle === "Streetwear" && (
                      <ul>
                        <li>Oversized hoodie dengan baggy jeans</li>
                        <li>Graphic t-shirt dengan cargo pants</li>
                        <li>Sneakers dengan street style outfit</li>
                      </ul>
                    )}
                    {selectedStyle === "Business Professional" && (
                      <ul>
                        <li>Tailored suit dengan white shirt</li>
                        <li>Pencil skirt dengan blouse</li>
                        <li>Dress pants dengan button-up shirt</li>
                      </ul>
                    )}
                    {selectedStyle === "Vintage" && (
                      <ul>
                        <li>1950s style dress</li>
                        <li>1970s bell bottom jeans</li>
                        <li>1980s power suit</li>
                      </ul>
                    )}
                    {selectedStyle === "Summer" && (
                      <ul>
                        <li>Sundress dengan sandals</li>
                        <li>Linen shirt dengan shorts</li>
                        <li>Swimwear dengan cover-up</li>
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="separator">
              <span>atau</span>
            </div>
            
            {/* Custom Design Input */}
            <div className="input-group">
              <input
                type="text"
                value={designPrompt}
                onChange={(e) => setDesignPrompt(e.target.value)}
                placeholder="Contoh: 'Gaun A-line sutra merah dengan detail bordir'"
                className="text-input"
              />
              <button onClick={handleGenerateDesign} disabled={loading || !designPrompt} className="button">
                {loading ? '🎨 Membuat Desain...' : '🎨 Buat Desain'}
              </button>
            </div>
            
            {/* Quick Style Buttons */}
            {selectedCategory && selectedStyle && (
              <div className="quick-style-buttons">
                <p><strong>Quick Generate dengan Style {selectedStyle}:</strong></p>
                <div className="style-buttons">
                  <button 
                    onClick={() => {
                      const examples = {
                        "Streetwear": "oversized hoodie dengan baggy jeans, urban style",
                        "Business Professional": "tailored suit dengan white shirt, professional look",
                        "Vintage": "1950s style dress dengan retro aesthetic",
                        "Summer": "sundress dengan sandals, summer vibes"
                      };
                      const example = examples[selectedStyle as keyof typeof examples] || "elegant outfit";
                      setDesignPrompt(example);
                    }}
                    className="button secondary-button"
                  >
                    🚀 Generate dengan Style {selectedStyle}
                  </button>
                </div>
              </div>
            )}
            
            {/* Design Preview */}
            {designSrc && (
              <div className="design-preview">
                <h3>Desain Pakaian:</h3>
                <Image src={designSrc} alt="Fashion Design" width={300} height={300} className="preview-image" />
              </div>
            )}
          </div>
        )}

        {/* Step 3: Virtual Try-On */}
        {step === 3 && (
          <div className="card">
            <h2>Langkah 3: Virtual Try-On</h2>
            
            {/* Input Summary */}
            <div className="tryon-summary">
              <h3>📋 Ringkasan Input</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <p><strong>Avatar:</strong></p>
                  {avatarSrc && <Image src={avatarSrc} alt="User Avatar" width={200} height={200} className="preview-image" />}
                </div>
                <div className="summary-item">
                  <p><strong>Desain Pakaian:</strong></p>
                  {designSrc && <Image src={designSrc} alt="Fashion Design" width={200} height={200} className="preview-image" />}
                </div>
              </div>
              
              {(selectedCategory || selectedStyle) && (
                <div className="style-info">
                  <p><strong>Style Applied:</strong></p>
                  <div className="style-tags">
                    {selectedCategory && <span className="style-tag category">{selectedCategory}</span>}
                    {selectedStyle && <span className="style-tag style">{selectedStyle}</span>}
                  </div>
                </div>
              )}
            </div>
            
            {/* Try-On Controls */}
            {!finalRenderSrc && (
              <div className="tryon-controls">
                <h3>🎯 Mulai Virtual Try-On</h3>
                <p>Kombinasikan avatar Anda dengan desain pakaian yang telah dibuat</p>
                
                <button 
                  onClick={handleVirtualTryOn} 
                  disabled={loading || !avatarSrc || !designSrc} 
                  className="button tryon-button"
                >
                  {loading ? (
                    <>
                      <span className="loading-spinner"></span>
                      Menggabungkan Avatar & Desain...
                    </>
                  ) : (
                    '🚀 Mulai Virtual Try-On!'
                  )}
                </button>
                
                {loading && (
                  <div className="tryon-progress">
                    <p>🔄 Sedang memproses virtual try-on...</p>
                    <div className="progress-bar">
                      <div className="progress-fill processing"></div>
                    </div>
                    <p className="progress-text">Mengkombinasikan avatar dengan desain pakaian...</p>
                  </div>
                )}
              </div>
            )}

            {/* Final Result */}
            {finalRenderSrc && (
              <div className="final-render">
                <h3>🎉 Hasil Virtual Try-On</h3>
                <div className="result-container">
                  <Image 
                    src={finalRenderSrc} 
                    alt="Virtual Try-On Result" 
                    width={400} 
                    height={400} 
                    className="final-image" 
                  />
                  <div className="result-info">
                    <p><strong>Style:</strong> {selectedStyle || 'Custom'}</p>
                    <p><strong>Kategori:</strong> {selectedCategory || 'General'}</p>
                    <p><strong>Status:</strong> <span className="status-success">✅ Berhasil</span></p>
                  </div>
                </div>
                
                <div className="action-buttons">
                  <button onClick={handleStartOver} className="button secondary-button">
                    🔄 Mulai Lagi
                  </button>
                  <button 
                    onClick={() => {
                      // Download functionality
                      const link = document.createElement('a');
                      link.href = finalRenderSrc;
                      link.download = 'virtual-tryon-result.png';
                      link.click();
                    }} 
                    className="button download-button"
                  >
                    💾 Download Hasil
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}