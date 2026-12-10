// =====================================
// IELTS COMMAND CENTER
// APP.JS — CLEAN COMPLETE VERSION
// =====================================


// =====================================
// TIMER
// =====================================

let timeLeft = 50 * 60;
let timerInterval = null;
let isRunning = false;


// =====================================
// TOTAL STUDY TIME
// =====================================

let totalStudySeconds =
    parseInt(localStorage.getItem("totalStudySeconds")) || 0;


function updateStudyTimeDisplay() {

    const element =
        document.getElementById("totalStudyTime");

    if (!element) return;

    const hours =
        Math.floor(totalStudySeconds / 3600);

    const minutes =
        Math.floor((totalStudySeconds % 3600) / 60);

    element.textContent =
        hours + "h " + minutes + "m";
}


function saveStudyTime() {

    localStorage.setItem(
        "totalStudySeconds",
        totalStudySeconds
    );

}


// =====================================
// TIMER DISPLAY
// =====================================

function updateDisplay() {

    const timerDisplay =
        document.getElementById("timer");

    if (!timerDisplay) return;

    const minutes =
        Math.floor(timeLeft / 60);

    const seconds =
        timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");

}


// =====================================
// START TIMER
// =====================================

function startTimer() {

    if (isRunning) return;

    isRunning = true;

    saveStudyDay();
    updateStudyStreak();

    timerInterval = setInterval(function () {

        if (timeLeft > 0) {

            timeLeft--;

            totalStudySeconds++;

            updateDisplay();
            updateStudyTimeDisplay();
            saveStudyTime();

        } else {

            clearInterval(timerInterval);

            isRunning = false;

            alert(
                "Study session finished! Take a short break."
            );

        }

    }, 1000);

}


// =====================================
// PAUSE TIMER
// =====================================

function pauseTimer() {

    clearInterval(timerInterval);

    isRunning = false;

}


// =====================================
// RESET TIMER
// =====================================

function resetTimer() {

    clearInterval(timerInterval);

    isRunning = false;

    timeLeft = 50 * 60;

    updateDisplay();

}


// =====================================
// TIMER PRESETS
// =====================================

function setTimer(minutes) {

    clearInterval(timerInterval);

    isRunning = false;

    timeLeft = minutes * 60;

    updateDisplay();

}


// =====================================
// FLEXIBLE DAILY STUDY CHECKLIST
// No fixed challenge length or day navigation.
// =====================================

function getDailyChecklistKey() {
    return "ielts_daily_checklist_" + getTodayDate();
}

function loadDailyChecklist() {
    const tasks = document.querySelectorAll(".task input");
    let checked = [];

    try {
        checked = JSON.parse(localStorage.getItem(getDailyChecklistKey()) || "[]");
        if (!Array.isArray(checked)) checked = [];
    } catch (error) {
        checked = [];
    }

    tasks.forEach(function (task, index) {
        task.checked = checked[index] === true;
    });

    updateProgressBar();
}

function saveDailyChecklist() {
    const checked = Array.from(
        document.querySelectorAll(".task input")
    ).map(task => task.checked);

    localStorage.setItem(
        getDailyChecklistKey(),
        JSON.stringify(checked)
    );
}

function updateProgress() {
    saveDailyChecklist();
    updateProgressBar();
}

function updateProgressBar() {
    const tasks = document.querySelectorAll(".task input");
    if (!tasks.length) return;

    const completed = Array.from(tasks).filter(task => task.checked).length;
    const percentage = Math.round((completed / tasks.length) * 100);

    const progress = document.getElementById("progress");
    const progressText = document.getElementById("progressText");
    const overallProgress = document.getElementById("overallProgress");
    const overallProgressBar = document.getElementById("overallProgressBar");

    if (progress) progress.style.width = percentage + "%";
    if (progressText) progressText.textContent = completed + " / " + tasks.length;
    if (overallProgress) overallProgress.textContent = percentage + "%";
    if (overallProgressBar) overallProgressBar.style.width = percentage + "%";
}

// =====================================
// IELTS SCORE TRACKER
// =====================================

function calculateOverall() {

    const listening =
        parseFloat(
            document.getElementById(
                "listeningScore"
            )?.value
        );

    const reading =
        parseFloat(
            document.getElementById(
                "readingScore"
            )?.value
        );

    const writing =
        parseFloat(
            document.getElementById(
                "writingScore"
            )?.value
        );

    const speaking =
        parseFloat(
            document.getElementById(
                "speakingScore"
            )?.value
        );

    const scores = [
        listening,
        reading,
        writing,
        speaking
    ];

    const validScores =
        scores.filter(function (score) {

            return !isNaN(score);

        });

    if (validScores.length !== 4) {

        const band =
            document.getElementById("overallBand");

        const large =
            document.getElementById("overallBandLarge");

        if (band) band.textContent = "0.0";
        if (large) large.textContent = "0.0";

        return;

    }

    const average =
        (
            listening +
            reading +
            writing +
            speaking
        ) / 4;

    const overall =
        roundIELTS(average);

    const band =
        document.getElementById("overallBand");

    const large =
        document.getElementById("overallBandLarge");

    if (band) {

        band.textContent =
            overall.toFixed(1);

    }

    if (large) {

        large.textContent =
            overall.toFixed(1);

    }

    saveScores();

}


