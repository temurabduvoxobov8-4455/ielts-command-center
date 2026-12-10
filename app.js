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
        "ieltsReadingAttempts",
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
                "ieltsReadingAttempts",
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
        [".mistake-card", ".history-card", ".chart-card", ".skill-card", ".practice-card", ".reading-card"].forEach(selector => {
            const card = document.querySelector(selector);
            if (card) card.style.display = "none";
        });
    } else if (page === "ielts") {
        buttons[1]?.classList.add("active");
        [".timer-card", ".stats-card", ".practice-card", ".reading-card"].forEach(selector => {
            document.querySelectorAll(selector).forEach(card => { card.style.display = "none"; });
        });
    } else if (page === "practice") {
        buttons[2]?.classList.add("active");
        cards.forEach(card => { card.style.display = "none"; });
        const practiceCard = document.querySelector(".practice-card");
        if (practiceCard) practiceCard.style.display = "block";
        renderPracticeSessions();
    } else if (page === "reading") {
        buttons[3]?.classList.add("active");
        cards.forEach(card => { card.style.display = "none"; });
        const readingCard = document.querySelector(".reading-card");
        if (readingCard) readingCard.style.display = "block";
        renderReadingAttempts();
    }
}

setTimeout(function () {
    initReadingPractice();
    showPage("dashboard");
}, 1000);


