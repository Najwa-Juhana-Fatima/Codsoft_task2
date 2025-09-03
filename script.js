// Global variables
let pipeline = null;
let isModelLoading = false;

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const uploadButton = document.getElementById('uploadButton');
const imagePreview = document.getElementById('imagePreview');
const previewImage = document.getElementById('previewImage');
const loadingElement = document.getElementById('loading');
const resultSection = document.getElementById('resultSection');
const captionDisplay = document.getElementById('captionDisplay');

// Initialize the application
function initializeApp() {
    setupEventListeners();
    initializeModel();
}

// Set up event listeners
function setupEventListeners() {
    // Upload button click
    uploadButton.addEventListener('click', () => {
        fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop functionality
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });
}

// Prevent default drag behaviors
function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

// Handle drag over
function handleDragOver(e) {
    preventDefaults(e);
    uploadArea.classList.add('dragover');
}

// Handle drag leave
function handleDragLeave(e) {
    preventDefaults(e);
    uploadArea.classList.remove('dragover');
}

// Handle drop
function handleDrop(e) {
    preventDefaults(e);
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        processImage(files[0]);
    } else {
        showError('Please drop a valid image file');
    }
}

// Handle file selection
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        showError('Please select an image file (JPEG, PNG, etc.)');
        return;
    }

    processImage(file);
}

// Initialize the AI model
async function initializeModel() {
    if (isModelLoading) return;
    
    isModelLoading = true;
    try {
        const { pipeline: createPipeline } = await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.5.0');
        pipeline = await createPipeline('image-to-text', 'Xenova/vit-gpt2-image-captioning');
        console.log('Model loaded successfully!');
        isModelLoading = false;
    } catch (error) {
        console.error('Error loading model:', error);
        showError('Failed to load AI model. Please check your internet connection and try again.');
        isModelLoading = false;
    }
}

// Process the image and generate caption
async function processImage(file) {
    if (!pipeline && !isModelLoading) {
        await initializeModel();
    }

    if (!pipeline) {
        showError('AI model is still loading. Please wait a moment and try again.');
        return;
    }

    showLoading();
    hideResult();

    try {
        // Create image preview
        const imageUrl = URL.createObjectURL(file);
        previewImage.src = imageUrl;
        showImagePreview();

        // Generate caption
        const output = await pipeline(imageUrl);
        const caption = output[0].generated_text;

        // Display result
        showResult(caption);
        
    } catch (error) {
        console.error('Error processing image:', error);
        showError('Sorry, there was an error processing your image. Please try again.');
    } finally {
        hideLoading();
    }
}

// Show loading state
function showLoading() {
    loadingElement.style.display = 'block';
}

// Hide loading state
function hideLoading() {
    loadingElement.style.display = 'none';
}

// Show image preview
function showImagePreview() {
    imagePreview.style.display = 'block';
}

// Show result
function showResult(caption) {
    captionDisplay.textContent = caption;
    resultSection.style.display = 'block';
}

// Hide result
function hideResult() {
    resultSection.style.display = 'none';
}

// Show error message
function showError(message) {
    captionDisplay.textContent = message;
    resultSection.style.display = 'block';
    hideLoading();
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initializeApp);