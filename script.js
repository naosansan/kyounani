const { jsPDF } = window.jspdf;

document.addEventListener('DOMContentLoaded', () => {
    const appContainer = document.getElementById('app-container');
    const previewContainer = document.getElementById('preview-container');
    const pdfContent = document.getElementById('pdf-content');
    const downloadPdfBtn = document.getElementById('download-pdf-btn');

    const questions = [
        { key: 'when', text: 'いつのできごと？', subText: '（例：きょうのあさ、きのうのよる）' },
        { key: 'where', text: 'どこであったこと？', subText: '（例：がっこう、こうえん）' },
        { key: 'who', text: 'だれといた？', subText: '（例：ともだち、かぞく）' },
        {
            key: 'what', text: 'なにをしたの？',
            deepDive: [
                { key: 'how', text: 'どうやってそこまで行ったの？' },
                { key: 'time', text: 'どれくらいの時間がかかった？' },
                { key: 'detail', text: 'とちゅうでなにかおもしろいことはあった？' },
            ]
        },
        {
            key: 'feeling', text: 'どんなきもちだった？',
            deepDive: [
                { key: 'why', text: 'どうしてそう感じたのかな？' },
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
        
        // 深掘り質問の処理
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
                document.getElementById('diary-image').src = e.target.result;
                generateFinalPdf();
            }
            reader.readAsDataURL(answers.photo);
            contentHtml += `<img id="diary-image" src="" alt="日記の写真">`;
        } 

        let diaryText = ``;
        if(answers.when) diaryText += `【いつ】\n${answers.when}\n\n`;
        if(answers.where) diaryText += `【どこで】\n${answers.where}\n\n`;
        if(answers.who) diaryText += `【だれと】\n${answers.who}\n\n`;
        if(answers.what) {
            diaryText += `【なにをした？】\n${answers.what}\n`;
            if(answers.deepDives && answers.deepDives.how) diaryText += `  - どうやって行った: ${answers.deepDives.how}\n`;
            if(answers.deepDives && answers.deepDives.time) diaryText += `  - かかった時間: ${answers.deepDives.time}\n`;
            if(answers.deepDives && answers.deepDives.detail) diaryText += `  - 途中のこと: ${answers.deepDives.detail}\n`;
            diaryText += `\n`;
        }
        if(answers.feeling) {
            diaryText += `【どんなきもち？】\n${answers.feeling}\n`;
            if(answers.deepDives && answers.deepDives.why) diaryText += `  - なぜなら: ${answers.deepDives.why}\n`;
        }

        contentHtml += `<p>${diaryText.trim()}</p>`;
        pdfContent.innerHTML = contentHtml;
    }

    function generateFinalPdf() {
        const element = document.getElementById('pdf-content');
        html2canvas(element).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF();
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save("kyouno_dekigoto.pdf");
        });
    }

    downloadPdfBtn.addEventListener('click', generateFinalPdf);

    // 初期化
    renderCurrentQuestion();
});