// =====================================
// IELTS ROUNDING
// =====================================

function roundIELTS(score) {

    return Math.round(score * 2) / 2;

}


// =====================================
// SAVE IELTS SCORES
// =====================================

function saveScores() {

    const scores = {

        listening:
            document.getElementById(
                "listeningScore"
            )?.value || "",

        reading:
            document.getElementById(
                "readingScore"
            )?.value || "",

        writing:
            document.getElementById(
                "writingScore"
            )?.value || "",

        speaking:
            document.getElementById(
                "speakingScore"
            )?.value || ""

    };

    localStorage.setItem(
        "ielts_scores",
        JSON.stringify(scores)
    );

}


// =====================================
// LOAD IELTS SCORES
// =====================================

function loadScores() {

    const saved =
        localStorage.getItem("ielts_scores");

    if (!saved) return;

    try {

        const scores =
            JSON.parse(saved);

        const listening =
            document.getElementById(
                "listeningScore"
            );

        const reading =
            document.getElementById(
                "readingScore"
            );

        const writing =
            document.getElementById(
                "writingScore"
            );

        const speaking =
            document.getElementById(
                "speakingScore"
            );

        if (listening)
            listening.value =
                scores.listening || "";

        if (reading)
            reading.value =
                scores.reading || "";

        if (writing)
            writing.value =
                scores.writing || "";

        if (speaking)
            speaking.value =
                scores.speaking || "";

        calculateOverall();

    } catch (error) {

        console.log(
            "Score data error:",
            error
        );

    }

}


// =====================================
// STUDY STREAK
// =====================================

function getTodayDate() {

    const today = new Date();

    const year =
        today.getFullYear();

    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");

    const day =
        String(
            today.getDate()
        ).padStart(2, "0");

    return (
        year +
        "-" +
        month +
        "-" +
        day
    );

}


function saveStudyDay() {

    const today =
        getTodayDate();

    let studyDays = [];

    try {

        studyDays =
            JSON.parse(
                localStorage.getItem(
                    "studyDays"
                )
            ) || [];

    } catch (error) {

        studyDays = [];

    }

    if (!studyDays.includes(today)) {

        studyDays.push(today);

        localStorage.setItem(
            "studyDays",
            JSON.stringify(studyDays)
        );

    }

}


function updateStudyStreak() {

    const streakElement =
        document.getElementById(
            "studyStreak"
        );

    if (!streakElement) return;

    let studyDays = [];

    try {

        studyDays =
            JSON.parse(
                localStorage.getItem(
                    "studyDays"
                )
            ) || [];

    } catch (error) {

        studyDays = [];

    }

    if (studyDays.length === 0) {

        streakElement.textContent = "0";

        return;

    }

    studyDays.sort(function (a, b) {

        return new Date(b) -
               new Date(a);

    });

    const today =
        new Date();

    today.setHours(
        0,
        0,
        0,
        0
    );

    let streak = 0;

    for (
        let i = 0;
        i < studyDays.length;
        i++
    ) {

        const current =
            new Date(
                studyDays[i]
            );

        current.setHours(
            0,
            0,
            0,
            0
        );

        const difference =
            Math.round(
                (
                    today - current
                ) /
                (
                    1000 *
                    60 *
                    60 *
                    24
                )
            );

        if (difference === streak) {

            streak++;

        } else {

            break;

        }

    }

    streakElement.textContent =
        streak;

}


// =====================================
// MISTAKE NOTEBOOK
// =====================================

let mistakes = [];


function loadMistakes() {

    const saved =
        localStorage.getItem(
            "ielts_mistakes"
        );

    if (saved) {

        try {

            mistakes =
                JSON.parse(saved);

        } catch (error) {

            mistakes = [];

        }

    }

    displayMistakes();

}


function saveMistakes() {

    localStorage.setItem(
        "ielts_mistakes",
        JSON.stringify(mistakes)
    );

}


