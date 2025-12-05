document.addEventListener('DOMContentLoaded', () => {
    initPhone();
    initKeyboard();
    initDob();
    initMap();
    initPassword();
    initCheckboxCascade();
    initSubmit();
});

/* --- Phone Number Logic --- */
function initPhone() {
    const phoneInput = document.getElementById('phone');
    const btn0 = document.getElementById('btn-0');
    const btn1 = document.getElementById('btn-1');
    const btnReset = document.getElementById('btn-reset');
    const decimalDisplay = document.getElementById('phone-decimal');

    function updateDisplay() {
        const binary = phoneInput.value;
        if (binary === "") {
            decimalDisplay.textContent = "Numéro actuel : 0";
            return;
        }
        // Parse binary to decimal
        const decimal = parseInt(binary, 2);
        decimalDisplay.textContent = "Numéro actuel : " + decimal;
    }

    btn0.addEventListener('click', () => {
        phoneInput.value += "0";
        updateDisplay();
    });

    btn1.addEventListener('click', () => {
        phoneInput.value += "1";
        updateDisplay();
    });

    btnReset.addEventListener('click', () => {
        if (confirm("Voulez-vous vraiment tout recommencer ?")) {
            phoneInput.value = "";
            updateDisplay();
        }
    });
}

/* --- Virtual Keyboard Logic --- */
function initKeyboard() {
    const keyboardContainer = document.getElementById('virtual-keyboard');
    const usernameInput = document.getElementById('username');
    // Basic set of chars
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ".split('');

    function renderKeyboard() {
        keyboardContainer.innerHTML = '';
        // Shuffle chars
        const shuffled = [...chars].sort(() => Math.random() - 0.5);

        shuffled.forEach(char => {
            const key = document.createElement('div');
            key.className = 'key';
            key.textContent = char === ' ' ? 'SPACE' : char;
            key.addEventListener('click', () => {
                usernameInput.value += char;
                renderKeyboard(); // Shuffle again after every click!
            });
            keyboardContainer.appendChild(key);
        });
    }

    renderKeyboard();
}

/* --- Date of Birth Logic --- */
function initDob() {
    const daySelect = document.getElementById('dob-day');
    const monthSelect = document.getElementById('dob-month');
    const yearSelect = document.getElementById('dob-year');

    // Days in Roman Numerals
    const romanDays = [
        "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
        "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
        "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX", "XXXI"
    ];
    romanDays.forEach((day, index) => {
        const opt = document.createElement('option');
        opt.value = index + 1;
        opt.textContent = day;
        daySelect.appendChild(opt);
    });

    // Months in Alphabetical Order
    const months = [
        "Août", "Avril", "Décembre", "Février", "Janvier", "Juillet",
        "Juin", "Mai", "Mars", "Novembre", "Octobre", "Septembre"
    ];
    months.forEach(month => {
        const opt = document.createElement('option');
        opt.value = month;
        opt.textContent = month;
        monthSelect.appendChild(opt);
    });

    // Years unsorted
    const currentYear = new Date().getFullYear();
    let years = [];
    for (let i = 1900; i <= currentYear; i++) {
        years.push(i);
    }
    // Shuffle years
    years.sort(() => Math.random() - 0.5);

    years.forEach(year => {
        const opt = document.createElement('option');
        opt.value = year;
        opt.textContent = year;
        yearSelect.appendChild(opt);
    });
}

/* --- Map/Address Logic --- */
function initMap() {
    const mapImg = document.getElementById('world-map');
    const latDisplay = document.getElementById('lat-display');
    const lonDisplay = document.getElementById('lon-display');

    mapImg.addEventListener('click', (e) => {
        const rect = mapImg.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate percentage position on the image
        const xPercent = x / rect.width;
        const yPercent = y / rect.height;

        // Convert to latitude/longitude
        // Longitude: -180 to 180 (left to right)
        // Latitude: 90 to -90 (top to bottom)
        const longitude = (xPercent * 360) - 180;
        const latitude = 90 - (yPercent * 180);

        // Display with excessive precision (10 decimal places for maximum annoyance)
        latDisplay.textContent = latitude.toFixed(10) + '°';
        lonDisplay.textContent = longitude.toFixed(10) + '°';
    });
}

