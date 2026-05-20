let startKcal = 2725;
let startCarbs = 341;
let startProtein = 136;
let startFat = 76;

// [통합] 대학생 라이프 밸런스 운동 데이터베이스 (총 2개 카테고리, 14종 스펙)
const exerciseDB = {
    // 1. 주중 일상 및 알바 루틴
    stairs:     { carbs: 20, protein: 2, fat: 4  },
    walk:       { carbs: 22, protein: 2, fat: 6  },
    standing:   { carbs: 12, protein: 1, fat: 4  },
    cafe:       { carbs: 45, protein: 4, fat: 12 },
    clean:      { carbs: 30, protein: 3, fat: 8  },
    fidgeting:  { carbs: 25, protein: 3, fat: 2  }, // 시험공부
    stretching: { carbs: 8,  protein: 0, fat: 2  },

    // 2. 공강 및 쉬는 날 본격 운동 루틴
    weights:    { carbs: 80, protein: 15, fat: 10 }, // 헬스장 1시간
    running:    { carbs: 55, protein: 5, fat: 15 }, // 러닝 30분
    soccer:     { carbs: 85, protein: 10, fat: 20 }, // 축구/풋살 1시간
    cycle:      { carbs: 45, protein: 4, fat: 12 }, // 라이딩 40분
    jumprope:   { carbs: 40, protein: 3, fat: 8  }, // 줄넘기 1000개
    pushup:     { carbs: 30, protein: 6, fat: 4  },
    squat:      { carbs: 25, protein: 4, fat: 3  }
};

window.onload = function() {
    displayCurrentDate(); 
    loadSavedData();      
    updateTotal();
};

function displayCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
    const day = weekDays[now.getDay()];
    document.getElementById('today-date').innerText = `${year}년 ${month}월 ${date}일 (${day}) 오늘의 퀘스트 🚀`;
}

function setupPersonalBMR() {
    const gender = document.getElementById('profile-gender').value;
    const height = parseFloat(document.getElementById('profile-height').value) || 180;
    const weight = parseFloat(document.getElementById('profile-weight').value) || 70;
    const age = parseFloat(document.getElementById('profile-age').value) || 20;

    let bmr = (gender === 'male')
        ? 66.47 + (13.75 * weight) + (5 * height) - (6.76 * age)
        : 655.1 + (9.56 * weight) + (1.85 * height) - (4.68 * age);

    bmr = Math.round(bmr);
    startKcal = Math.round(bmr * 1.5); 
    startCarbs = Math.round((startKcal * 0.5) / 4);
    startProtein = Math.round((startKcal * 0.2) / 4);
    startFat = Math.round((startKcal * 0.3) / 9);

    document.getElementById('target-kcal-display').innerText = startKcal.toLocaleString() + " kcal";
    document.getElementById('bmr-hint').innerText = `(기초대사량: ${bmr.toLocaleString()}kcal)`;

    resetAllInputs();
    saveProfileToStorage(gender, height, weight, age); 
    updateTotal();
}

function resetAllInputs() {
    document.getElementById('daily-carbs').value = 0;
    document.getElementById('daily-protein').value = 0;
    document.getElementById('daily-fat').value = 0;
    document.getElementById('workout-carbs').value = 0;
    document.getElementById('workout-protein').value = 0;
    document.getElementById('workout-fat').value = 0;
}

function burnNutrients(type, exerciseKey) {
    const exeData = exerciseDB[exerciseKey];
    if (!exeData) return;

    const carbsInput = document.getElementById(`${type}-carbs`);
    const proteinInput = document.getElementById(`${type}-protein`);
    const fatInput = document.getElementById(`${type}-fat`);

    carbsInput.value = (parseInt(carbsInput.value) || 0) + exeData.carbs;
    proteinInput.value = (parseInt(proteinInput.value) || 0) + exeData.protein;
    fatInput.value = (parseInt(fatInput.value) || 0) + exeData.fat;

    updateTotal();
}