function addMistake() {

    const skill =
        document.getElementById(
            "mistakeSkill"
        )?.value;

    const mistake =
        document.getElementById(
            "mistakeText"
        )?.value.trim();

    const correct =
        document.getElementById(
            "correctText"
        )?.value.trim();

    if (!mistake || !correct) {

        alert(
            "Please write both the mistake and the correct version."
        );

        return;

    }

    const newMistake = {

        id: Date.now(),

        skill: skill,

        mistake: mistake,

        correct: correct,

        date:
            new Date().toLocaleDateString()

    };

    mistakes.unshift(newMistake);

    saveMistakes();

    displayMistakes();

    document.getElementById(
        "mistakeText"
    ).value = "";

    document.getElementById(
        "correctText"
    ).value = "";

}


function displayMistakes() {

    const list =
        document.getElementById(
            "mistakeList"
        );

    const count =
        document.getElementById(
            "mistakeCount"
        );

    if (!list) return;

    list.innerHTML = "";

    if (count) {

        count.textContent =
            mistakes.length +
            (
                mistakes.length === 1
                    ? " MISTAKE"
                    : " MISTAKES"
            );

    }

    if (mistakes.length === 0) {

        list.innerHTML = `
            <div class="mistake-empty">
                No mistakes recorded yet.
                Start adding your IELTS mistakes.
            </div>
        `;

        return;

    }

    mistakes.forEach(function (item) {

        const element =
            document.createElement("div");

        element.className =
            "mistake-item";

        element.innerHTML = `

            <div class="mistake-item-top">

                <span class="mistake-skill">
                    ${escapeHTML(item.skill)}
                </span>

                <span class="mistake-date">
                    ${escapeHTML(item.date)}
                </span>

            </div>

            <div class="mistake-label">
                YOUR MISTAKE
            </div>

            <div class="mistake-content">
                ${escapeHTML(item.mistake)}
            </div>

            <div class="mistake-label">
                CORRECT VERSION
            </div>

            <div class="mistake-correct">
                ${escapeHTML(item.correct)}
            </div>

            <button
                class="delete-mistake"
                onclick="deleteMistake(${item.id})"
            >
                DELETE
            </button>

        `;

        list.appendChild(element);

    });

}


function deleteMistake(id) {

    if (!confirm("Delete this mistake?")) {
        return;
    }

    mistakes =
        mistakes.filter(function (item) {

            return item.id !== id;

        });

    saveMistakes();

    displayMistakes();

}


function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// =====================================
// MISTAKE SEARCH & FILTER
// =====================================

function filterMistakes() {

    const searchInput =
        document.getElementById(
            "mistakeSearch"
        );

    const filterInput =
        document.getElementById(
            "mistakeFilter"
        );

    if (!searchInput || !filterInput) {
        return;
    }

    const search =
        searchInput.value
            .toLowerCase()
            .trim();

    const skill =
        filterInput.value;

    const filtered =
        mistakes.filter(function (item) {

            const matchesSearch =
                item.mistake
                    .toLowerCase()
                    .includes(search) ||
                item.correct
                    .toLowerCase()
                    .includes(search);

            const matchesSkill =
                skill === "All" ||
                item.skill === skill;

            return (
                matchesSearch &&
                matchesSkill
            );

        });

    displayFilteredMistakes(filtered);

}


function displayFilteredMistakes(filteredMistakes) {

    const list =
        document.getElementById(
            "mistakeList"
        );

    if (!list) return;

    list.innerHTML = "";

    if (filteredMistakes.length === 0) {

        list.innerHTML = `
            <div class="mistake-empty">
                No matching mistakes found.
            </div>
        `;

        return;

    }

    filteredMistakes.forEach(function (item) {

        const element =
            document.createElement("div");

        element.className =
            "mistake-item";

        element.innerHTML = `

            <div class="mistake-item-top">

                <span class="mistake-skill">
                    ${escapeHTML(item.skill)}
                </span>

                <span class="mistake-date">
                    ${escapeHTML(item.date)}
                </span>

            </div>

            <div class="mistake-label">
                YOUR MISTAKE
            </div>

            <div class="mistake-content">
                ${escapeHTML(item.mistake)}
            </div>

            <div class="mistake-label">
                CORRECT VERSION
            </div>

            <div class="mistake-correct">
                ${escapeHTML(item.correct)}
            </div>

            <button
                class="delete-mistake"
                onclick="deleteMistake(${item.id})"
            >
                DELETE
            </button>

        `;

        list.appendChild(element);

    });

}


// =====================================
// IELTS SCORE HISTORY
// =====================================

let scoreHistory = [];


function loadScoreHistory() {

    const saved =
        localStorage.getItem(
            "ielts_score_history"
        );

    if (saved) {

        try {

            scoreHistory =
                JSON.parse(saved);

        } catch (error) {

            scoreHistory = [];

        }

    }

    displayScoreHistory();

}