/* --- Password Logic --- */
function initPassword() {
    const pwdInput = document.getElementById('password');
    const feedback = document.getElementById('password-feedback');
    const reqLength = document.getElementById('req-length');
    const reqEmoji = document.getElementById('req-emoji');
    const reqPrime = document.getElementById('req-prime');
    const reqMinute = document.getElementById('req-minute');
    const reqNoE = document.getElementById('req-no-e');
    const reqCyrillic = document.getElementById('req-cyrillic');
    const reqSum25 = document.getElementById('req-sum25');
    const reqPassword = document.getElementById('req-password');
    const reqNo01 = document.getElementById('req-no-01');
    const req2Upper = document.getElementById('req-2upper');

    pwdInput.addEventListener('input', () => {
        const val = pwdInput.value;

        // Check Length
        if (val.length === 17) {
            reqLength.classList.add('valid');
            reqLength.classList.remove('invalid');
        } else {
            reqLength.classList.remove('valid');
            reqLength.classList.add('invalid');
        }

        // Check Emoji
        const emojiRegex = /(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/;
        if (emojiRegex.test(val)) {
            reqEmoji.classList.add('valid');
            reqEmoji.classList.remove('invalid');
        } else {
            reqEmoji.classList.remove('valid');
            reqEmoji.classList.add('invalid');
        }

        // Check Prime Digit (2, 3, 5, 7)
        if (/[2357]/.test(val)) {
            reqPrime.classList.add('valid');
            reqPrime.classList.remove('invalid');
        } else {
            reqPrime.classList.remove('valid');
            reqPrime.classList.add('invalid');
        }

        // Check Current Minute
        const currentMinute = new Date().getMinutes().toString().padStart(2, '0');
        if (val.includes(currentMinute)) {
            reqMinute.classList.add('valid');
            reqMinute.classList.remove('invalid');
        } else {
            reqMinute.classList.remove('valid');
            reqMinute.classList.add('invalid');
        }

        // Check No 'e' (case insensitive)
        if (!/e/i.test(val)) {
            reqNoE.classList.add('valid');
            reqNoE.classList.remove('invalid');
        } else {
            reqNoE.classList.remove('valid');
            reqNoE.classList.add('invalid');
        }

        // Check Cyrillic
        if (/[\u0400-\u04FF]/.test(val)) {
            reqCyrillic.classList.add('valid');
            reqCyrillic.classList.remove('invalid');
        } else {
            reqCyrillic.classList.remove('valid');
            reqCyrillic.classList.add('invalid');
        }

        // Check Sum of Digits = 25
        const digits = val.match(/\d/g);
        let sum = 0;
        if (digits) {
            sum = digits.reduce((a, b) => parseInt(a) + parseInt(b), 0);
        }
        if (sum === 25) {
            reqSum25.classList.add('valid');
            reqSum25.classList.remove('invalid');
        } else {
            reqSum25.classList.remove('valid');
            reqSum25.classList.add('invalid');
        }

        // Check "password" word
        if (/password/i.test(val)) {
            reqPassword.classList.add('valid');
            reqPassword.classList.remove('invalid');
        } else {
            reqPassword.classList.remove('valid');
            reqPassword.classList.add('invalid');
        }

        // Check No '0' or '1'
        if (!/[01]/.test(val)) {
            reqNo01.classList.add('valid');
            reqNo01.classList.remove('invalid');
        } else {
            reqNo01.classList.remove('valid');
            reqNo01.classList.add('invalid');
        }

        // Check Exactly 2 Uppercase
        const uppercaseCount = (val.match(/[A-Z]/g) || []).length;
        if (uppercaseCount === 2) {
            req2Upper.classList.add('valid');
            req2Upper.classList.remove('invalid');
        } else {
            req2Upper.classList.remove('valid');
            req2Upper.classList.add('invalid');
        }

        // Feedback
        const insults = ["Nul", "Bof", "Toujours pas", "Presque (non)", "C'est une blague ?", "Ma grand-mère fait mieux"];
        feedback.textContent = "Force : " + insults[Math.floor(Math.random() * insults.length)];
    });
}

/* --- Checkbox Cascade Logic --- */
function initCheckboxCascade() {
    const container = document.getElementById('checkbox-container');
    let currentStep = 0;
    let lastCheckTime = 0;

    const cascadeMessages = [
        "J'ai lu les termes d'utilisation",
        "Non vraiment, je les ai VRAIMENT lus",
        "Sérieusement, vous les avez lus ?",
        "Vous êtes sûr(e) ? Ils font 847 pages...",
        "OK, on vous croit (pas vraiment)",
        "⚠️ ATTENTION : Si vous cliquez trop vite, tout sera supprimé ! (attendez 5 secondes et c'est good)"
    ];

    const quizQuestions = [
        {
            question: "Quelle est la couleur du cheval blanc d'Henri IV ?",
            answers: ["Noir", "Blanc", "Rouge", "Vert"],
            correct: 1
        },
        {
            question: "Combien font 2 + 2 ?",
            answers: ["3", "4", "5", "22"],
            correct: 1
        },
        {
            question: "Quel est le meilleur mot de passe ?",
            answers: ["123456", "password", "MotDePasseComplexe2025Дж😀", "admin"],
            correct: 2
        },
        {
            question: "En quelle année a été créé le premier ordinateur ENIAC ?",
            answers: ["1936", "1942", "1946", "1951"],
            correct: 2
        }
    ];

    let currentQuizIndex = 0;

    function resetAllFields() {
        // Reset phone
        document.getElementById('phone').value = "";
        document.getElementById('phone-decimal').textContent = "Numéro actuel : 0";

        // Reset username
        document.getElementById('username').value = "";

        // Reset password
        document.getElementById('password').value = "";

        // Reset DOB
        document.getElementById('dob-day').selectedIndex = 0;
        document.getElementById('dob-month').selectedIndex = 0;
        document.getElementById('dob-year').selectedIndex = 0;

        alert("💥 TROP VITE ! Tout a été supprimé. Recommencez depuis le début.");
    }

    function restartCascade() {
        currentStep = 0;
        currentQuizIndex = 0;
        lastCheckTime = 0;
        container.innerHTML = '';
        showNextCheckbox();
    }

    function showNextCheckbox() {
        if (currentStep < cascadeMessages.length) {
            const checkboxDiv = document.createElement('div');
            checkboxDiv.style.marginBottom = '10px';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `cascade-${currentStep}`;

            const label = document.createElement('label');
            label.htmlFor = `cascade-${currentStep}`;
            label.textContent = ' ' + cascadeMessages[currentStep];
            label.style.marginLeft = '5px';

            checkboxDiv.appendChild(checkbox);
            checkboxDiv.appendChild(label);
            container.appendChild(checkboxDiv);

            checkbox.addEventListener('change', (e) => {
                if (e.target.checked) {
                    // Speed trap on checkbox 5 (index 5)
                    if (currentStep === 5) {
                        const now = Date.now();
                        const timeSinceLastCheck = now - lastCheckTime;

                        if (timeSinceLastCheck < 3000 && lastCheckTime !== 0) {
                            // Too fast! Reset everything
                            e.target.checked = false;
                            resetAllFields();
                            restartCascade();
                            return;
                        } else {
                            // Good, they waited
                            label.textContent = ' ✅ Bien joué, vous êtes patient(e) !';
                            label.style.color = 'green';
                        }
                    }

                    lastCheckTime = Date.now();
                    currentStep++;

                    // After cascade, show quiz
                    if (currentStep === cascadeMessages.length) {
                        showQuiz();
                    } else {
                        showNextCheckbox();
                    }
                }
            });
        }
    }

    function showQuiz() {
        if (currentQuizIndex < quizQuestions.length) {
            const quiz = quizQuestions[currentQuizIndex];

            const quizDiv = document.createElement('div');
            quizDiv.style.marginTop = '20px';
            quizDiv.style.padding = '10px';
            quizDiv.style.border = '2px solid orange';
            quizDiv.style.borderRadius = '5px';

            const questionLabel = document.createElement('div');
            questionLabel.textContent = `Question ${currentQuizIndex + 1}: ${quiz.question}`;
            questionLabel.style.fontWeight = 'bold';
            questionLabel.style.marginBottom = '10px';
            quizDiv.appendChild(questionLabel);

            quiz.answers.forEach((answer, index) => {
                const answerDiv = document.createElement('div');
                answerDiv.style.marginBottom = '5px';

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.id = `quiz-${currentQuizIndex}-${index}`;
                checkbox.name = `quiz-${currentQuizIndex}`;

                const label = document.createElement('label');
                label.htmlFor = `quiz-${currentQuizIndex}-${index}`;
                label.textContent = ' ' + answer;
                label.style.marginLeft = '5px';

                answerDiv.appendChild(checkbox);
                answerDiv.appendChild(label);
                quizDiv.appendChild(answerDiv);

                checkbox.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        // Uncheck all other checkboxes in this question
                        document.querySelectorAll(`input[name="quiz-${currentQuizIndex}"]`).forEach(cb => {
                            if (cb !== e.target) cb.checked = false;
                        });

                        if (index === quiz.correct) {
                            // Correct answer!
                            label.textContent = ' ✅ ' + answer;
                            label.style.color = 'green';

                            setTimeout(() => {
                                quizDiv.remove();
                                currentQuizIndex++;
                                showQuiz();
                            }, 1000);
                        } else {
                            // Wrong answer!
                            label.textContent = ' ❌ ' + answer + ' - MAUVAISE RÉPONSE !';
                            label.style.color = 'red';

                            setTimeout(() => {
                                alert("Mauvaise réponse ! Recommencez depuis le début.");
                                restartCascade();
                            }, 1500);
                        }
                    }
                });
            });

            container.appendChild(quizDiv);
        } else {
            // Quiz completed! Show final checkbox
            showFinalCheckbox();
        }
    }

    function showFinalCheckbox() {
        const finalDiv = document.createElement('div');
        finalDiv.style.marginTop = '20px';
        finalDiv.style.padding = '15px';
        finalDiv.style.border = '3px solid green';
        finalDiv.style.borderRadius = '5px';
        finalDiv.style.backgroundColor = '#e8f5e9';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = 'final-checkbox';

        const label = document.createElement('label');
        label.htmlFor = 'final-checkbox';
        label.textContent = ' 🎉 Je certifie avoir tout lu et répondu correctement (enfin !)';
        label.style.marginLeft = '5px';
        label.style.fontWeight = 'bold';

        finalDiv.appendChild(checkbox);
        finalDiv.appendChild(label);
        container.appendChild(finalDiv);
    }

    // Start the cascade
    showNextCheckbox();
}

/* --- Submit Button Logic --- */
function initSubmit() {
    const btn = document.getElementById('submit-btn');
    let hoverCount = 0;

    btn.addEventListener('mouseover', () => {
        if (hoverCount < 10) {
            const x = Math.random() * 300 - 150; // -150 to 150
            const y = Math.random() * 100 - 50;  // -50 to 50
            btn.style.transform = `translate(${x}px, ${y}px)`;
            hoverCount++;
        } else if (hoverCount === 10) {
            btn.textContent = "C'est bon, j'arrête de bouger";
            btn.style.transform = "translate(0,0)";
            hoverCount++;
        }
    });

    btn.addEventListener('click', (e) => {
        e.preventDefault();
        alert("Félicitations ! Vous avez perdu votre temps. Le formulaire a été envoyé dans le néant.");
        location.reload();
    });
}