function updateTotal() {
    const getValue = (id) => parseFloat(document.getElementById(id).value) || 0;

    // 2대 카테고리 수동 입력단 합산 매칭 버그 수정 완료
    const burnedCarbs = getValue('daily-carbs') + getValue('workout-carbs');
    const burnedProtein = getValue('daily-protein') + getValue('workout-protein');
    const burnedFat = getValue('daily-fat') + getValue('workout-fat');

    const remainCarbs = Math.max(startCarbs - burnedCarbs, 0);
    const remainProtein = Math.max(startProtein - burnedProtein, 0);
    const remainFat = Math.max(startFat - burnedFat, 0);

    const remainKcal = (remainCarbs * 4) + (remainProtein * 4) + (remainFat * 9);

    document.getElementById('current-kcal').innerText = remainKcal.toLocaleString() + " kcal";
    document.getElementById('carbs-ratio').innerText = `${remainCarbs}g / ${startCarbs}g`;
    document.getElementById('protein-ratio').innerText = `${remainProtein}g / ${startProtein}g`;
    document.getElementById('fat-ratio').innerText = `${remainFat}g / ${startFat}g`;

    const carbsPct = (remainCarbs / startCarbs) * 100;
    const proteinPct = (remainProtein / startProtein) * 100;
    const fatPct = (remainFat / startFat) * 100;

    document.getElementById('carbs-bar').style.width = carbsPct + "%";
    document.getElementById('protein-bar').style.width = proteinPct + "%";
    document.getElementById('fat-bar').style.width = fatPct + "%";

    const dbCard = document.getElementById('db-card');
    const commentBox = document.getElementById('comment-box');
    const levelDisplay = document.getElementById('level-display');

    const totalBurnedKcal = startKcal - remainKcal;
    const burnProgressPercent = Math.min(Math.round((totalBurnedKcal / startKcal) * 100), 100);

    saveExerciseProgress(burnedCarbs, burnedProtein, burnedFat);

    if (remainKcal === 0) {
        dbCard.classList.add('burned-out');
        levelDisplay.innerText = "치명적인 갓생러 ⚔️ (100%)";
        commentBox.style.background = "#2ed573";
        commentBox.innerHTML = `🎉 완벽 연소 성공! 오늘의 권장 칼로리를 전부 다 소모했습니다. 완벽한 갓생 인증 완료!<br><button class="calc-btn" style="margin-top:8px; width:auto; padding:5px 15px;" onclick="copyShareText('치명적인 갓생러 ⚔️')">내 기록 복사해서 공유하기 📋</button>`;
    } else {
        dbCard.classList.remove('burned-out');

        if (burnProgressPercent >= 80) {
            levelDisplay.innerText = "근성장 폭발 💪 (80%)";
            commentBox.style.background = "#05c46b";
            commentBox.innerHTML = `🔥 소모율 ${burnProgressPercent}% 돌파! 지친 하루 피로를 이겨내고 갓생러의 경지에 다다르고 있습니다.<br><button class="calc-btn" style="margin-top:8px; width:auto; padding:4px 12px; background:#1a1c23;" onclick="copyShareText('근성장 폭발 💪')">중간 기록 공유 📋</button>`;
        } else if (burnProgressPercent >= 60) {
            levelDisplay.innerText = "에너지 드라이브 ☕ (60%)";
            commentBox.style.background = "#3880ff";
            commentBox.innerHTML = `🏃‍♂️ 현재 ${burnProgressPercent}% 버닝 중! 일상 소모와 운동 루틴이 겹쳐 체지방 연소 가속도가 붙었습니다.`;
        } else if (burnProgressPercent >= 40) {
            levelDisplay.innerText = "칼로리 브레이커 ⚡ (40%)";
            commentBox.style.background = "#575fcf";
            commentBox.innerHTML = `⏰ 소모율 ${burnProgressPercent}% 달성! 공강 날 운동이나 주중 틈새 소모 활동이 균형 있게 결합되는 중입니다.`;
        } else if (burnProgressPercent >= 20) {
            levelDisplay.innerText = "시동 켜진 엔진 🏃‍♂️ (20%)";
            commentBox.style.background = "#ff5e57";
            commentBox.innerHTML = `🔋 스타트 가동 (${burnProgressPercent}%)! 가벼운 등하교길 활동이나 틈새 스트레칭으로 리듬을 찾고 있습니다.`;
        } else {
            levelDisplay.innerText = "체력 보존 중 🛌 (0%)";
            commentBox.style.background = "#ff9f43";
            commentBox.innerHTML = "💤 체력을 아끼는 중이군요! 무리하지 않는 선에서 가벼운 일상 칩 버튼을 클릭해 퀘스트를 수행하세요.";
        }
    }
}