// =========================================
// ORIGINAL IELTS ACADEMIC READING PRACTICE
// =========================================
const readingPassages = [
  {
    id:"urban-gardens",
    title:"The changing role of urban gardens",
    level:"BAND 5.5–6.5",
    text:`As cities expand, green spaces are increasingly recognised as more than attractive features. Community gardens, once regarded mainly as places for growing vegetables, are now being used to address several urban challenges. They can provide fresh food, create opportunities for social contact and offer small areas of natural habitat within densely built environments.

The history of organised community gardening differs from city to city. In some places, residents began cultivating unused land during periods of economic difficulty. In others, local authorities introduced garden projects to improve neglected neighbourhoods. Although the original motivations varied, many projects developed similar features: shared tools, agreed rules and regular meetings where decisions could be made collectively.

Researchers have examined whether these gardens improve relationships between neighbours. Interviews often suggest that working together gives people a practical reason to meet those living nearby. However, the strength of this effect depends on how a garden is managed. If access is limited to a small group, the wider neighbourhood may see little benefit. Projects that provide open events or educational activities tend to attract a broader range of participants.

Urban gardens can also support biodiversity, although their ecological value should not be exaggerated. A collection of small plots cannot replace a large natural habitat. Nevertheless, flowering plants may provide food for insects, while varied vegetation can create shelter for birds. The benefits are influenced by plant choice, maintenance practices and the amount of surrounding green space.

Despite their advantages, community gardens face practical difficulties. Land may be needed for housing or transport projects, and temporary permission can make long-term planning difficult. Water access, soil quality and the cost of basic equipment can also become obstacles. Some successful schemes respond by partnering with schools, charities or local businesses, but such partnerships require clear responsibilities.

The future of urban gardening is therefore unlikely to depend on enthusiasm alone. Stable access to land, inclusive management and realistic environmental goals are all important. When these conditions are present, even a modest garden can contribute to a healthier and more connected city.`,
    questions:[
      {q:"Community gardens are now valued only for producing vegetables.",type:"tfng",a:"FALSE",why:"The passage lists food, social contact and habitat as additional roles."},
      {q:"The reasons for establishing community gardens were identical in every city.",type:"tfng",a:"FALSE",why:"The passage says motivations varied between places."},
      {q:"Open events can help community gardens involve more local residents.",type:"tfng",a:"TRUE",why:"The third paragraph says open events and educational activities tend to attract a broader range."},
      {q:"Small urban gardens can fully replace large natural habitats.",type:"tfng",a:"FALSE",why:"The passage explicitly says they cannot replace a large natural habitat."},
      {q:"What can make long-term planning difficult?",type:"mcq",options:["A lack of visitors","Temporary permission to use the land","Too many flowering plants","The absence of public meetings"],a:"B",why:"Temporary permission creates uncertainty about continued access to the land."},
      {q:"Which factor influences the ecological benefits of a garden?",type:"mcq",options:["The age of nearby buildings","The number of city residents","Plant choice and maintenance","The price of vegetables"],a:"C",why:"The passage identifies plant choice, maintenance and surrounding green space."},
      {q:"Some projects cooperate with schools and businesses mainly to address practical challenges.",type:"tfng",a:"TRUE",why:"Partnerships are mentioned as one response to practical obstacles."},
      {q:"The writer believes enthusiasm alone guarantees the future success of urban gardens.",type:"tfng",a:"FALSE",why:"The final paragraph says stable land access, inclusive management and realistic goals are also important."}
    ]
  },
  {
    id:"library-futures",
    title:"Libraries in the digital age",
    level:"BAND 6.0–7.0",
    text:`The arrival of digital media led some commentators to predict that public libraries would become unnecessary. If books, newspapers and reference materials could be accessed online, they argued, there would be little reason to maintain buildings devoted to information. Yet many libraries have responded to technological change by broadening their services rather than abandoning their traditional purpose.

One important development has been the creation of spaces for learning and collaboration. Modern libraries may provide quiet study areas, group rooms, computer access and workshops. These facilities are particularly useful to people who do not have reliable internet connections or suitable places to work at home. In this sense, the library functions not simply as a collection of materials but as shared educational infrastructure.

Digital collections have changed how readers discover information. Search systems can locate a specific title quickly, while electronic lending allows users to borrow materials without visiting a branch. However, digital access is not automatically equal. Some users lack the necessary devices or confidence to navigate online services. Libraries that offer basic technology guidance can reduce this barrier, although staff training and equipment require funding.

The role of librarians has also evolved. Their work increasingly includes helping visitors assess the reliability of online information. This is significant because search results do not always distinguish carefully between evidence-based research, commercial promotion and unsupported claims. Librarians can teach practical methods such as checking an author's expertise, identifying the publication date and comparing information across independent sources.

There are limits to what libraries can achieve. Budgets are often restricted, and decisions about which services to prioritise can be controversial. A library serving a university district may face different demands from one in a rural community. As a result, copying a successful programme from another location does not always produce the same outcome.

Rather than competing directly with the internet, the most adaptable libraries combine physical and digital resources. Their continuing value lies partly in access to information, but also in guidance, public space and opportunities for learning. The challenge is to make these services relevant to local needs while ensuring that technological change does not exclude the people who could benefit most.`,
    questions:[
      {q:"Some commentators expected public libraries to lose their purpose because information was moving online.",type:"tfng",a:"TRUE",why:"The opening paragraph describes this prediction."},
      {q:"All modern libraries have stopped lending printed books.",type:"tfng",a:"NOT GIVEN",why:"The passage discusses digital collections but does not say printed lending has stopped everywhere."},
      {q:"Library study spaces can help people who lack a suitable place to work at home.",type:"tfng",a:"TRUE",why:"This is stated in the second paragraph."},
      {q:"Digital access is equally easy for every member of the public.",type:"tfng",a:"FALSE",why:"The passage identifies people without devices or digital confidence."},
      {q:"What skill can librarians help visitors develop?",type:"mcq",options:["Designing computer hardware","Assessing the reliability of online information","Writing software applications","Repairing electronic devices"],a:"B",why:"The fourth paragraph focuses on evaluating online information."},
      {q:"Why might a programme successful in one library fail elsewhere?",type:"mcq",options:["Local communities have different needs","Libraries cannot use digital resources","Visitors always prefer printed books","Staff are not allowed to cooperate"],a:"A",why:"The passage explains that libraries serve communities with different demands."},
      {q:"The passage states that rural libraries always receive smaller budgets than university libraries.",type:"tfng",a:"NOT GIVEN",why:"Different demands are mentioned, but no budget comparison is provided."},
      {q:"The writer supports combining physical and digital library services.",type:"tfng",a:"TRUE",why:"The final paragraph describes this combination as the approach of adaptable libraries."}
    ]
  },
  {
    id:"sleep-learning",
    title:"Sleep, memory and learning",
    level:"BAND 6.5–7.5",
    text:`Learning is often associated with the hours spent reading, listening or practising a skill. However, research into memory suggests that what happens after a learning session can be important too. Sleep appears to support the process through which newly acquired information becomes more stable and easier to retrieve.

When people first encounter unfamiliar material, the memory of it may be fragile. Later, the brain reorganises aspects of this information. Scientists use the term consolidation to describe processes that help memories become more durable. Different stages of sleep are associated with different patterns of brain activity, and these patterns may contribute to the consolidation of particular kinds of memory.

This does not mean that sleeping can replace deliberate practice. A student who has not studied a topic is unlikely to learn it simply by going to bed. Instead, sleep may help the brain process information that was encountered while awake. The quality of initial learning therefore remains important: focused attention and meaningful practice provide material for later consolidation.

The relationship between sleep and learning is not identical for everyone or every task. Remembering a route, learning vocabulary and developing a physical skill involve partly different systems. Researchers also face methodological challenges. For example, people who sleep longer may differ from those who sleep less in other ways, making it difficult to identify sleep as the only cause of improved performance. Controlled experiments can help, but they cannot answer every question about everyday learning.

Practical advice should consequently avoid exaggerated claims. Maintaining a regular sleep schedule and allowing enough time for rest may support general wellbeing and learning, but there is no single number that guarantees the same result for every individual. Age, daily routines and personal circumstances all matter.

For students, the central lesson is not to choose between studying and sleeping. Effective learning requires both the acquisition of information and conditions that allow the brain to work with it afterwards. A balanced routine is more realistic than relying on last-minute study or expecting rest to compensate for a lack of preparation.`,
    questions:[
      {q:"The passage suggests that learning may continue to be supported after a study session has ended.",type:"tfng",a:"TRUE",why:"The opening paragraph explains that sleep can support memory after learning."},
      {q:"Consolidation refers to processes that help memories become more durable.",type:"tfng",a:"TRUE",why:"This is the definition provided in paragraph two."},
      {q:"Sleeping can teach a person material they have never studied.",type:"tfng",a:"FALSE",why:"The passage says a person is unlikely to learn an unstudied topic simply by sleeping."},
      {q:"All types of memory are affected by sleep in exactly the same way.",type:"tfng",a:"FALSE",why:"The passage says different tasks involve partly different systems."},
      {q:"What makes it difficult to study the relationship between sleep and performance?",type:"mcq",options:["Memory cannot be measured","People may differ in other ways besides sleep","All experiments produce identical results","Students refuse to take part"],a:"B",why:"Other differences between people can make it hard to identify sleep as the only cause."},
      {q:"Which statement best reflects the writer's advice?",type:"mcq",options:["Stop practising and focus on sleep","Study only immediately before an exam","Combine effective study with a balanced rest routine","Use one fixed sleep duration for everyone"],a:"C",why:"The conclusion recommends both learning and adequate conditions for rest."},
      {q:"The passage identifies one exact number of sleep hours that guarantees better learning for all people.",type:"tfng",a:"FALSE",why:"It says there is no single number that guarantees the same result for everyone."},
      {q:"Controlled experiments have answered every question about everyday learning.",type:"tfng",a:"FALSE",why:"The passage says controlled experiments cannot answer every question."}
    ]
  }
];

