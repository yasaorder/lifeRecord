export async function generateYearVideo(images: Blob[], width = 600, height = 400): Promise<string> {
  if (images.length === 0) throw new Error('No images provided')

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Cannot get canvas context')

  // 加载所有图片
  const loadedImages = await Promise.all(
    images.map(blob => new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = URL.createObjectURL(blob)
    }))
  )

  const stream = canvas.captureStream(30) // 30fps for the stream, but we update content slowly
  const recorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp9'
  })

  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }

  return new Promise((resolve, reject) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' })
      const url = URL.createObjectURL(blob)
      // Cleanup
      loadedImages.forEach(img => URL.revokeObjectURL(img.src))
      resolve(url)
    }

    recorder.start()

    let currentIndex = 0
    const durationPerImage = 500 // 500ms = 2fps
    
    // 绘制第一帧
    drawImageFit(ctx, loadedImages[0], width, height)

    const interval = setInterval(() => {
      currentIndex++
      if (currentIndex >= loadedImages.length) {
        clearInterval(interval)
        recorder.stop()
      } else {
        drawImageFit(ctx, loadedImages[currentIndex], width, height)
      }
    }, durationPerImage)
  })
}

function drawImageFit(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  
  const scale = Math.min(w / img.width, h / img.height)
  const x = (w / 2) - (img.width / 2) * scale
  const y = (h / 2) - (img.height / 2) * scale
  
  ctx.drawImage(img, x, y, img.width * scale, img.height * scale)
}