function saveProfileToStorage(gender, height, weight, age) {
    localStorage.setItem('cal_burner_gender', gender);
    localStorage.setItem('cal_burner_height', height);
    localStorage.setItem('cal_burner_weight', weight);
    localStorage.setItem('cal_burner_age', age);
}

function saveExerciseProgress(carbs, protein, fat) {
    localStorage.setItem('cal_burner_burned_carbs', carbs);
    localStorage.setItem('cal_burner_burned_protein', protein);
    localStorage.setItem('cal_burner_burned_fat', fat);
}

function loadSavedData() {
    if (localStorage.getItem('cal_burner_height')) {
        document.getElementById('profile-gender').value = localStorage.getItem('cal_burner_gender');
        document.getElementById('profile-height').value = localStorage.getItem('cal_burner_height');
        document.getElementById('profile-weight').value = localStorage.getItem('cal_burner_weight');
        document.getElementById('profile-age').value = localStorage.getItem('cal_burner_age');
        
        const gender = localStorage.getItem('cal_burner_gender');
        const height = parseFloat(localStorage.getItem('cal_burner_height'));
        const weight = parseFloat(localStorage.getItem('cal_burner_weight'));
        const age = parseFloat(localStorage.getItem('cal_burner_age'));
        
        let bmr = (gender === 'male') 
            ? 66.47 + (13.75 * weight) + (5 * height) - (6.76 * age)
            : 655.1 + (9.56 * weight) + (1.85 * height) - (4.68 * age);
            
        bmr = Math.round(bmr);
        startKcal = Math.round(bmr * 1.5);
        startCarbs = Math.round((startKcal * 0.5) / 4);
        startProtein = Math.round((startKcal * 0.2) / 4);
        startFat = Math.round((startKcal * 0.3) / 9);

        document.getElementById('target-kcal-display').innerText = startKcal.toLocaleString() + " kcal";
        document.getElementById('bmr-hint').innerText = `(기초대사량: ${bmr.toLocaleString()}kcal)`;

        document.getElementById('daily-carbs').value = localStorage.getItem('cal_burner_burned_carbs') || 0;
        document.getElementById('daily-protein').value = localStorage.getItem('cal_burner_burned_protein') || 0;
        document.getElementById('daily-fat').value = localStorage.getItem('cal_burner_burned_fat') || 0;
    }
}

function copyShareText(titleName) {
    const shareMsg = `🔥 [칼로리 버너] 오늘 하루 탄단지 연소 인증!\n🎯 최종 달성 등급: ${shareMsg}\n🔋 남은 칼로리: ${document.getElementById('current-kcal').innerText}\n🧬 대학생 맞춤형 갓생 앱에서 오늘 나의 대사량을 완벽 제어했습니다!`;
    navigator.clipboard.writeText(shareMsg).then(() => {
        alert("인증 문구가 클립보드에 복사되었습니다! 에타나 단톡방에 자랑해 보세요. 👍");
    }).catch(err => {
        console.error("복사 실패: ", err);
    });
}