function saveScoreHistory() {

    const listening =
        parseFloat(
            document.getElementById(
                "historyListening"
            )?.value
        );

    const reading =
        parseFloat(
            document.getElementById(
                "historyReading"
            )?.value
        );

    const writing =
        parseFloat(
            document.getElementById(
                "historyWriting"
            )?.value
        );

    const speaking =
        parseFloat(
            document.getElementById(
                "historySpeaking"
            )?.value
        );

    const scores = [
        listening,
        reading,
        writing,
        speaking
    ];

    if (
        scores.some(function (score) {
            return isNaN(score);
        })
    ) {

        alert(
            "Please enter all four IELTS scores."
        );

        return;

    }

    const overall =
        roundIELTS(
            (
                listening +
                reading +
                writing +
                speaking
            ) / 4
        );

    const newResult = {

        id: Date.now(),

        date: getTodayDate(),

        listening: listening,

        reading: reading,

        writing: writing,

        speaking: speaking,

        overall: overall

    };

    scoreHistory.unshift(newResult);

    localStorage.setItem(
        "ielts_score_history",
        JSON.stringify(scoreHistory)
    );

    clearHistoryInputs();

    refreshPerformance();

}


function clearHistoryInputs() {

    const ids = [
        "historyListening",
        "historyReading",
        "historyWriting",
        "historySpeaking"
    ];

    ids.forEach(function (id) {

        const input =
            document.getElementById(id);

        if (input) {

            input.value = "";

        }

    });

}


function displayScoreHistory() {

    const list =
        document.getElementById(
            "scoreHistoryList"
        );

    const count =
        document.getElementById(
            "historyCount"
        );

    if (!list) return;

    list.innerHTML = "";

    if (count) {

        count.textContent =
            scoreHistory.length +
            (
                scoreHistory.length === 1
                    ? " TEST"
                    : " TESTS"
            );

    }

    if (scoreHistory.length === 0) {

        list.innerHTML = `
            <div class="history-empty">
                No test results recorded yet.
            </div>
        `;

        return;

    }

    scoreHistory.forEach(function (result) {

        const item =
            document.createElement("div");

        item.className =
            "history-item";

        item.innerHTML = `

            <div class="history-date">
                ${escapeHTML(result.date)}
            </div>

            <div class="history-score">
                <span>L</span>
                ${Number(result.listening).toFixed(1)}
            </div>

            <div class="history-score">
                <span>R</span>
                ${Number(result.reading).toFixed(1)}
            </div>

            <div class="history-score">
                <span>W</span>
                ${Number(result.writing).toFixed(1)}
            </div>

            <div class="history-score">
                <span>S</span>
                ${Number(result.speaking).toFixed(1)}
            </div>

            <div class="history-overall">
                ${Number(result.overall).toFixed(1)}
            </div>

            <button
                class="delete-history"
                onclick="deleteScoreHistory(${result.id})"
            >
                DELETE
            </button>

        `;

        list.appendChild(item);

    });

}


function deleteScoreHistory(id) {

    if (!confirm("Delete this test result?")) {
        return;
    }

    scoreHistory =
        scoreHistory.filter(function (result) {

            return result.id !== id;

        });

    localStorage.setItem(
        "ielts_score_history",
        JSON.stringify(scoreHistory)
    );

    refreshPerformance();

}


// =====================================
// IELTS PROGRESS CHART
// =====================================

