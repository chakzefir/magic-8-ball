const predictions = [
    "It is certain",
    "It is decidedly so",
    "Without a doubt",
    "Yes definitely",
    "You may rely on it",
    "As I see it, yes",
    "Most likely",
    "Outlook good",
    "Yes",
    "Signs point to yes",
    "Reply hazy, try again",
    "Ask again later",
    "Better not tell you now",
    "Cannot predict now",
    "Concentrate and ask again",
    "Don't count on it",
    "My reply is no",
    "My sources say no",
    "Outlook not so good",
    "Very doubtful"
];

const magicBall = document.getElementById('magicBall');
const answerElement = document.getElementById('answer');
const shakeButton = document.getElementById('shakeButton');
const questionInput = document.getElementById('questionInput');
const questionDisplay = document.getElementById('questionDisplay');
const triangle = document.querySelector('.triangle');

const SHAKE_DURATION = 800;
const REVEAL_DELAY = 100;
const FLOAT_DELAY = 200;
const FLOAT_DURATION = 5000;
const FADE_DURATION = 1200;

let isShaking = false;

function getRandomPrediction() {
    return predictions[Math.floor(Math.random() * predictions.length)];
}

function shakeBall() {
    if (isShaking) return;
    
    const question = questionInput.value.trim();
    if (!question) {
        questionInput.placeholder = "Please ask a question first!";
        questionInput.style.animation = 'shake 0.5s';
        setTimeout(() => {
            questionInput.style.animation = '';
            questionInput.placeholder = "Ask your question...";
        }, 500);
        return;
    }
    
    isShaking = true;
    shakeButton.disabled = true;
    
    questionDisplay.textContent = `"${question}"`;
    questionDisplay.classList.add('show');
    
    answerElement.textContent = '';
    triangle.classList.remove('visible', 'floating', 'fading');
    
    const randomRotation = Math.random() * 360;
    triangle.style.setProperty('--rotation', `${randomRotation}deg`);
    magicBall.classList.add('shaking');
    
    setTimeout(() => {
        magicBall.classList.remove('shaking');
        answerElement.textContent = getRandomPrediction();
        
        setTimeout(() => {
            triangle.classList.add('visible');
            
            setTimeout(() => {
                triangle.classList.add('floating');
                
                setTimeout(() => {
                    triangle.classList.remove('floating', 'visible');
                    triangle.classList.add('fading');
                    
                    setTimeout(() => {
                        isShaking = false;
                        shakeButton.disabled = false;
                    }, FADE_DURATION);
                }, FLOAT_DURATION);
            }, FLOAT_DELAY);
        }, REVEAL_DELAY);
    }, SHAKE_DURATION);
}

shakeButton.addEventListener('click', shakeBall);

questionInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') shakeBall();
});

window.addEventListener('load', () => {
    triangle.style.setProperty('--rotation', '0deg');
    
    setTimeout(() => {
        magicBall.style.transition = 'transform 0.3s ease-out';
        magicBall.style.transform = 'scale(1.05)';
        setTimeout(() => {
            magicBall.style.transform = 'scale(1)';
        }, 300);
    }, 500);
});