// Add depth and context so each passage feels closer to a sustained Academic text.
readingPassages[0].text += `

In addition to ecological improvements, restored river corridors can influence how cities respond to extreme weather. During heavy rainfall, a connected floodplain may temporarily hold water that would otherwise place pressure on drains and underground infrastructure. This does not remove the need for conventional flood protection, particularly in areas with dense housing. It can, however, form one element of a broader strategy that combines engineering with natural processes. The approach is sometimes described as working with a river rather than attempting to control every part of it.

The economic effects are also uneven. A more attractive riverfront may encourage visitors and support nearby businesses, but rising property values can make an area less affordable for existing residents. Urban planners therefore increasingly discuss who benefits from environmental improvements and how those benefits can be shared. Public access, affordable facilities and early consultation can help ensure that restoration serves the wider community rather than only attracting investment.`;
readingPassages[1].text += `

The question of inclusion is particularly important for people who are unfamiliar with digital systems. A person may avoid using an online public service not because the service is unavailable, but because its instructions are confusing or because previous experiences have reduced their confidence. Patient, face-to-face support can make the difference between having access in theory and being able to use a service independently. Libraries are well placed to provide this kind of assistance because they are generally open to the public and are not organised around a single age group or profession.

Nevertheless, the expansion of services can create difficult choices about staff responsibilities. Librarians may be expected to support technology, organise community events, manage collections and protect users' privacy. Without sufficient training and realistic staffing levels, these expectations can become unsustainable. Some library systems respond by working with specialist organisations, while keeping responsibility for the overall quality and accessibility of the service. The challenge is to introduce new activities without weakening the reliable services that visitors already depend on.`;
readingPassages[2].text += `

The influence of targets is not limited to public institutions. Businesses may evaluate customer-service teams by the number of calls handled, researchers may be judged by publication totals, and online platforms may reward the amount of time users spend on a site. Each measure can provide useful information, but each can also encourage behaviour that is difficult to justify when viewed against the organisation's broader aims. A customer-service worker who is rewarded only for short calls, for example, may have little incentive to resolve a complicated problem fully. The resulting statistic may improve even as customer experience deteriorates.

A further difficulty is that indicators can become outdated. A measure designed for a stable environment may be unsuitable when the work itself changes. New technology can make some tasks faster while creating new responsibilities that were not included in the original assessment. Regular review is therefore not simply an administrative exercise. It allows an organisation to ask whether its indicators still represent the outcomes that matter, whether unintended effects have appeared and whether the people being assessed have a reasonable opportunity to explain those effects. Good measurement depends on thoughtful design as much as accurate data collection.`;

