const video = document.getElementById('video');

// Load face-api models from a different hosted source
async function loadModels() {
    try {
        if (typeof faceapi === 'undefined') {
            throw new Error('FaceAPI library failed to load.');
        }

        // Using GitHub source for models
        await faceapi.nets.tinyFaceDetector.loadFromUri('https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights');
        await faceapi.nets.faceExpressionNet.loadFromUri('https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights');
        console.log('FaceAPI models loaded successfully.');
        startVideo();
    } catch (error) {
        console.error('Error loading models:', error);
        alert('Error loading FaceAPI models. Please check your internet connection or try again later.');
    }
}

function startVideo() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.srcObject = stream;
        })
        .catch(error => {
            console.error('Error accessing the camera:', error);
            alert('Unable to access the camera. Please check your device settings.');
        });
}

async function captureMood() {
    try {
        if (typeof faceapi === 'undefined' || !faceapi.nets.tinyFaceDetector.isLoaded || !faceapi.nets.faceExpressionNet.isLoaded) {
            alert('Models are not loaded yet. Please wait and try again.');
            return;
        }

        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();

        if (detections.length > 0) {
            const expressions = detections[0].expressions;
            const mood = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);
            const timestamp = new Date().toLocaleString();

            const moodLog = document.getElementById('moodLog');
            const moodEntry = document.createElement('div');
            moodEntry.innerHTML = `<strong>${mood}</strong> <span class="timestamp">(${timestamp})</span>`;

            moodLog.prepend(moodEntry);
        } else {
            alert('No face detected. Please ensure your face is visible.');
        }
    } catch (error) {
        console.error('Error detecting mood:', error);
        alert('Error detecting mood. Please try again.');
    }
}

// Load models on page load
loadModels();
