const videoEl = document.getElementById('video');
const preview = document.getElementById('preview');
const progress = document.getElementById('progress');
const progressFill = document.getElementById('progressFill');
const downloadBtn = document.getElementById('downloadBtn');
const alertContainer = document.getElementById('alertContainer');

let gifBlob = null;

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    event.target.closest('.tab').classList.add('active');
    document.getElementById(tab + 'Tab').classList.add('active');
}

function showAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'icon');
    icon.setAttribute('viewBox', '0 0 24 24');
    
    if (type === 'error') {
        icon.innerHTML = '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>';
    } else if (type === 'success') {
        icon.innerHTML = '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>';
    } else {
        icon.innerHTML = '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>';
    }
    
    const text = document.createElement('span');
    text.textContent = message;
    
    alert.appendChild(icon);
    alert.appendChild(text);
    alertContainer.innerHTML = '';
    alertContainer.appendChild(alert);
    
    if (type !== 'error') {
        setTimeout(() => alert.remove(), 5000);
    }
}

function loadFromUrl() {
    const url = document.getElementById('videoUrl').value.trim();
    if (!url) {
        showAlert('URL을 입력해주세요', 'error');
        return;
    }

    if (!url.includes('.mp4') && !url.includes('.webm') && !url.includes('video')) {
        showAlert('유효한 비디오 URL이 아닙니다 (.mp4 또는 .webm)', 'error');
        return;
    }

    videoEl.crossOrigin = 'anonymous';
    videoEl.src = url;
    videoEl.onloadeddata = () => {
        preview.style.display = 'block';
        downloadBtn.style.display = 'none';
        showAlert('비디오 로드 완료! 설정을 확인하고 변환을 시작하세요.', 'success');
    };
    videoEl.onerror = () => {
        showAlert('CORS 오류: 트위터는 외부 사이트의 직접 접근을 차단합니다. 파일 업로드 탭을 이용해주세요!', 'error');
    };
}

function loadFromFile() {
    const file = document.getElementById('videoFile').files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    videoEl.src = url;
    videoEl.onloadeddata = () => {
        preview.style.display = 'block';
        downloadBtn.style.display = 'none';
        showAlert('비디오 로드 완료! 설정을 확인하고 변환을 시작하세요.', 'success');
    };
}

async function convertToGif() {
    if (!videoEl.src) {
        showAlert('먼저 비디오를 로드해주세요', 'error');
        return;
    }

    const quality = parseInt(document.getElementById('quality').value);
    const fps = parseInt(document.getElementById('fps').value);
    const maxWidth = parseInt(document.getElementById('maxWidth').value);
    const maxDuration = parseInt(document.getElementById('maxDuration').value);

    progress.style.display = 'block';
    downloadBtn.style.display = 'none';
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const scale = Math.min(1, maxWidth / videoEl.videoWidth);
    canvas.width = videoEl.videoWidth * scale;
    canvas.height = videoEl.videoHeight * scale;

    let workerUrl;
    try {
        const workerResponse = await fetch('https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js');
        const workerBlob = await workerResponse.blob();
        workerUrl = URL.createObjectURL(workerBlob);
    } catch (e) {
        showAlert('네트워크 오류. 인터넷 연결을 확인해주세요.', 'error');
        progress.style.display = 'none';
        return;
    }

    const gif = new GIF({
        workers: 2,
        quality: quality,
        width: canvas.width,
        height: canvas.height,
        workerScript: workerUrl
    });

    const duration = Math.min(videoEl.duration, maxDuration);
    const frameCount = Math.floor(duration * fps);
    const frameDelay = 1000 / fps;
    let currentFrame = 0;

    showAlert(`변환 시작: ${frameCount}개 프레임 처리 중...`, 'info');

    videoEl.currentTime = 0;

    const captureFrame = async () => {
        try {
            ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
            gif.addFrame(canvas, {copy: true, delay: frameDelay});
            currentFrame++;

            const progressPercent = Math.round((currentFrame / frameCount) * 50);
            progressFill.style.width = progressPercent + '%';
            progressFill.textContent = `프레임 ${currentFrame}/${frameCount}`;

            if (currentFrame < frameCount) {
                const nextTime = currentFrame / fps;
                videoEl.currentTime = nextTime;
                
                await new Promise(resolve => {
                    videoEl.onseeked = resolve;
                });
                
                await captureFrame();
            } else {
                progressFill.textContent = 'GIF 렌더링 중...';
                progressFill.style.width = '50%';
                gif.render();
            }
        } catch (error) {
            showAlert('프레임 캡처 중 오류 발생: ' + error.message, 'error');
            progress.style.display = 'none';
        }
    };

    gif.on('progress', (p) => {
        const progressPercent = 50 + Math.round(p * 50);
        progressFill.style.width = progressPercent + '%';
        progressFill.textContent = `렌더링: ${Math.round(p * 100)}%`;
    });

    gif.on('finished', (blob) => {
        gifBlob = blob;
        const sizeMB = (blob.size / 1024 / 1024).toFixed(2);
        downloadBtn.style.display = 'block';
        progress.style.display = 'none';
        showAlert(`변환 완료! GIF 크기: ${sizeMB}MB`, 'success');
        URL.revokeObjectURL(workerUrl);
    });

    videoEl.currentTime = 0;
    await new Promise(resolve => {
        videoEl.onseeked = resolve;
    });
    await captureFrame();
}

function downloadGif() {
    if (!gifBlob) return;
    
    const url = URL.createObjectURL(gifBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'twitter-gif-' + Date.now() + '.gif';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showAlert('다운로드 시작!', 'success');
}