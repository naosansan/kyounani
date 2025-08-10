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

    let currentQuestionIndex = 0;
    let answers = {};

    function renderCurrentQuestion() {
        if (currentQuestionIndex >= questions.length) {
            showPreview();
            return;
        }

        const question = questions[currentQuestionIndex];
        let inputHtml;

        if (question.key === 'what' || question.key === 'feeling') {
            inputHtml = `<textarea id="answer-input" rows="3"></textarea>`;
        } else if (question.key === 'photo') {
            inputHtml = `<input type="file" id="answer-input" accept="image/*">`;
        } else {
            inputHtml = `<input type="text" id="answer-input">`;
        }

        appContainer.innerHTML = `
            <div class="question-wrapper">
                <h2>${question.text}</h2>
                ${question.subText ? `<p>${question.subText}</p>` : ''}
                ${inputHtml}
            </div>
            <div class="button-group">
                <button id="skip-btn">スキップ</button>
                <button id="next-btn">つぎへ</button>
            </div>
        `;

        document.getElementById('next-btn').addEventListener('click', handleNext);
        document.getElementById('skip-btn').addEventListener('click', handleSkip);
    }

    function handleNext() {
        const input = document.getElementById('answer-input');
        const question = questions[currentQuestionIndex];

        if (question.key === 'photo') {
            answers[question.key] = input.files[0];
        } else {
            answers[question.key] = input.value;
        }
        
        if (question.deepDive && input.value) {
            askDeepDive(question, 0);
        } else {
            currentQuestionIndex++;
            renderCurrentQuestion();
        }
    }
    
    function askDeepDive(parentQuestion, deepDiveIndex) {
        if (deepDiveIndex >= parentQuestion.deepDive.length) {
            currentQuestionIndex++;
            renderCurrentQuestion();
            return;
        }

        const deepQuestion = parentQuestion.deepDive[deepDiveIndex];
        appContainer.innerHTML = `
            <div class="question-wrapper">
                <h2>${deepQuestion.text}</h2>
                <textarea id="deep-answer-input" rows="3"></textarea>
            </div>
            <div class="button-group">
                <button id="deep-skip-btn">スキップ</button>
                <button id="deep-next-btn">つぎへ</button>
            </div>
        `;

        document.getElementById('deep-next-btn').addEventListener('click', () => {
            const deepAnswer = document.getElementById('deep-answer-input').value;
            if (deepAnswer) {
                if (!answers.deepDives) answers.deepDives = {};
                answers.deepDives[deepQuestion.key] = deepAnswer;
            }
            askDeepDive(parentQuestion, deepDiveIndex + 1);
        });
        document.getElementById('deep-skip-btn').addEventListener('click', () => {
            askDeepDive(parentQuestion, deepDiveIndex + 1);
        });
    }

    function handleSkip() {
        currentQuestionIndex++;
        renderCurrentQuestion();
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