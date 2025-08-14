const { jsPDF } = window.jspdf;

document.addEventListener('DOMContentLoaded', () => {
    const appContainer = document.getElementById('app-container');
    const previewContainer = document.getElementById('preview-container');
    const pdfContent = document.getElementById('pdf-content');
    const downloadPdfBtn = document.getElementById('download-pdf-btn');

    const questions = [
        { key: 'when', text: 'いつのできごと？', subText: '（例：きょうのあさ、きのうのよる）' },
        { key: 'where', text: 'どこであったこと？', subText: '（例：がっこう、こうえん）' },
        {
            key: 'what', text: 'なにをしたの？',
            deepDive: [
                { key: 'what_who', text: 'だれといっしょにやったの？' },
                { key: 'what_time', text: 'どのくらいの時間やったの？' },
                { key: 'what_env', text: 'そのとき、まわりはどんなようすだった？' },
                { key: 'what_freq', text: 'はじめてやったこと？ それとも何回もやったこと？' },
                { key: 'what_hard', text: 'やってみて、むずかしかったところはあった？' },
                { key: 'what_fun', text: 'いちばんおもしろかった場面はどこ？' },
                { key: 'what_sense', text: 'そのとき何か音やにおいはあった？' },
                { key: 'what_others', text: 'ほかの人はどんな反応をしてた？' },
                { key: 'what_discover', text: 'やってみて、新しく気づいたことはあった？' },
                { key: 'what_next', text: 'またやるときは、何を変えたい？' }
            ]
        },
        {
            key: 'feeling', text: 'どんなきもちだった？',
            deepDive: [
                { key: 'feel_when', text: 'その気持ちはいつから感じたの？' },
                { key: 'feel_why', text: 'どうしてそう思ったの？' },
                { key: 'feel_body', text: '体はどんなふうになった？（笑った、ドキドキした、など）' },
                { key: 'feel_last', text: 'その気持ちはずっと続いた？' },
                { key: 'feel_trigger', text: '気持ちが変わったきっかけはあった？' },
                { key: 'feel_talk', text: 'だれかにその気持ちを話した？' },
                { key: 'feel_face', text: 'そのときの顔はどんな表情だったと思う？' },
                { key: 'feel_others', text: 'ほかの人も同じ気持ちだったと思う？' },
                { key: 'feel_size', text: 'その気持ちは大きかった？それとも少しだけ？' },
                { key: 'feel_again', text: 'その気持ちをもう一度味わいたい？' }
            ]
        },
        { key: 'photo', text: 'しゃしんをのせる？', subText: '（しゃしんがあれば、もっとすてきな日記になるよ）' }
    ];

    let state = {
        mainQuestionIndex: 0,
        deepDiveParent: null,
        deepDiveIndex: -1
    };
    let answers = {};
    let history = [];

    function renderCurrentQuestion() {
        state.deepDiveParent = null;
        state.deepDiveIndex = -1;

        if (state.mainQuestionIndex >= questions.length) {
            showPreview();
            return;
        }

        const question = questions[state.mainQuestionIndex];
        let inputHtml;
        const answer = answers[question.key] || '';

        if (question.key === 'what' || question.key === 'feeling') {
            inputHtml = `<textarea id="answer-input" rows="3">${answer}</textarea>`;
        } else if (question.key === 'photo') {
            inputHtml = `<input type="file" id="answer-input" accept="image/*">`;
        } else {
            inputHtml = `<input type="text" id="answer-input" value="${answer}">`;
        }

        appContainer.innerHTML = `
            <div class="question-wrapper">
                <h2>${question.text}</h2>
                ${question.subText ? `<p>${question.subText}</p>` : ''}
                ${inputHtml}
            </div>
            <div class="button-group">
                ${history.length > 0 ? '<button id="back-btn">もどる</button>' : ''}
                <button id="skip-btn">スキップ</button>
                <button id="next-btn">つぎへ</button>
            </div>
        `;

        document.getElementById('next-btn').addEventListener('click', handleNext);
        document.getElementById('skip-btn').addEventListener('click', handleSkip);
        if (history.length > 0) {
            document.getElementById('back-btn').addEventListener('click', handleBack);
        }
    }

    function handleNext() {
        history.push(JSON.parse(JSON.stringify(state))); // Save current state

        const input = document.getElementById('answer-input');
        const question = questions[state.mainQuestionIndex];

        if (question.key === 'photo') {
            if (input.files.length > 0) {
                answers[question.key] = input.files[0];
            }
        } else {
            answers[question.key] = input.value;
        }

        if (question.deepDive && input.value) {
            askDeepDive(question, 0);
        } else {
            state.mainQuestionIndex++;
            renderCurrentQuestion();
        }
    }

    function askDeepDive(parentQuestion, deepDiveIndex) {
        state.deepDiveParent = parentQuestion;
        state.deepDiveIndex = deepDiveIndex;

        if (deepDiveIndex >= parentQuestion.deepDive.length) {
            state.mainQuestionIndex++;
            renderCurrentQuestion();
            return;
        }

        const deepQuestion = parentQuestion.deepDive[deepDiveIndex];
        const answer = (answers.deepDives && answers.deepDives[deepQuestion.key]) ? answers.deepDives[deepQuestion.key] : '';

        appContainer.innerHTML = `
            <div class="question-wrapper">
                <h2>${deepQuestion.text}</h2>
                <textarea id="deep-answer-input" rows="3">${answer}</textarea>
            </div>
            <div class="button-group">
                <button id="back-btn">もどる</button>
                <button id="deep-skip-btn">スキップ</button>
                <button id="deep-next-btn">つぎへ</button>
            </div>
        `;
        
        document.getElementById('back-btn').addEventListener('click', handleBack);

        document.getElementById('deep-next-btn').addEventListener('click', () => {
            history.push(JSON.parse(JSON.stringify(state))); // Save current state
            const deepAnswer = document.getElementById('deep-answer-input').value;
            if (deepAnswer) {
                if (!answers.deepDives) answers.deepDives = {};
                answers.deepDives[deepQuestion.key] = deepAnswer;
            }
            askDeepDive(parentQuestion, deepDiveIndex + 1);
        });
        document.getElementById('deep-skip-btn').addEventListener('click', () => {
            history.push(JSON.parse(JSON.stringify(state))); // Save current state
            // Remove answer if skipping
            if (answers.deepDives && answers.deepDives[deepQuestion.key]) {
                delete answers.deepDives[deepQuestion.key];
            }
            askDeepDive(parentQuestion, deepDiveIndex + 1);
        });
    }

    function handleSkip() {
        history.push(JSON.parse(JSON.stringify(state))); // Save current state
        const question = questions[state.mainQuestionIndex];
        
        // Remove answer if skipping
        if (answers[question.key]) {
            delete answers[question.key];
        }
        // also remove deep dive answers if they exist
        if (question.deepDive) {
            question.deepDive.forEach(dq => {
                if (answers.deepDives && answers.deepDives[dq.key]) {
                    delete answers.deepDives[dq.key];
                }
            });
        }

        state.mainQuestionIndex++;
        renderCurrentQuestion();
    }

    function handleBack() {
        if (history.length === 0) return;
        const prevState = history.pop();
        state = prevState;

        // Clean up answers that are ahead of the state we are returning to
        const currentQuestion = questions[state.mainQuestionIndex];
        if (state.deepDiveParent === null) { // We are in a main question
             // If we go back, we clear the answer of the question we are currently on,
             // because the user will re-answer it.
            delete answers[currentQuestion.key];
            if(currentQuestion.deepDive) {
                 currentQuestion.deepDive.forEach(dq => {
                    if (answers.deepDives && answers.deepDives[dq.key]) {
                        delete answers.deepDives[dq.key];
                    }
                });
            }
        } else { // We are in a deep dive question
            const deepQuestion = state.deepDiveParent.deepDive[state.deepDiveIndex];
            if (answers.deepDives && answers.deepDives[deepQuestion.key]) {
                delete answers.deepDives[deepQuestion.key];
            }
        }


        if (state.deepDiveParent !== null) {
            askDeepDive(state.deepDiveParent, state.deepDiveIndex);
        } else {
            renderCurrentQuestion();
        }
    }

    function showPreview() {
        appContainer.style.display = 'none';
        previewContainer.style.display = 'block';

        let contentHtml = `<h1>きょうのできごと</h1>`;
        
        if (answers.photo) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const imgElement = document.getElementById('diary-image');
                if (imgElement) {
                    imgElement.src = e.target.result;
                }
            }
            reader.readAsDataURL(answers.photo);
            contentHtml += `<img id="diary-image" src="" alt="日記の写真">`;
        } 

        let diaryText = ``;
        if(answers.when) diaryText += `【いつ】\n${answers.when}\n\n`;
        if(answers.where) diaryText += `【どこで】\n${answers.where}\n\n`;
        
        // 動的に深掘り質問の答えを組み立てる
        const whatQuestion = questions.find(q => q.key === 'what');
        if (answers.what) {
            diaryText += `【なにをした？】\n${answers.what}\n`;
            let details = [];
            if (whatQuestion && whatQuestion.deepDive) {
                whatQuestion.deepDive.forEach(dq => {
                    if (answers.deepDives && answers.deepDives[dq.key]) {
                        // 質問文から「？」を除いてラベルにする
                        const label = dq.text.replace('？', '');
                        details.push(`  - ${label}: ${answers.deepDives[dq.key]}`);
                    }
                });
            }
            if (details.length > 0) diaryText += details.join('\n') + '\n';
            diaryText += '\n';
        }

        const feelingQuestion = questions.find(q => q.key === 'feeling');
        if (answers.feeling) {
            diaryText += `【どんなきもち？】\n${answers.feeling}\n`;
            let details = [];
            if (feelingQuestion && feelingQuestion.deepDive) {
                feelingQuestion.deepDive.forEach(dq => {
                    if (answers.deepDives && answers.deepDives[dq.key]) {
                        const label = dq.text.replace('？', '');
                        details.push(`  - ${label}: ${answers.deepDives[dq.key]}`);
                    }
                });
            }
            if (details.length > 0) diaryText += details.join('\n') + '\n';
        }

        contentHtml += `<p>${diaryText.trim()}</p>`;
        pdfContent.innerHTML = contentHtml;
    }

    function generateFinalPdf() {
        // Give images time to load before rendering canvas
        setTimeout(() => {
            const element = document.getElementById('pdf-content');
            html2canvas(element, { scale: 2 }).then(canvas => { // Increase scale for better quality
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF({
                    orientation: 'p',
                    unit: 'px',
                    format: [canvas.width, canvas.height]
                });
                pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
                pdf.save("kyouno_dekigoto.pdf");
            });
        }, 500); // 500ms delay to allow image to render
    }

    downloadPdfBtn.addEventListener('click', generateFinalPdf);

    // 初期化
    renderCurrentQuestion();
});