function updateScoreChart() {

    const canvas =
        document.getElementById("scoreChart");

    if (!canvas) return;

    const wrapper =
        canvas.parentElement;

    if (!wrapper) return;

    const ctx =
        canvas.getContext("2d");

    const width =
        Math.max(100, wrapper.clientWidth - 36);

    const height =
        Math.max(100, wrapper.clientHeight - 36);

    const dpr =
        window.devicePixelRatio || 1;

    canvas.width =
        width * dpr;

    canvas.height =
        height * dpr;

    canvas.style.width =
        width + "px";

    canvas.style.height =
        height + "px";

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );

    ctx.clearRect(
        0,
        0,
        width,
        height
    );

    const results =
        [...scoreHistory].reverse();

    const bestScore =
        results.length
            ? Math.max(
                ...results.map(function (item) {
                    return Number(item.overall);
                })
            )
            : 0;

    const bestElement =
        document.getElementById(
            "chartBestScore"
        );

    if (bestElement) {

        bestElement.textContent =
            "BEST: " +
            bestScore.toFixed(1);

    }

    if (results.length === 0) {

        ctx.fillStyle =
            "#4f5b73";

        ctx.font =
            "14px Arial";

        ctx.textAlign =
            "center";

        ctx.fillText(
            "Save your first IELTS test result to see your progress.",
            width / 2,
            height / 2
        );

        return;

    }

    const paddingLeft = 42;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 35;

    const chartWidth =
        width -
        paddingLeft -
        paddingRight;

    const chartHeight =
        height -
        paddingTop -
        paddingBottom;

    const minScore = 4;
    const maxScore = 9;


    // Grid

    ctx.font =
        "10px Arial";

    ctx.textAlign =
        "right";

    for (
        let score = 4;
        score <= 9;
        score++
    ) {

        const y =
            paddingTop +
            chartHeight -
            (
                (score - minScore) /
                (maxScore - minScore)
            ) *
            chartHeight;

        ctx.strokeStyle =
            "#202b40";

        ctx.lineWidth = 1;

        ctx.beginPath();

        ctx.moveTo(
            paddingLeft,
            y
        );

        ctx.lineTo(
            width - paddingRight,
            y
        );

        ctx.stroke();

        ctx.fillStyle =
            "#56627b";

        ctx.fillText(
            score.toFixed(1),
            paddingLeft - 10,
            y + 3
        );

    }


    // Points

    const points =
        results.map(function (item, index) {

            const score =
                Number(item.overall);

            const x =
                results.length === 1
                    ? paddingLeft +
                      chartWidth / 2
                    : paddingLeft +
                      (
                        index /
                        (results.length - 1)
                      ) *
                      chartWidth;

            const y =
                paddingTop +
                chartHeight -
                (
                    (score - minScore) /
                    (maxScore - minScore)
                ) *
                chartHeight;

            return {
                x: x,
                y: y,
                score: score,
                date: item.date
            };

        });


    // Line

    ctx.beginPath();

    points.forEach(function (point, index) {

        if (index === 0) {

            ctx.moveTo(
                point.x,
                point.y
            );

        } else {

            ctx.lineTo(
                point.x,
                point.y
            );

        }

    });

    ctx.strokeStyle =
        "#7181ff";

    ctx.lineWidth = 3;

    ctx.lineJoin =
        "round";

    ctx.lineCap =
        "round";

    ctx.stroke();


    // Points + labels

    points.forEach(function (point) {

        ctx.beginPath();

        ctx.arc(
            point.x,
            point.y,
            5,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            "#7181ff";

        ctx.fill();

        ctx.beginPath();

        ctx.arc(
            point.x,
            point.y,
            2,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            "#ffffff";

        ctx.fill();

        ctx.fillStyle =
            "#dce2f0";

        ctx.font =
            "bold 11px Arial";

        ctx.textAlign =
            "center";

        ctx.fillText(
            point.score.toFixed(1),
            point.x,
            point.y - 12
        );

    });


    // Dates

    ctx.fillStyle =
        "#56627b";

    ctx.font =
        "9px Arial";

    ctx.textAlign =
        "center";

    points.forEach(function (point) {

        ctx.fillText(
            point.date,
            point.x,
            height - 10
        );

    });

}


// =====================================
// PROGRESS SUMMARY
// =====================================

function updateProgressSummary() {

    const last =
        document.getElementById(
            "summaryLastScore"
        );

    const best =
        document.getElementById(
            "summaryBestScore"
        );

    const target =
        document.getElementById(
            "summaryToTarget"
        );

    const strongest =
        document.getElementById(
            "summaryStrongest"
        );

    const status =
        document.getElementById(
            "summaryStatus"
        );

    if (!last) return;

    if (scoreHistory.length === 0) {

        last.textContent = "0.0";
        best.textContent = "0.0";
        target.textContent = "7.0";
        strongest.textContent = "—";
        status.textContent =
            "START YOUR JOURNEY";

        return;

    }

    const latest =
        scoreHistory[0];

    const bestScore =
        Math.max(
            ...scoreHistory.map(function (item) {
                return Number(item.overall);
            })
        );

    const difference =
        Math.max(
            0,
            7 - Number(latest.overall)
        );

    const skills = {

        Listening:
            Number(latest.listening),

        Reading:
            Number(latest.reading),

        Writing:
            Number(latest.writing),

        Speaking:
            Number(latest.speaking)

    };

    let strongestSkill = "—";
    let strongestValue = -1;

    Object.keys(skills).forEach(function (skill) {

        if (
            skills[skill] >
            strongestValue
        ) {

            strongestValue =
                skills[skill];

            strongestSkill =
                skill;

        }

    });

    last.textContent =
        Number(latest.overall).toFixed(1);

    best.textContent =
        bestScore.toFixed(1);

    target.textContent =
        difference.toFixed(1);

    strongest.textContent =
        strongestSkill;

    if (Number(latest.overall) >= 7) {

        status.textContent =
            "TARGET REACHED";

    } else if (Number(latest.overall) >= 6.5) {

        status.textContent =
            "ALMOST THERE";

    } else if (Number(latest.overall) >= 6) {

        status.textContent =
            "GOOD PROGRESS";

    } else {

        status.textContent =
            "KEEP BUILDING";

    }

}


// =====================================
// SKILL ANALYSIS
// =====================================

function updateSkillAnalysis() {

    // New Skill Analysis inputs

    const listening =
        parseFloat(
            document.getElementById(
                "analysisListening"
            )?.value
        ) || 0;

    const reading =
        parseFloat(
            document.getElementById(
                "analysisReading"
            )?.value
        ) || 0;

    const writing =
        parseFloat(
            document.getElementById(
                "analysisWriting"
            )?.value
        ) || 0;

    const speaking =
        parseFloat(
            document.getElementById(
                "analysisSpeaking"
            )?.value
        ) || 0;


    // Progress bars

    const listeningBar =
        document.getElementById(
            "skillListeningBar"
        );

    const readingBar =
        document.getElementById(
            "skillReadingBar"
        );

    const writingBar =
        document.getElementById(
            "skillWritingBar"
        );

    const speakingBar =
        document.getElementById(
            "skillSpeakingBar"
        );


    if (listeningBar) {

        listeningBar.style.width =
            (listening / 9 * 100) + "%";

    }

    if (readingBar) {

        readingBar.style.width =
            (reading / 9 * 100) + "%";

    }

    if (writingBar) {

        writingBar.style.width =
            (writing / 9 * 100) + "%";

    }

    if (speakingBar) {

        speakingBar.style.width =
            (speaking / 9 * 100) + "%";

    }


    // Average

    const average =
        (
            listening +
            reading +
            writing +
            speaking
        ) / 4;

    const averageElement =
        document.getElementById(
            "skillAverage"
        );

    if (averageElement) {

        averageElement.textContent =
            "AVERAGE: " +
            roundIELTS(average).toFixed(1);

    }

}


// =====================================
// REFRESH ALL PERFORMANCE DATA
// =====================================

function refreshPerformance() {

    displayScoreHistory();

    updateScoreChart();

    updateProgressSummary();

}


// =====================================
// RESPONSIVE CHART
// =====================================

window.addEventListener(
    "resize",
    function () {

        updateScoreChart();

    }
);


// =====================================
// START APP
// =====================================

updateDisplay();

updateStudyTimeDisplay();

loadDailyChecklist();

loadScores();

updateStudyStreak();

loadMistakes();

loadScoreHistory();

updateSkillAnalysis();

updateScoreChart();

updateProgressSummary();
setTimeout(function () {

    const savedName = localStorage.getItem("ieltsUserName");

    if (savedName) {
        return;
    }

    const box = document.createElement("div");

    box.style.position = "fixed";
    box.style.left = "0";
    box.style.top = "0";
    box.style.width = "100%";
    box.style.height = "100%";
    box.style.background = "#070b14";
    box.style.zIndex = "999999";
    box.style.display = "flex";
    box.style.alignItems = "center";
    box.style.justifyContent = "center";

    box.innerHTML = `
        <div style="
            width:380px;
            max-width:85%;
            padding:40px 30px;
            background:#101827;
            border:1px solid #293653;
            border-radius:24px;
            text-align:center;
            box-shadow:0 25px 70px rgba(0,0,0,.5);
        ">

            <div style="
                color:#8996ff;
                font-size:10px;
                font-weight:bold;
                letter-spacing:3px;
                margin-bottom:12px;
            ">
                IELTS COMMAND CENTER
            </div>

            <h1 style="
                color:white;
                font-size:32px;
                margin:0 0 10px;
            ">
                WELCOME
            </h1>

            <p style="
                color:#7d89a8;
                font-size:13px;
                margin-bottom:25px;
            ">
                What's your name?
            </p>

            <input
                id="nameBox"
                type="text"
                placeholder="Enter your name..."
                maxlength="30"
                style="
                    width:100%;
                    box-sizing:border-box;
                    padding:15px;
                    border-radius:12px;
                    border:1px solid #293653;
                    background:#0b1220;
                    color:white;
                    outline:none;
                    text-align:center;
                    font-size:14px;
                "
            >

            <button
                id="nameButton"
                style="
                    width:100%;
                    margin-top:14px;
                    padding:15px;
                    border:0;
                    border-radius:12px;
                    background:linear-gradient(135deg,#7181ff,#9b6cff);
                    color:white;
                    font-weight:bold;
                    cursor:pointer;
                "
            >
                CONTINUE >
            </button>

        </div>
    `;

    document.body.appendChild(box);

    const input = document.getElementById("nameBox");
    const button = document.getElementById("nameButton");

    input.focus();

    function enterSite() {

        const name = input.value.trim();

        if (name === "") {
            input.focus();
            return;
        }

        localStorage.setItem("ieltsUserName", name);

        box.remove();

       const header = document.querySelector("header p");

if (header) {
    header.textContent =
        "TEMUR'S COMMAND CENTER";
}
    }

    button.onclick = enterSite;

    input.onkeydown = function(event) {

        if (event.key === "Enter") {
            enterSite();
        }

    };

}, 500);
setTimeout(function () {

    const title = document.querySelector("header h1");

    if (title) {
        title.textContent = "TEMUR'S COMMAND CENTER";
    }

}, 600);
// =========================================
// TEMUR PREMIUM HEADER
// =========================================

setTimeout(function () {

    const header = document.querySelector("header");

    if (!header) return;

    const title = header.querySelector("h1");
    const subtitle = header.querySelector("p");

    if (title) {
        title.textContent = "TEMUR'S COMMAND CENTER";
    }

    if (subtitle) {
        subtitle.textContent = "YOUR PERSONAL IELTS PREPARATION SPACE";
    }


    // PERSONAL BADGE

    const badge = document.createElement("div");

    badge.className = "temur-badge";

    badge.innerHTML = `
        <div class="temur-avatar">
            T
        </div>

        <div class="temur-info">
            <span>STUDENT</span>
            <strong>TEMUR</strong>
        </div>
    `;

    header.appendChild(badge);

}, 700);
// =========================================
// DAILY WELCOME PANEL
// =========================================

setTimeout(function () {

    const main = document.querySelector("main");
    const name = localStorage.getItem("ieltsUserName") || "STUDENT";
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "GOOD MORNING" : hour < 18 ? "GOOD AFTERNOON" : "GOOD EVENING";

    if (!main) return;

    const welcome = document.createElement("section");

    welcome.className = "welcome-panel";

    welcome.innerHTML = `
        <div>
            <p class="welcome-label">PERSONAL DASHBOARD</p>
            <h2>${greeting}, ${escapeHTML(name.toUpperCase())}</h2>
            <p class="welcome-text">
                Stay focused. Your IELTS goal is getting closer every day.
            </p>
        </div>

        <div class="welcome-target">
            <span>TARGET</span>
            <strong>IELTS 7.0</strong>
        </div>
    `;

    main.parentNode.insertBefore(welcome, main);

}, 900);
// =========================================
// PORTABLE BACKUP & RESTORE
// =========================================

function exportIELTSBackup() {
    const backup = {
        app: "IELTS Command Center",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {}
    };

    const allowedKeys = [
        "totalStudySeconds",
        "ielts_scores",
        "studyDays",
        "ielts_mistakes",
        "ielts_score_history",
        "ieltsUserName",
        "ieltsPracticeSessions"
    ];

    allowedKeys.forEach(key => {
        const value = localStorage.getItem(key);
        if (value !== null) backup.data[key] = value;
    });

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("ielts_daily_checklist_")) {
            backup.data[key] = localStorage.getItem(key);
        }
    }

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ielts-command-center-backup-" + getTodayDate() + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importIELTSBackup(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
        alert("This backup file is too large. Please select a valid IELTS backup.");
        return;
    }

    const reader = new FileReader();
    reader.onload = function () {
        try {
            const backup = JSON.parse(reader.result);
            if (backup.app !== "IELTS Command Center" || backup.version !== 1 ||
                !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) {
                throw new Error("Invalid backup format");
            }

            const allowedKeys = new Set([
                "totalStudySeconds",
                "ielts_scores",
                "studyDays",
                "ielts_mistakes",
                "ielts_score_history",
                "ieltsUserName",
                "ieltsPracticeSessions"
            ]);

            let restored = 0;
            Object.entries(backup.data).forEach(([key, value]) => {
                const allowed = allowedKeys.has(key) || key.startsWith("ielts_daily_checklist_");
                if (allowed && typeof value === "string") {
                    localStorage.setItem(key, value);
                    restored++;
                }
            });

            if (!restored) throw new Error("No IELTS data was found in this backup");
            alert("Backup restored successfully. The page will now reload.");
            window.location.reload();
        } catch (error) {
            alert("Could not restore this file. Please choose a valid IELTS Command Center backup.");
        }
    };
    reader.onerror = function () {
        alert("The backup file could not be read.");
    };
    reader.readAsText(file);
}

