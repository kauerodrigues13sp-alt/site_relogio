// ==========================================
// SELEÇÃO DOS ELEMENTOS DO CARROSSEL
// ==========================================
const slides = document.querySelectorAll('.slide');
const prevBtn = document.querySelector('.prev-btn');
const nextBtn = document.querySelector('.next-btn');
const sliderContainer = document.querySelector('.slider-container');

let currentSlideIdx = 0;
let slideInterval;
const slideDuration = 3000;

function renderSlide(index) {
    slides[currentSlideIdx].classList.remove('active');
    currentSlideIdx = (index + slides.length) % slides.length;
    slides[currentSlideIdx].classList.add('active');
}

nextBtn.addEventListener('click', () => {
    renderSlide(currentSlideIdx + 1);
    restartAutoplay();
});

prevBtn.addEventListener('click', () => {
    renderSlide(currentSlideIdx - 1);
    restartAutoplay();
});

function startAutoplay() {
    slideInterval = setInterval(() => {
        renderSlide(currentSlideIdx + 1);
    }, slideDuration);
}

function restartAutoplay() {
    clearInterval(slideInterval);
    startAutoplay();
}

sliderContainer.addEventListener('mouseenter', () => clearInterval(slideInterval));
sliderContainer.addEventListener('mouseleave', () => startAutoplay());

startAutoplay();


// ==========================================
// SISTEMA DE ALTERNÂNCIA DE TEMA (ESC/CLAR)
// ==========================================
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = themeToggleBtn.querySelector('i');

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    themeIcon.classList.replace('fa-sun', 'fa-moon');
}

themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    
    if (document.body.classList.contains('light-theme')) {
        themeIcon.classList.replace('fa-sun', 'fa-moon');
        localStorage.setItem('theme', 'light');
    } else {
        themeIcon.classList.replace('fa-moon', 'fa-sun');
        localStorage.setItem('theme', 'dark');
    }
});


// ==========================================
// MÁQUINA DO RELÓGIO ANALÓGICO FUNCIONAL (REALTIME)
// ==========================================
const hourHand = document.getElementById('hour-hand');
const minuteHand = document.getElementById('minute-hand');
const secondHand = document.getElementById('second-hand');

function updateClock() {
    const now = new Date();
    
    const seconds = now.getSeconds();
    const minutes = now.getMinutes();
    const hours = now.getHours();

    const secondDegrees = (seconds / 60) * 360;
    const minuteDegrees = ((minutes / 60) * 360) + ((seconds / 60) * 6);
    const hourDegrees = ((hours % 12) / 12 * 360) + ((minutes / 60) * 30);

    secondHand.style.transform = `translateX(-50%) rotate(${secondDegrees}deg)`;
    minuteHand.style.transform = `translateX(-50%) rotate(${minuteDegrees}deg)`;
    hourHand.style.transform = `translateX(-50%) rotate(${hourDegrees}deg)`;
}

setInterval(updateClock, 1000);
updateClock();


// ==========================================
// SOM AMBIENTE DE MAQUINÁRIO SINTETIZADO (WEB AUDIO API)
// ==========================================
const ambientSoundBtn = document.getElementById('ambient-sound-btn');
let audioCtx = null;
let tickingInterval = null;
let isSoundPlaying = false;

// Função que sintetiza um "Tic-Tac" realista de alta relojoaria usando osciladores
function playTickSound() {
    if (!audioCtx) return;
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.type = 'triangle';
    // Som agudo e rápido, simulando rubis batendo nas rodas de escape
    osc.frequency.setValueAtTime(4500, audioCtx.currentTime); 
    
    // Fade out ultra-rápido para simular o impacto metálico de um relógio mecânico
    gainNode.gain.setValueAtTime(0.015, audioCtx.currentTime); 
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.04);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
}

function toggleAmbientSound() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (isSoundPlaying) {
        clearInterval(tickingInterval);
        ambientSoundBtn.classList.remove('active');
        isSoundPlaying = false;
    } else {
        // Toca a cada 500ms para simular as batidas mecânicas clássicas
        tickingInterval = setInterval(playTickSound, 500);
        ambientSoundBtn.classList.add('active');
        isSoundPlaying = true;
    }
}