// Expand the original passage sets into one complete 40-question paper.
readingPassages[0].questions.push(
 {q:"Which three elements are identified as benefits of community gardens?",type:"mcq",options:["Food production, social contact and small habitats","Tourism, transport and industrial growth","Housing, retail and road safety","Flood control, energy and public parking"],a:"A",why:"The opening paragraph lists fresh food, social contact and small natural habitats."},
 {q:"What helped residents make collective decisions in some garden projects?",type:"mcq",options:["Private contracts","Regular meetings","Online advertising","Government inspections"],a:"B",why:"Paragraph two mentions regular meetings where decisions could be made collectively."},
 {q:"The social value of a garden is unaffected by the way it is managed.",type:"tfng",a:"FALSE",why:"The passage says the strength of the social effect depends on management and access."},
 {q:"The ecological benefits of gardens depend partly on the amount of surrounding green space.",type:"tfng",a:"TRUE",why:"Paragraph four explicitly identifies surrounding green space as a factor."},
 {q:"Which issue can make community gardening difficult to sustain?",type:"mcq",options:["Too many educational activities","Competition for land","An excess of public transport","A lack of nearby housing"],a:"B",why:"Paragraph five says land may be required for housing or transport projects."}
);
readingPassages[1].questions.push(
 {q:"Modern libraries may provide computer access and workshops as well as books.",type:"tfng",a:"TRUE",why:"The passage lists computer access and workshops among modern library facilities."},
 {q:"Electronic lending always requires users to visit a library building.",type:"tfng",a:"FALSE",why:"The passage says electronic lending allows borrowing without visiting a branch."},
 {q:"Which detail may help a reader judge an online source?",type:"mcq",options:["The colour of its website","The author's expertise","The number of adverts nearby","The age of the computer used"],a:"B",why:"The passage says librarians may teach users to check an author's expertise."},
 {q:"What may libraries need to provide in order to reduce barriers to digital services?",type:"short",a:"technology guidance",why:"The passage says basic technology guidance can reduce the digital-access barrier. Accept: technology guidance."},
 {q:"The passage argues that every library should copy the same successful programme.",type:"tfng",a:"FALSE",why:"It explains that local communities have different demands, so copying a programme may not work."}
);
readingPassages[2].questions.push(
 {q:"The passage suggests that the memory formed during initial learning may be fragile.",type:"tfng",a:"TRUE",why:"The second paragraph says memory may be fragile when people first encounter unfamiliar material."},
 {q:"The term 'consolidation' refers to making memories more durable.",type:"tfng",a:"TRUE",why:"The passage defines consolidation as processes that help memories become more durable."},
 {q:"A person can learn an unfamiliar topic simply by sleeping without studying it.",type:"tfng",a:"FALSE",why:"The passage states that sleep cannot replace deliberate practice."},
 {q:"Which factor is identified as important during the initial learning stage?",type:"mcq",options:["Focused attention","Background noise","Longer holidays","Repeatedly changing topics"],a:"A",why:"The third paragraph identifies focused attention and meaningful practice as important."},
 {q:"Why can it be difficult to identify sleep as the only cause of improved performance?",type:"mcq",options:["People may differ in other ways","Sleep cannot be measured","All tasks use identical memory systems","Researchers cannot compare groups"],a:"A",why:"The passage explains that people who sleep different amounts may also differ in other ways."},
 {q:"The writer recommends one fixed sleep duration for every person.",type:"tfng",a:"FALSE",why:"The passage says there is no single number that guarantees the same result for everyone."}
);

