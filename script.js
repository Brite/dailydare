document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().slice(0, 10);
    
    // Kezdeti adatok (LocalStorage-ból vagy alapértelmezett)
    let sampleChallenge = {
        id: `${today}-bike-1`,
        title: 'A mai kihívás: Biciklizz le 1 km-t!',
        description: 'Pattanj nyeregbe és tekerj 1 kilométert a városban vagy a parkban. Friss levegő és energiabomba vár!',
        targetKm: 1.0,
        rewardForints: 150,
        createdDate: today,
    };
    
    let balance = parseFloat(localStorage.getItem('dailyDareBalance')) || 0;
    let coveredKm = parseFloat(localStorage.getItem('dailyDareCoveredKm')) || 0;
    let isTracking = localStorage.getItem('dailyDareIsTracking') === 'true';
    let challengeCompletedToday = localStorage.getItem('dailyDareChallengeId') === sampleChallenge.id && localStorage.getItem('dailyDareCompleted') === 'true';

    // UI elemek referenciái
    const balanceText = document.getElementById('balance');
    const challengeTitle = document.getElementById('challenge-title');
    const challengeDescription = document.getElementById('challenge-description');
    const rewardAmount = document.getElementById('reward-amount');
    const progressRingFg = document.querySelector('.progress-ring-fg');
    const progressValue = document.getElementById('progress-value');
    const progressText = document.getElementById('progress-text');
    const startButton = document.getElementById('startButton');
    const claimButton = document.getElementById('claimButton');
    const simulateButton = document.getElementById('simulateButton');
    const resetButton = document.getElementById('resetButton');

    const radius = 50;
    const circumference = 2 * Math.PI * radius;

    // UI frissítése funkció
    function updateUI() {
        balanceText.textContent = `${balance.toFixed(0)} Ft`;
        challengeTitle.textContent = sampleChallenge.title;
        challengeDescription.textContent = sampleChallenge.description;
        rewardAmount.textContent = `${sampleChallenge.rewardForints} Ft`;
        
        const progressRatio = Math.min(1, coveredKm / sampleChallenge.targetKm);
        const strokeDashoffset = circumference - (progressRatio * circumference);
        progressRingFg.style.strokeDasharray = `${circumference} ${circumference}`;
        progressRingFg.style.strokeDashoffset = strokeDashoffset;
        progressValue.textContent = `${(progressRatio * 100).toFixed(0)}%`;
        progressText.textContent = `${coveredKm.toFixed(2)} / ${sampleChallenge.targetKm.toFixed(2)} km`;

        // Gombok állapota
        if (challengeCompletedToday) {
            startButton.textContent = 'Teljesítve ma!';
            startButton.disabled = true;
            claimButton.textContent = 'Befejezve (Jutalom Kifizetve)';
            claimButton.disabled = true;
            simulateButton.disabled = true;
        } else if (isTracking) {
            startButton.textContent = 'Mozgásban...';
            startButton.disabled = true;
            simulateButton.disabled = false;
            claimButton.disabled = progressRatio < 1;
        } else {
            startButton.textContent = 'Kezdd el most!';
            startButton.disabled = false;
            simulateButton.disabled = true; // Szimuláció csak trackelés közben
            claimButton.disabled = true;
        }
        localStorage.setItem('dailyDareCoveredKm', coveredKm);
        localStorage.setItem('dailyDareIsTracking', isTracking);
    }

    // Gomb események
    startButton.addEventListener('click', () => {
        if (!challengeCompletedToday) {
            isTracking = true;
            updateUI();
        }
    });

    claimButton.addEventListener('click', () => {
        if (coveredKm >= sampleChallenge.targetKm && !challengeCompletedToday) {
            balance += sampleChallenge.rewardForints;
            challengeCompletedToday = true;
            isTracking = false; // Befejezés után állítsuk le a trackinget
            
            localStorage.setItem('dailyDareBalance', balance);
            localStorage.setItem('dailyDareCompleted', 'true');
            localStorage.setItem('dailyDareChallengeId', sampleChallenge.id); // Tároljuk az azonosítót
            
            updateUI();
            alert(`Gratulálunk! Sikeresen teljesítetted a kihívást és kaptál ${sampleChallenge.rewardForints} Ft-ot!`);
        }
    });

    simulateButton.addEventListener('click', () => {
        if (isTracking && !challengeCompletedToday) {
            coveredKm += 0.1;
            updateUI();
        }
    });

    resetButton.addEventListener('click', () => {
        if (confirm('Biztosan visszaállítod az összes DailyDare adatot?')) {
            localStorage.clear();
            balance = 0;
            coveredKm = 0;
            isTracking = false;
            challengeCompletedToday = false;
            updateUI();
            alert('Minden DailyDare adat visszaállítva!');
        }
    });

    // Kezdeti állapot ellenőrzése és frissítése
    // Ha új nap van, vagy a kihívás ID más, reseteljük a napi állapotot
    if (localStorage.getItem('dailyDareChallengeId') !== sampleChallenge.id) {
        // Ha új a kihívás, akkor reseteljük a napi állapotot, de a balance marad
        localStorage.setItem('dailyDareChallengeId', sampleChallenge.id);
        localStorage.setItem('dailyDareCompleted', 'false');
        localStorage.setItem('dailyDareCoveredKm', '0');
        localStorage.setItem('dailyDareIsTracking', 'false');
        coveredKm = 0;
        isTracking = false;
        challengeCompletedToday = false;
    }

    updateUI();
});