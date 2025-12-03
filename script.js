// --- Countdown Timer Logic (Kept same as previous version) ---
const countDownDate = new Date("Dec 31, 2025 20:00:00").getTime();
const pad = (num) => num < 10 ? '0' + num : num;

const updateCountdown = () => {
    const now = new Date().getTime();
    const distance = countDownDate - now;

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const timerBoxes = [
        { id: "days", value: days },
        { id: "hours", value: hours },
        { id: "minutes", value: minutes },
        { id: "seconds", value: seconds }
    ];

    timerBoxes.forEach(box => {
        const element = document.getElementById(box.id);
        if (element) element.innerHTML = pad(box.value);
    });

    if (distance < 0) {
        clearInterval(x);
        timerBoxes.forEach(box => {
            const element = document.getElementById(box.id);
            if (element) element.innerHTML = "00";
        });
    }
}

updateCountdown();
const x = setInterval(updateCountdown, 1000);


// --- Star Generation Logic (Kept same as previous version) ---
const numStars = 50; 
const starsContainer = document.querySelector('.stars');

for (let i = 0; i < numStars; i++) {
    const star = document.createElement('div');
    star.classList.add('star');
    
    const xPos = Math.random() * 100;
    const yPos = Math.random() * 100;
    const size = Math.random() * 3 + 1;
    const duration = Math.random() * 10 + 5;
    const delay = Math.random() * 10;

    star.style.left = `${xPos}vw`;
    star.style.top = `${yPos}vh`;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.animationDuration = `${duration}s`;
    star.style.animationDelay = `${delay}s`;
    
    starsContainer.appendChild(star);
}


// --- Form Submission and Selection Logic (UPDATED for data-value) ---

const form = document.getElementById('reservation-form');
const statusMessage = document.getElementById('status-message');
const successMessages = document.querySelectorAll('.success-message');
const confirmBtn = document.querySelector('.confirm-btn');

// Hide success messages initially
successMessages.forEach(msg => msg.style.display = 'none');

// Selection Handler
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.attribute-options').forEach(container => {
        container.addEventListener('click', (e) => {
            if (e.target.classList.contains('option-btn')) {
                container.querySelectorAll('.option-btn').forEach(btn => {
                    btn.classList.remove('selected');
                });
                e.target.classList.add('selected');
            }
        });
    });
});

// Helper to get the selected value using the data-value attribute
const getSelectedOption = (attributeBoxSelector) => {
    const selectedButton = document.querySelector(`${attributeBoxSelector} .option-btn.selected`);
    // Get the value from data-value attribute, or fallback to text content if not found
    return selectedButton ? selectedButton.getAttribute('data-value') : 'Non spécifié';
};


form.addEventListener('submit', async (e) => {
    e.preventDefault();

    statusMessage.innerHTML = '<span style="color: yellow;">Confirmation en cours... ⏳</span>';
    confirmBtn.disabled = true;
    successMessages.forEach(msg => msg.style.display = 'none');

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Add selection data using the new helper
    data.details = getSelectedOption('.attribute-box:nth-child(1)');
    data.codeVestimentaire = getSelectedOption('.attribute-box:nth-child(2)');
    data.dressCode = getSelectedOption('.attribute-box:nth-child(3)');

    try {
        const response = await fetch(form.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            statusMessage.innerHTML = '<span style="color: #6cff6c;">Réservation confirmée avec succès! ✅</span>';
            form.reset(); 
            // Reset button selections to default (8, OR, BLANC)
            document.querySelectorAll('.attribute-box:nth-child(2) .option-btn').forEach(btn => btn.classList.remove('selected'));
            document.querySelector('.attribute-box:nth-child(2) button[data-value="8"]').classList.add('selected');
            
            successMessages.forEach(msg => msg.style.display = 'block');

        } else {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Erreur inconnue lors de la confirmation.');
        }

    } catch (error) {
        console.error('Submission Error:', error);
        statusMessage.innerHTML = `<span style="color: red;">Erreur: Échec de l'envoi. Veuillez réessayer. ❌</span>`;
    } finally {
        confirmBtn.disabled = false;
    }
});