let readingTimerInterval = null;
let readingSecondsRemaining = 3600;
let readingTestStarted = false;
let readingTestSubmitted = false;
let readingStartedAt = null;

function getReadingAttempts() {
 try { const value=JSON.parse(localStorage.getItem("ieltsReadingAttempts")||"[]"); return Array.isArray(value)?value:[]; }
 catch(error) { return []; }
}
function getReadingBand(score) {
 const rows=[[39,40,9],[37,38,8.5],[35,36,8],[33,34,7.5],[30,32,7],[27,29,6.5],[23,26,6],[19,22,5.5],[15,18,5],[13,14,4.5],[10,12,4],[8,9,3.5],[6,7,3],[4,5,2.5],[2,3,2],[1,1,1],[0,0,0]];
 const row=rows.find(r=>score>=r[0]&&score<=r[1]); return row?row[2].toFixed(1):"0.0";
}
function renderReadingTest() {
 const host=document.getElementById("readingTestSections"); if(!host)return;
 let number=0;
 host.innerHTML=readingPassages.map((passage,pIndex)=>{
  const first=number+1;
  const questions=passage.questions.map(item=>{
   const n=++number, idx=n-1; let control="";
   if(item.type==="tfng") control='<div class="reading-options">'+["TRUE","FALSE","NOT GIVEN"].map(v=>'<label class="reading-option"><input type="radio" name="readingAnswer'+idx+'" data-reading-answer="'+idx+'" value="'+v+'" onchange="updateReadingAnswered()"><span>'+v+'</span></label>').join("")+'</div>';
   else if(item.type==="mcq") control='<div class="reading-options">'+item.options.map((v,i)=>'<label class="reading-option"><input type="radio" name="readingAnswer'+idx+'" data-reading-answer="'+idx+'" value="'+String.fromCharCode(65+i)+'" onchange="updateReadingAnswered()"><span><b>'+String.fromCharCode(65+i)+'.</b> '+escapeHTML(v)+'</span></label>').join("")+'</div>';
   else control='<input class="reading-short-answer" type="text" data-reading-answer="'+idx+'" placeholder="Type your answer" aria-label="Answer to question '+n+'" oninput="updateReadingAnswered()">';
   return '<article class="reading-question" id="readingQuestion'+n+'"><div class="reading-question-prompt"><span class="reading-q-number">'+n+'</span><p>'+escapeHTML(item.q)+'</p></div>'+control+'</article>';
  }).join("");
  return '<section class="reading-passage-section" id="readingPassage'+(pIndex+1)+'"><div class="reading-section-heading"><div><span>ACADEMIC READING · PASSAGE '+(pIndex+1)+'</span><h3>'+escapeHTML(passage.title)+'</h3></div><strong>QUESTIONS '+first+'–'+number+'</strong></div><div class="reading-split-layout"><article class="reading-passage"><div class="reading-passage-label">READING PASSAGE '+(pIndex+1)+'</div><div class="reading-passage-text">'+escapeHTML(passage.text)+'</div></article><section class="reading-questions"><div class="reading-question-heading"><span>QUESTIONS '+first+'–'+number+'</span><strong>'+passage.questions.length+' QUESTIONS</strong></div>'+questions+'</section></div></section>';
 }).join("");
 updateReadingAnswered();
}
function updateReadingAnswered() {
 const fields=Array.from(document.querySelectorAll("[data-reading-answer]"));
 const answered=fields.filter(f=>f.type==="radio"?f.checked:f.value.trim()!=="").length;
 const total=readingPassages.reduce((n,p)=>n+p.questions.length,0);
 const counter=document.getElementById("readingAnswered"); if(counter)counter.textContent=answered+"/"+total;
 const fill=document.getElementById("readingProgressFill"); if(fill)fill.style.width=(answered/total*100)+"%";
}
function updateReadingClock() {
 const el=document.getElementById("readingTimer"); if(!el)return;
 el.textContent=String(Math.floor(readingSecondsRemaining/60)).padStart(2,"0")+":"+String(readingSecondsRemaining%60).padStart(2,"0");
 el.classList.toggle("is-warning",readingSecondsRemaining<=300);
}
function startReadingTimer() {
 if(readingTestStarted||readingTestSubmitted)return;
 readingTestStarted=true; readingStartedAt=Date.now();
 const status=document.getElementById("readingTimerStatus"),btn=document.getElementById("readingStartBtn");
 if(status)status.textContent="TEST IN PROGRESS"; if(btn){btn.textContent="TEST STARTED";btn.disabled=true;}
 readingTimerInterval=setInterval(()=>{
  if(readingSecondsRemaining>0){readingSecondsRemaining--;updateReadingClock();}
  if(readingSecondsRemaining<=0){clearInterval(readingTimerInterval);submitFullReadingTest(true);}
 },1000);
}
function normalizeReadingAnswer(v){return String(v||"").toLowerCase().trim().replace(/[.,!?;:'"()]/g,"").replace(/\s+/g," ");}
function submitFullReadingTest(autoSubmit) {
 if(readingTestSubmitted)return;
 if(!readingTestStarted&&!autoSubmit&&!confirm("The timer has not been started. Submit this test anyway?"))return;
 const answers=[];let index=0;
 readingPassages.forEach(p=>p.questions.forEach(item=>{
  const first=document.querySelector('input[name="readingAnswer'+index+'"]:checked');
  const field=document.querySelector('[data-reading-answer="'+index+'"]');
  const value=first?first.value:(field&&field.type!=="radio"?field.value.trim():"");
  const accepted=Array.isArray(item.a)?item.a:[item.a];
  answers.push({answer:value,correctAnswer:accepted[0],correct:accepted.some(a=>normalizeReadingAnswer(a)===normalizeReadingAnswer(value)),why:item.why});
  index++;
 }));
 const score=answers.filter(a=>a.correct).length,total=answers.length;
 const elapsed=readingTestStarted?Math.max(0,Math.round((Date.now()-readingStartedAt)/1000)):0;
 readingTestSubmitted=true;if(readingTimerInterval)clearInterval(readingTimerInterval);
 const status=document.getElementById("readingTimerStatus");if(status)status.textContent=autoSubmit?"TIME EXPIRED":"TEST SUBMITTED";
 document.querySelectorAll("#readingTestSections input").forEach(f=>f.disabled=true);
 const attempts=getReadingAttempts();attempts.unshift({id:Date.now().toString(36),title:"Academic Reading Full Test",score,total,band:getReadingBand(score),date:getTodayDate(),elapsed});
 localStorage.setItem("ieltsReadingAttempts",JSON.stringify(attempts.slice(0,100)));
 const review=answers.map((a,i)=>'<div class="reading-review-item '+(a.correct?"correct":"incorrect")+'"><div><strong>Q'+(i+1)+' · '+(a.correct?"CORRECT":"INCORRECT")+'</strong><span>Your answer: '+escapeHTML(a.answer||"Not answered")+' · Correct: '+escapeHTML(a.correctAnswer)+'</span></div><p>'+escapeHTML(a.why)+'</p></div>').join("");
 const result=document.getElementById("readingResult");result.className="reading-result visible";
 result.innerHTML='<div class="reading-score-summary"><div><span>YOUR SCORE</span><strong>'+score+'<small> / '+total+'</small></strong></div><div><span>ESTIMATED ACADEMIC BAND</span><strong>'+getReadingBand(score)+'</strong></div><div><span>ACCURACY</span><strong>'+Math.round(score/total*100)+'%</strong></div></div><p class="reading-result-note">'+(autoSubmit?"The 60-minute time limit has ended. ":"")+"Your result has been saved. Review the explanations to identify where each answer is supported by the passage.</p><details class=\"reading-review\"><summary>REVIEW ALL 40 ANSWERS</summary>"+review+"</details>";
 renderReadingAttempts();result.scrollIntoView({behavior:"smooth",block:"start"});
}
function resetFullReadingTest() {
 if(readingTestStarted&&!readingTestSubmitted&&!confirm("Reset the test? Your answers and timer will be cleared."))return;
 if(readingTimerInterval)clearInterval(readingTimerInterval);
 readingSecondsRemaining=3600;readingTestStarted=false;readingTestSubmitted=false;readingStartedAt=null;
 const status=document.getElementById("readingTimerStatus"),btn=document.getElementById("readingStartBtn");
 if(status)status.textContent="READY TO START";if(btn){btn.textContent="START TEST";btn.disabled=false;}
 const result=document.getElementById("readingResult");result.className="reading-result";result.innerHTML="";
 renderReadingTest();updateReadingClock();
}
function renderReadingAttempts() {
 const attempts=getReadingAttempts(),count=document.getElementById("readingAttemptCount"),list=document.getElementById("readingAttemptList");
 if(!list)return;if(count)count.textContent=attempts.length+(attempts.length===1?" ATTEMPT":" ATTEMPTS");
 list.innerHTML=attempts.length?attempts.slice(0,8).map(a=>'<article class="reading-attempt"><strong>'+escapeHTML(a.title||"Reading practice")+'</strong><span>'+escapeHTML(a.date||"")+' · '+a.score+'/'+a.total+' · Band '+escapeHTML(a.band||getReadingBand(a.score||0))+'</span></article>').join(""):'<p class="reading-empty">Your completed full tests will appear here.</p>';
}
function initReadingPractice(){renderReadingTest();updateReadingClock();renderReadingAttempts();}