// =========================================
// WRITING & SPEAKING PRACTICE JOURNAL
// =========================================

function getPracticeSessions() {
    try {
        const saved = JSON.parse(localStorage.getItem("ieltsPracticeSessions") || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function savePracticeSession(skill) {
    const isWriting = skill === "Writing";
    const type = document.getElementById(isWriting ? "writingType" : "speakingPart").value;
    const prompt = document.getElementById(isWriting ? "writingPrompt" : "speakingPrompt").value.trim();
    const notes = document.getElementById(isWriting ? "writingNotes" : "speakingNotes").value.trim();
    const bandRaw = document.getElementById(isWriting ? "writingBand" : "speakingBand").value;
    const minutesRaw = document.getElementById(isWriting ? "writingMinutes" : "speakingMinutes").value;

    if (!prompt) {
        alert("Please add the question, topic or a short description first.");
        return;
    }

    const band = bandRaw === "" ? null : Number(bandRaw);
    const minutes = minutesRaw === "" ? null : Number(minutesRaw);

    if (band !== null && (!Number.isFinite(band) || band < 0 || band > 9 || band * 2 % 1 !== 0)) {
        alert("Band score must be between 0 and 9, in 0.5 increments.");
        return;
    }
    if (minutes !== null && (!Number.isFinite(minutes) || minutes < 0 || minutes > 180)) {
        alert("Please enter a valid duration between 0 and 180 minutes.");
        return;
    }

    const sessions = getPracticeSessions();
    sessions.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        skill,
        type,
        prompt,
        notes,
        band,
        minutes,
        date: getTodayDate(),
        createdAt: Date.now()
    });

    localStorage.setItem("ieltsPracticeSessions", JSON.stringify(sessions));

    ["writingPrompt", "writingBand", "writingMinutes", "writingNotes",
     "speakingPrompt", "speakingBand", "speakingMinutes", "speakingNotes"]
        .forEach(id => { const field = document.getElementById(id); if (field) field.value = ""; });

    renderPracticeSessions();
}

function renderPracticeSessions() {
    const list = document.getElementById("practiceSessionList");
    const count = document.getElementById("practiceCount");
    if (!list) return;

    const filter = document.getElementById("practiceFilter")?.value || "All";
    const allSessions = getPracticeSessions();
    const sessions = filter === "All" ? allSessions : allSessions.filter(item => item.skill === filter);

    if (count) count.textContent = allSessions.length + (allSessions.length === 1 ? " SESSION" : " SESSIONS");

    if (!sessions.length) {
        list.innerHTML = '<p class="empty-practice">No sessions here yet. Save your first Writing or Speaking practice above.</p>';
        return;
    }

    list.innerHTML = sessions.slice(0, 30).map(item => {
        const bandText = item.band === null || item.band === undefined ? "Band not added" : "Band " + Number(item.band).toFixed(1);
        const timeText = item.minutes ? item.minutes + " min" : "";
        return `
            <article class="practice-entry">
                <div class="practice-entry-top">
                    <span class="practice-tag ${item.skill.toLowerCase()}">${escapeHTML(item.skill)}</span>
                    <span class="practice-entry-date">${escapeHTML(item.date || "")}</span>
                </div>
                <div class="practice-entry-title">${escapeHTML(item.type || "")}</div>
                <p class="practice-entry-prompt">${escapeHTML(item.prompt || "")}</p>
                ${item.notes ? `<p class="practice-entry-notes"><strong>Notes:</strong> ${escapeHTML(item.notes)}</p>` : ""}
                <div class="practice-entry-bottom">
                    <strong>${bandText}</strong>
                    <span>${timeText}</span>
                    <button onclick="deletePracticeSession('${item.id}')">DELETE</button>
                </div>
            </article>
        `;
    }).join("");
}

function deletePracticeSession(id) {
    const sessions = getPracticeSessions().filter(item => item.id !== id);
    localStorage.setItem("ieltsPracticeSessions", JSON.stringify(sessions));
    renderPracticeSessions();
}

// =========================================
// TWO-PAGE NAVIGATION
// =========================================

function showPage(page) {
    const main = document.querySelector("main");
    const buttons = document.querySelectorAll(".nav-button");
    if (!main) return;

    const cards = main.querySelectorAll(".card");
    buttons.forEach(button => button.classList.remove("active"));

    cards.forEach(card => { card.style.display = "block"; });

    if (page === "dashboard") {
        buttons[0]?.classList.add("active");
        [".mistake-card", ".history-card", ".chart-card", ".skill-card", ".practice-card"].forEach(selector => {
            const card = document.querySelector(selector);
            if (card) card.style.display = "none";
        });
    } else if (page === "ielts") {
        buttons[1]?.classList.add("active");
        [".timer-card", ".stats-card", ".practice-card"].forEach(selector => {
            document.querySelectorAll(selector).forEach(card => { card.style.display = "none"; });
        });
    } else if (page === "practice") {
        buttons[2]?.classList.add("active");
        cards.forEach(card => { card.style.display = "none"; });
        const practiceCard = document.querySelector(".practice-card");
        if (practiceCard) practiceCard.style.display = "block";
        renderPracticeSessions();
    }
}

setTimeout(function () {
    showPage("dashboard");
}, 1000);