ambientSoundBtn.addEventListener('click', toggleAmbientSound);


// ==========================================
// LEITOR DINÂMICO AO PASSAR O MOUSE (HOVER TTS)
// ==========================================
const ttsPlayBtn = document.getElementById('tts-play-btn');
const ttsStopBtn = document.getElementById('tts-stop-btn');
const voiceGenderSelect = document.getElementById('voice-gender');
const audioWave = document.getElementById('audio-wave');

let synth = window.speechSynthesis;
let voices = [];
let isReadingModeActive = false;
let lastSpokenText = "";

function loadVoices() {
    voices = synth.getVoices();
}
loadVoices();
if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = loadVoices;
}

function getVoiceByGender(gender) {
    const ptVoices = voices.filter(v => v.lang.startsWith('pt'));
    if (ptVoices.length === 0) return null;

    if (gender === 'male') {
        const maleVoice = ptVoices.find(v => v.name.toLowerCase().includes('daniel') || v.name.toLowerCase().includes('masculino') || v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('google de'));
        return maleVoice || ptVoices[0];
    } else {
        const femaleVoice = ptVoices.find(v => v.name.toLowerCase().includes('maria') || v.name.toLowerCase().includes('luciana') || v.name.toLowerCase().includes('francisca') || v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('google pt') || v.name.toLowerCase().includes('heloisa'));
        return femaleVoice || ptVoices[0];
    }
}

function speakText(text) {
    if (!text || text.trim() === "" || text === lastSpokenText) return;
    
    synth.cancel();
    lastSpokenText = text;

    const utterance = new SpeechSynthesisUtterance(text);
    const selectedGender = voiceGenderSelect.value;
    const selectedVoice = getVoiceByGender(selectedGender);

    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }
    
    utterance.rate = 1.1; 
    utterance.pitch = 1.0;

    // Mostra as ondas sonoras (equalizador) ao começar a falar
    utterance.onstart = () => {
        audioWave.classList.add('playing');
    };

    // Esconde as ondas sonoras ao parar de falar
    utterance.onend = () => {
        audioWave.classList.remove('playing');
        lastSpokenText = ""; 
    };

    utterance.onerror = () => {
        audioWave.classList.remove('playing');
    };

    synth.speak(utterance);
}

function activateReadingMode() {
    isReadingModeActive = true;
    ttsPlayBtn.disabled = true;
    ttsStopBtn.disabled = false;
    ttsPlayBtn.querySelector('.btn-text').innerText = "Modo Ativo";
}

function deactivateReadingMode() {
    isReadingModeActive = false;
    synth.cancel();
    audioWave.classList.remove('playing');
    lastSpokenText = "";
    ttsPlayBtn.disabled = false;
    ttsStopBtn.disabled = true;
    ttsPlayBtn.querySelector('.btn-text').innerText = "Ativar Voz";
}

const readableTexts = document.querySelectorAll('h1, h2, h3, p, span.brand-tag, span.price, span.logo-text');
readableTexts.forEach(el => {
    el.addEventListener('mouseenter', () => {
        if (isReadingModeActive) {
            if (el.closest('.reader-bar')) return;
            speakText(el.innerText);
        }
    });
});

const readableImages = document.querySelectorAll('.readable-img');
readableImages.forEach(img => {
    img.addEventListener('mouseenter', () => {
        if (isReadingModeActive) {
            const description = img.getAttribute('alt');
            speakText(description);
        }
    });
});

document.addEventListener('mouseover', (e) => {
    if (!isReadingModeActive) return;
    if (!e.target.closest('h1, h2, h3, p, span, img')) {
        synth.cancel();
        audioWave.classList.remove('playing');
        lastSpokenText = "";
    }
});

ttsPlayBtn.addEventListener('click', activateReadingMode);
ttsStopBtn.addEventListener('click', deactivateReadingMode);