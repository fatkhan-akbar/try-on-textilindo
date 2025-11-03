# Fitur Kamera - Virtual Try-On Textilindo

## Overview
Fitur kamera memungkinkan pengguna mengambil foto langsung melalui kamera perangkat untuk membuat avatar, menggantikan fitur upload foto sebelumnya.

## Fitur Utama

### 1. Take Foto Langsung
- **Button**: "📸 Ambil Foto dengan Kamera"
- **Fungsi**: Membuka kamera perangkat untuk mengambil foto langsung
- **Resolusi**: Optimal 1280x720 (HD)
- **Facing Mode**: User-facing (selfie camera)

### 2. Interface Kamera
- **Video Preview**: Tampilan real-time dari kamera
- **Controls**: 
  - 📷 "Ambil Foto" - Mengambil foto dan melanjutkan ke step berikutnya
  - ❌ "Batal" - Menutup kamera tanpa mengambil foto

### 3. Auto-Processing
- **Auto-advance**: Setelah foto diambil, otomatis lanjut ke Step 2 (Fashion Design)
- **Auto-close**: Kamera otomatis tertutup setelah foto diambil
- **Memory Management**: Stream kamera dibersihkan otomatis

## Technical Implementation

### State Management
```typescript
// Camera states
const [showCamera, setShowCamera] = useState(false);
const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
const videoRef = useRef<HTMLVideoElement>(null);
const canvasRef = useRef<HTMLCanvasElement>(null);
```

### Core Functions
```typescript
// Start camera
const startCamera = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ 
    video: { 
      facingMode: 'user',
      width: { ideal: 1280 },
      height: { ideal: 720 }
    } 
  });
  // ... setup video stream
};

// Take photo
const takePhoto = () => {
  // Draw video frame to canvas
  // Convert to data URL
  // Set avatar source
  // Advance to next step
};

// Stop camera
const stopCamera = () => {
  // Stop all tracks
  // Clean up stream
};
```

### Canvas Processing
- **Hidden Canvas**: `<canvas ref={canvasRef} style={{ display: 'none' }} />`
- **Photo Capture**: Menggunakan `drawImage()` untuk capture frame video
- **Data URL**: Konversi ke JPEG dengan kualitas 0.8
- **Format**: `image/jpeg` untuk kompatibilitas maksimal

## User Experience

### Workflow
1. User klik "📸 Ambil Foto dengan Kamera"
2. Browser meminta izin kamera
3. Kamera terbuka dengan preview real-time
4. User posisikan wajah dalam frame
5. Klik "📷 Ambil Foto" untuk capture
6. Foto otomatis disimpan sebagai avatar
7. Lanjut ke Step 2: Fashion Design

### Error Handling
- **Camera Permission**: Alert jika izin kamera ditolak
- **Device Support**: Fallback jika kamera tidak tersedia
- **Stream Errors**: Cleanup otomatis jika terjadi error

### Responsive Design
- **Desktop**: Layout horizontal untuk controls
- **Tablet**: Ukuran video optimal 350px
- **Mobile**: Layout vertikal untuk controls, video 300px

## Browser Compatibility

### Required APIs
- `navigator.mediaDevices.getUserMedia()`
- `HTML5 Video` element
- `HTML5 Canvas` element
- `toDataURL()` method

### Supported Browsers
- ✅ Chrome 53+
- ✅ Firefox 36+
- ✅ Safari 11+
- ✅ Edge 12+
- ❌ Internet Explorer (tidak support)

### Mobile Support
- ✅ iOS Safari 11+
- ✅ Chrome Mobile
- ✅ Samsung Internet
- ✅ Firefox Mobile

## Security & Privacy

### Permissions
- **Camera Access**: Hanya saat dibutuhkan
- **Local Storage**: Foto tidak dikirim ke server tanpa izin user
- **Stream Cleanup**: Otomatis stop stream setelah penggunaan

### Data Handling
- **Local Processing**: Semua processing dilakukan di client-side
- **No Upload**: Tidak ada upload otomatis ke server
- **User Control**: User dapat cancel kapan saja

## Performance Considerations

### Memory Management
- **Stream Cleanup**: Otomatis stop tracks setelah penggunaan
- **Canvas Optimization**: Hidden canvas untuk mengurangi rendering overhead
- **Event Cleanup**: useEffect cleanup untuk mencegah memory leaks

### Image Quality
- **JPEG Compression**: Kualitas 0.8 untuk balance size/quality
- **Resolution**: Optimal 1280x720 untuk performance
- **Format**: JPEG untuk kompatibilitas dan ukuran file

## Future Enhancements

### Planned Features
- **Multiple Camera Support**: Switch antara front/back camera
- **Photo Filters**: Basic filters sebelum capture
- **Photo Editing**: Crop, rotate, adjust brightness
- **Batch Capture**: Multiple photos untuk DreamBooth training

### Technical Improvements
- **WebRTC Optimization**: Better stream handling
- **Image Processing**: WebAssembly untuk image manipulation
- **Offline Support**: Service worker untuk offline functionality
- **Progressive Web App**: Install sebagai native app

## Troubleshooting

### Common Issues
1. **Camera tidak terbuka**: Check browser permissions
2. **Foto blur**: Pastikan perangkat stabil
3. **Permission denied**: Refresh page dan allow camera access
4. **Stream error**: Restart browser atau clear cache

### Debug Mode
```typescript
// Enable debug logging
console.log('Camera stream:', cameraStream);
console.log('Video element:', videoRef.current);
console.log('Canvas element:', canvasRef.current);
```

## Testing

### Manual Testing
- [ ] Camera permission request
- [ ] Video stream display
- [ ] Photo capture functionality
- [ ] Auto-advance to next step
- [ ] Camera cleanup on unmount
- [ ] Responsive design on mobile

### Automated Testing
```typescript
// Mock camera stream for testing
const mockStream = new MediaStream();
Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
  value: () => Promise.resolve(mockStream)
});
```

## Conclusion
Fitur kamera memberikan pengalaman yang lebih langsung dan interaktif untuk user dalam membuat avatar. Implementasi menggunakan Web APIs modern dengan fallback yang baik dan UX yang intuitif.


