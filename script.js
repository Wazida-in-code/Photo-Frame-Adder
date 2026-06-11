// FrameIt Customizer Controller Logic
document.addEventListener('DOMContentLoaded', () => {
  // Selected frame card nodes
  const frameCards = document.querySelectorAll('#frame-style-selector .frame-card');
  const matWidthSlider = document.getElementById('mat-width');
  const matWidthVal = document.getElementById('mat-width-val');
  const frameThicknessSlider = document.getElementById('frame-thickness');
  const frameThicknessVal = document.getElementById('frame-thickness-val');
  const imageUploadInput = document.getElementById('image-upload');

  const previewOuter = document.getElementById('preview-outer');
  const previewMat = document.getElementById('preview-mat');
  const previewImage = document.getElementById('preview-image');
  const previewPlaceholder = document.getElementById('preview-placeholder');

  const exportQualitySlider = document.getElementById('export-quality');
  const exportQualityVal = document.getElementById('export-quality-val');
  const outputWidthInput = document.getElementById('output-width');
  const outputHeightInput = document.getElementById('output-height');
  const estSizeLabel = document.getElementById('est-size-label');
  const estSizeFormat = document.getElementById('est-size-format');
  const exportProgress = document.getElementById('export-progress');
  const formatButtons = document.querySelectorAll('.format-btn');
  const exportBtn = document.getElementById('export-btn');

  let selectedFormat = 'png';
  let aspectRatio = 1.0;
  let selectedFrameStyle = 'classic-wood';

  // Zoom and Pan interaction states
  let currentZoom = 1.0;
  let currentPanX = 0;
  let currentPanY = 0;
  let isDragging = false;
  let startX = 0;
  let startY = 0;

  function updateImageTransform() {
    if (previewImage) {
      previewImage.style.transform = `translate(${currentPanX}px, ${currentPanY}px) scale(${currentZoom})`;
    }
  }

  // Initialize viewports from default controls
  if (previewMat && matWidthSlider) {
    previewMat.style.padding = `${matWidthSlider.value}px`;
    matWidthVal.textContent = `${matWidthSlider.value}px`;
  }
  if (previewOuter && frameThicknessSlider) {
    previewOuter.style.padding = `${frameThicknessSlider.value}px`;
    frameThicknessVal.textContent = `${frameThicknessSlider.value}px`;
  }

  // Load initial image dimensions if there is a default image
  if (previewImage && previewImage.src) {
    const tempImg = new Image();
    tempImg.src = previewImage.src;
    tempImg.onload = () => {
      aspectRatio = tempImg.width / tempImg.height;
      if (outputWidthInput && outputHeightInput) {
        outputWidthInput.value = tempImg.width;
        outputHeightInput.value = tempImg.height;
        updateExportMeta();
      }
    };
  }

  // Calculate dynamic file size estimation based on format, dimensions, and compression
  function updateExportMeta() {
    if (!exportQualitySlider || !outputWidthInput || !outputHeightInput || !estSizeLabel || !estSizeFormat) {
      return;
    }
    const q = exportQualitySlider.value;
    exportQualityVal.textContent = `${q}%`;
    const w = parseInt(outputWidthInput.value) || 1080;
    const h = parseInt(outputHeightInput.value) || 1080;

    let baseBytes = w * h * 4;
    if (selectedFormat === 'jpg' || selectedFormat === 'jpeg' || selectedFormat === 'webp') {
      baseBytes = baseBytes * (q / 100) * 0.15;
    } else {
      // png or tiff is usually compressed but lossless
      baseBytes = baseBytes * 0.6;
    }

    const mb = (baseBytes / (1024 * 1024)).toFixed(1);
    estSizeLabel.textContent = `≈ ${mb} MB`;
    estSizeFormat.textContent = `${selectedFormat.toUpperCase()} · Quality ${q}%`;
  }

  // Update Frame Style Class
  frameCards.forEach(card => {
    card.addEventListener('click', () => {
      frameCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedFrameStyle = card.getAttribute('data-value');
      
      if (previewOuter) {
        previewOuter.classList.remove('classic-wood', 'vintage-gold', 'modern-black');
        previewOuter.classList.add(selectedFrameStyle);
      }
    });
  });

  // Update Mat Width
  if (matWidthSlider && matWidthVal && previewMat) {
    matWidthSlider.addEventListener('input', (e) => {
      matWidthVal.textContent = `${e.target.value}px`;
      previewMat.style.padding = `${e.target.value}px`;
    });
  }

  // Update Frame Thickness
  if (frameThicknessSlider && frameThicknessVal && previewOuter) {
    frameThicknessSlider.addEventListener('input', (e) => {
      frameThicknessVal.textContent = `${e.target.value}px`;
      previewOuter.style.padding = `${e.target.value}px`;
    });
  }

  // Handle Image Upload & Preview
  if (imageUploadInput) {
    imageUploadInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (previewImage && previewPlaceholder) {
            previewImage.src = event.target.result;
            previewImage.style.display = 'block';
            previewPlaceholder.style.display = 'none';

            // Reset zoom and pan on new image upload
            currentZoom = 1.0;
            currentPanX = 0;
            currentPanY = 0;
            updateImageTransform();

            const tempImg = new Image();
            tempImg.src = event.target.result;
            tempImg.onload = () => {
              aspectRatio = tempImg.width / tempImg.height;
              if (outputWidthInput && outputHeightInput) {
                outputWidthInput.value = tempImg.width;
                outputHeightInput.value = tempImg.height;
                updateExportMeta();
              }
            };
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Drag and drop for the upload zone
  const uploadZone = document.querySelector('.upload-zone');
  if (uploadZone) {
    ['dragenter', 'dragover'].forEach(eventName => {
      uploadZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'var(--accent-color)';
        uploadZone.style.background = 'rgba(212, 175, 55, 0.08)';
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      uploadZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'rgba(212, 175, 55, 0.2)';
        uploadZone.style.background = 'rgba(255, 255, 255, 0.01)';
      }, false);
    });

    uploadZone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length && imageUploadInput) {
        imageUploadInput.files = files;
        const event = new Event('change');
        imageUploadInput.dispatchEvent(event);
      }
    });
  }

  // Bind Scroll to Zoom & Drag to Pan Interactions
  const previewInner = document.getElementById('preview-inner');
  if (previewInner) {
    if (previewImage) {
      previewImage.addEventListener('dragstart', (e) => e.preventDefault());
    }

    // Scroll to Zoom
    previewInner.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomFactor = 0.08;
      if (e.deltaY < 0) {
        currentZoom = Math.min(currentZoom + zoomFactor, 5.0);
      } else {
        currentZoom = Math.max(currentZoom - zoomFactor, 0.5);
      }
      updateImageTransform();
    }, { passive: false });

    // Drag to Reposition
    previewInner.addEventListener('mousedown', (e) => {
      if (previewImage && previewImage.style.display !== 'none') {
        isDragging = true;
        previewInner.style.cursor = 'grabbing';
        startX = e.clientX - currentPanX;
        startY = e.clientY - currentPanY;
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (isDragging) {
        currentPanX = e.clientX - startX;
        currentPanY = e.clientY - startY;
        updateImageTransform();
      }
    });

    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        previewInner.style.cursor = 'grab';
      }
    });

    // Double-click to Reset
    previewInner.addEventListener('dblclick', () => {
      currentZoom = 1.0;
      currentPanX = 0;
      currentPanY = 0;
      updateImageTransform();
    });

    previewInner.style.cursor = 'grab';
  }

  // Handle export format state switching
  formatButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      formatButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedFormat = btn.getAttribute('data-format').toLowerCase();
      updateExportMeta();
    });
  });

  // Attach event listeners for real-time dimension and quality configuration updates
  if (exportQualitySlider) exportQualitySlider.addEventListener('input', updateExportMeta);

  if (outputWidthInput && outputHeightInput) {
    outputWidthInput.addEventListener('input', () => {
      const w = parseInt(outputWidthInput.value) || 0;
      if (w > 0) {
        outputHeightInput.value = Math.round(w / aspectRatio);
      }
      updateExportMeta();
    });

    outputHeightInput.addEventListener('input', () => {
      const h = parseInt(outputHeightInput.value) || 0;
      if (h > 0) {
        outputWidthInput.value = Math.round(h * aspectRatio);
      }
      updateExportMeta();
    });
  }

  // Canvas processing pipeline and export animation
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      if (!previewImage || !previewImage.src || previewImage.style.display === 'none') {
        alert('Please upload an image first!');
        return;
      }

      if (exportProgress) {
        exportProgress.style.width = '0%';
      }
      let prog = 0;
      exportBtn.disabled = true;
      exportBtn.textContent = 'Processing...';

      // Simulate export progress animation
      const interval = setInterval(() => {
        prog += 10;
        if (exportProgress) {
          exportProgress.style.width = `${prog}%`;
        }

        if (prog >= 100) {
          clearInterval(interval);

          const img = new Image();
          img.src = previewImage.src;
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const outW = parseInt(outputWidthInput.value) || img.width;
            const outH = parseInt(outputHeightInput.value) || img.height;
            const matWidth = parseInt(matWidthSlider.value);
            const frameThickness = parseInt(frameThicknessSlider.value);

            // Canvas size accounts for output size plus frame and mat paddings on both sides
            canvas.width = outW + (matWidth + frameThickness) * 2;
            canvas.height = outH + (matWidth + frameThickness) * 2;

            // Render style-specific gradient borders
            const style = selectedFrameStyle;
            const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);

            if (style === 'classic-wood') {
              grad.addColorStop(0, '#2b1d0c');
              grad.addColorStop(0.5, '#4a331a');
              grad.addColorStop(1, '#2b1d0c');
              ctx.fillStyle = grad;
              ctx.fillRect(0, 0, canvas.width, canvas.height);

              // Solid border highlights
              ctx.lineWidth = 6;
              ctx.strokeStyle = '#1a1107';
              ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
            } else if (style === 'vintage-gold') {
              grad.addColorStop(0, '#8a6f27');
              grad.addColorStop(0.25, '#d4af37');
              grad.addColorStop(0.5, '#f9e8a2');
              grad.addColorStop(0.75, '#d4af37');
              grad.addColorStop(1, '#8a6f27');
              ctx.fillStyle = grad;
              ctx.fillRect(0, 0, canvas.width, canvas.height);

              // Gold ornate double border effect
              ctx.lineWidth = 2;
              ctx.strokeStyle = '#624f1c';
              ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
              ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
            } else {
              // modern-black
              ctx.fillStyle = '#141414';
              ctx.fillRect(0, 0, canvas.width, canvas.height);

              ctx.lineWidth = 4;
              ctx.strokeStyle = '#000000';
              ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
            }

            // Render inner mat board (warm Passe-partout)
            ctx.fillStyle = '#f5f2eb';
            ctx.fillRect(frameThickness, frameThickness, canvas.width - frameThickness * 2, canvas.height - frameThickness * 2);

            // Mat board inner shadow line
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
            ctx.strokeRect(frameThickness, frameThickness, canvas.width - frameThickness * 2, canvas.height - frameThickness * 2);

            // Composite artwork image with pan/zoom transforms
            ctx.save();
            // Create a clipping path around the image window so that panned parts don't overflow onto the mat
            ctx.beginPath();
            ctx.rect(frameThickness + matWidth, frameThickness + matWidth, outW, outH);
            ctx.clip();

            const screenW = previewInner ? previewInner.clientWidth : 300;
            const screenH = previewInner ? previewInner.clientHeight : 300;

            const scaleX = outW / screenW;
            const scaleY = outH / screenH;

            const canvasPanX = currentPanX * scaleX;
            const canvasPanY = currentPanY * scaleY;

            // Center of the image area
            const imgCenterX = frameThickness + matWidth + outW / 2;
            const imgCenterY = frameThickness + matWidth + outH / 2;

            // Apply translation and scaling
            ctx.translate(imgCenterX + canvasPanX, imgCenterY + canvasPanY);
            ctx.scale(currentZoom, currentZoom);

            // Draw image centered at the origin
            ctx.drawImage(img, -outW / 2, -outH / 2, outW, outH);
            ctx.restore();

            // Artwork inner bevel shadow line
            ctx.lineWidth = 1;
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
            ctx.strokeRect(frameThickness + matWidth, frameThickness + matWidth, outW, outH);

            // Trigger file download
            const link = document.createElement('a');
            const formatExt = selectedFormat === 'jpg' ? 'jpeg' : selectedFormat;
            link.download = `framed-artwork.${selectedFormat}`;
            const qual = parseInt(exportQualitySlider.value) / 100;
            link.href = canvas.toDataURL(`image/${formatExt}`, selectedFormat === 'png' ? undefined : qual);
            link.click();

            // Reset UI export button state
            exportBtn.disabled = false;
            exportBtn.innerHTML = `
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Export Artwork</span>
            `;
          };
        }
      }, 80);
    });
  }
});
