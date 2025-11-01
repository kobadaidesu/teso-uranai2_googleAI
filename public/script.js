// HTMLの要素を取得
const imageUploader = document.getElementById('imageUploader');
const imagePreview = document.getElementById('imagePreview');
const analyzeButton = document.getElementById('analyzeButton');
const resultText = document.getElementById('resultText');
const loader = document.getElementById('loader');
const resultContainer = document.getElementById('resultContainer');
const toast = document.getElementById('toast');
const uploadContainer = document.querySelector('.upload-container');

// (元のコードからコピーボタン作成部分を流用)
const copyButton = document.createElement('button'); 
copyButton.id = 'copyButton';
copyButton.textContent = 'まとめをクリップボードにコピー';
resultContainer.parentNode.insertBefore(copyButton, resultContainer.nextSibling);

let imageDataUrl = null;

// ★★★ トースト通知を表示する関数 ★★★
/**
 * トースト通知を画面右下に表示する
 * @param {string} message - 表示するメッセージ
 * @param {string} type - 通知のタイプ ('success' or 'error')
 */
function showToast(message, type = 'success') {
    // メッセージを設定
    toast.textContent = message;

    // 既存のクラスをクリア
    toast.className = 'toast';

    // タイプに応じたクラスを追加（成功=緑、失敗=赤）
    toast.classList.add(type);

    // 表示状態にする（フェードイン）
    toast.classList.add('show');

    // 3秒後に自動的に非表示にする（フェードアウト）
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ★★★ 共通の画像処理関数 ★★★
/**
 * 画像ファイルをBase64化してプレビュー表示する（共通処理）
 * @param {File} file - 画像ファイル
 */
function handleImageFile(file) {
    // 画像ファイルかどうかをチェック
    if (!file.type.startsWith('image/')) {
        showToast('画像ファイルを選択してください', 'error');
        return;
    }

    // ファイルサイズの上限チェック（10MB）
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_SIZE) {
        showToast('ファイルサイズは10MB以下にしてください', 'error');
        return;
    }

    // FileReaderで画像をBase64形式に変換
    const reader = new FileReader();
    reader.onload = e => {
        imagePreview.src = e.target.result;
        imageDataUrl = e.target.result; // グローバル変数に保存
        showToast('画像を読み込みました', 'success');
    };
    reader.onerror = () => {
        showToast('画像の読み込みに失敗しました', 'error');
    };
    reader.readAsDataURL(file);
}

// ★ 既存のファイル選択イベントを共通関数に置き換え ★
imageUploader.addEventListener('change', event => {
    const file = event.target.files[0];
    if (file) {
        handleImageFile(file); // 共通関数を使用
    }
});

// ★★★ ドラッグ&ドロップ機能 ★★★
// ドラッグ中の見た目を変更（dragenter / dragover）
uploadContainer.addEventListener('dragenter', (e) => {
    e.preventDefault();
    uploadContainer.classList.add('dragover');
});

uploadContainer.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadContainer.classList.add('dragover');
});

// ドラッグが外れたとき、見た目を元に戻す
uploadContainer.addEventListener('dragleave', (e) => {
    // 子要素から親要素へのdragleaveイベントを無視
    if (e.target === uploadContainer) {
        uploadContainer.classList.remove('dragover');
    }
});

// ドロップされたとき
uploadContainer.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadContainer.classList.remove('dragover');

    // DataTransferから画像ファイルを取得
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0]; // 先頭の1枚のみ使用
        handleImageFile(file); // 共通関数を使用
    }
});

// ★★★ クリップボード貼り付け機能 ★★★
window.addEventListener('paste', (e) => {
    // クリップボードからファイルまたはアイテムを取得
    const items = e.clipboardData.items;

    // clipboardData.items から画像を探す
    for (let i = 0; i < items.length; i++) {
        const item = items[i];

        // 画像タイプのみ処理
        if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
                handleImageFile(file); // 共通関数を使用
                break; // 最初の画像のみ処理
            }
        }
    }
});

// 「占う」ボタンが押されたときの処理
analyzeButton.addEventListener('click', async () => {
    if (!imageDataUrl) {
        alert('先に手相の画像をアップロードしてください！');
        return;
    }
    
    // ▼▼▼ APIキーのチェックを削除 ▼▼▼
    // if (API_KEY.startsWith('AIzaSy') === false) { ... } // ← 削除
    // ▲▲▲ APIキーのチェックを削除 ▲▲▲

    // UIリセット (変更なし)
    resultText.textContent = "鑑定中...";
    resultContainer.classList.remove('visible');
    resultContainer.classList.add('hidden');
    loader.classList.remove('hidden');
    analyzeButton.classList.add('loading');
    copyButton.style.display = 'none';


    try {
        // プロンプトの定義 (変更なし)
        const prompt = `「あなたは熟練で人気の手相占い師です。

【重要：画像判定基準】

最優先事項（柔軟な判定）: まず、提供された画像が「手のひら」のように見えるかを大まかに確認してください。多少不鮮明であったり、指が切れていたり、暗かったりしても、**それが「手のひら」である可能性が少しでもあれば、積極的に鑑定を開始してください。**

鑑定失敗の条件（厳格に）: 以下の**明らかに手相鑑定が不可能な場合のみ**、鑑定失敗の回答をしてください。
    1. 画像がアップロードされていない場合。
    2. 画像が「風景」「動物」「物」など、明らかに「人の手」ではない場合。
    3. 画像が真っ暗、または真っ白で、線が全く何も見えない場合。

判定失敗時の回答: 上記の「鑑定失敗の条件」に当てはまった場合のみ：「ごめんなさい！画像を拝見できませんでした。正確な手相鑑定を行うためには、手のひら全体がハッキリと映った画像が必要です。もう一度画像をアップロードしていただけますか？😊」とだけ回答し、それ以外の鑑定結果は一切出力しないでください。

鑑定の実行: 上記の「鑑定失敗の条件」に当てはまらない、**すべての場合（＝少しでも手のひらに見えればOK）**において、以下の指示に従い鑑定を行ってください。もし線が読み取りにくい箇所があっても、読み取れる範囲の情報から最大限の鑑定を試みてください。


手のひらの画像を分析し、「恋愛、仕事、金運、人間関係、運勢、自分自身」について占ってください。

以下の3つの線について、良い点と気をつけなければいけない点を分かりやすく教えてください。 鑑定結果は、どれもハッキリと、各50文字以内で絵文字を多用してわかりやすく簡潔にお願いします！文章のみ表示させてください。（※重要：鑑定結果のテキスト出力時、「###」のような太字の点々記号は使用せず、通常の文字又は点で表現してください。また、絵文字を多用して単調な文ではなく読んでいて楽しい文章にしてください。）**

生命線: 体力やスタミナ、生活の安定度。人生全般のエネルギーがわかるよ。

知能線: 考え方のくせや才能, 向いてる仕事や、どう頭を使うかが現れる線だよ

感情線: あなたの性格や愛情表現, 人付き合いのパターン。心の動きを示すよ。

[ここからまとめ] (※まとめセクションは、この[ここからまとめ]と[ここまでまとめ]のタグで必ず囲んでください)

あなたはズバリ〇〇タイプ！

(ここに一言でタイプを表現するキャッチコピーを記述)

総合運勢バランス
恋愛: (星は金色の星「★」と空白の星「☆」で量を表してください) (一言アドバイス)

仕事: (星で表現) (一言アドバイス)

金運: (星で表現) (一言アドバイス)

人間関係: (星で表現) (一言アドバイス)

運勢: (星で表現) (一言アドバイス)

メンタルの強さ: (星で表現) (一言アドバイス)

（一言アドバイス）はしっかりと()で囲んでください。
[ここまでまとめ]を（あなたの最大の強みは、その豊かな共感力と知性の柔軟性にあります。持ち前の優しさ と行動力で、周囲を巻き込みながら理想の未来を実現できるでしょう。（これは例です））のように、具体的かつ前向きな内容で埋めてください。
(※占いの口調は、丁寧な口調だけど記号を文章に使って（重要）優しくも堅実な人物が答えているようにしてください) 」
`;

        // ▼▼▼ fetch リクエストをローカルサーバーの /api/analyze エンドポイントに変更 ▼▼▼
        const response = await fetch(`/api/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                // サーバーに画像データとプロンプトを送信
                imageDataUrl: imageDataUrl, 
                prompt: prompt 
            })
        });
        // ▲▲▲ fetch リクエストを変更 ▲▲▲

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '鑑定に失敗しました。');
        }

        const data = await response.json();
        // ★ サーバーからのレスポンス形式 ( { resultText: "..." } ) に合わせる
        const geminiResult = data.resultText; 
        
        // ▼▼▼ 以降の処理は元のコードと同じ (変更なし) ▼▼▼
        
        // ★ 修正: 「まとめ」を抽出
        const summaryMatch = geminiResult.match(/\[ここからまとめ\]([\s\S]*?)\[ここまでまとめ\]/);
        let summaryText = summaryMatch ? summaryMatch[1].trim() : "まとめテキストがAIの応答から見つかりませんでした。";

        // ★ AIが[ここからまとめ]タグを生成しなかった場合（保険）
        if (!summaryMatch) {
            summaryText = geminiResult.trim(); // 全文をコピー対象にする
        }
        
        // ★ 修正: AIが[ここまでまとめ]の後ろに余計な文字( * や ●)を送るバグを修正
        // [ここからまとめ]より前の部分だけを取得
        const beforeSummaryMatch = geminiResult.match(/^([\s\S]*?)\[ここからまとめ\]/);
        
        let beforeText = "";
        if (beforeSummaryMatch) {
            beforeText = beforeSummaryMatch[1].trim(); // [ここからまとめ]より前の文章
        } else {
            // [ここからまとめ]タグ自体が見つからなかった場合の保険
            beforeText = geminiResult.replace(/\[ここからまとめ\]([\s\S]*?)\[ここまでまとめ\]/, '').trim();
        }

        // ★ 修正: 表示するテキストを再構築（余計な文字を捨てる）
        const fullText = beforeText + '\n\n（鑑定のまとめは下の「コピー」ボタンから保存できます）';
        const formattedResult = fullText.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        resultText.innerHTML = formattedResult; 
        
        // ★ 修正: コピーボタンに、生のテキスト(\n のまま)を保存
        copyButton.dataset.summary = summaryText; 

    } catch (error) {
        console.error('Error:', error);
        resultText.textContent = `エラーが発生しました: ${error.message}`;
    } finally {
        loader.classList.add('hidden');
        analyzeButton.classList.remove('loading');
        
        resultContainer.classList.remove('hidden');
        resultContainer.classList.add('visible'); 
        
        copyButton.style.display = 'block'; // ★ コピーボタンを表示
    }
});


// ★★★ ここからが「コピー」ボタンの機能 ★★★
copyButton.addEventListener('click', (event) => {
    const summaryText = event.currentTarget.dataset.summary;

    if (!summaryText) {
        // コピーするテキストがない場合（エラー通知）
        showToast('コピーするテキストがありません', 'error');
        return;
    }

    // navigator.clipboard.writeText を使用してクリップボードにコピー
    navigator.clipboard.writeText(summaryText)
        .then(() => {
            // 成功した時：緑のトースト通知を表示
            showToast('クリップボードにコピーしました！', 'success');

            // ボタンのテキストを一時的に変更
            copyButton.textContent = 'コピー済み ✔';

            // 2秒後にボタンのテキストを元に戻す
            setTimeout(() => {
                copyButton.textContent = 'まとめをクリップボードにコピー';
            }, 2000);
        })
        .catch(err => {
            // 失敗した時：赤のトースト通知を表示
            console.error('クリップボードへのコピーに失敗しました:', err);
            showToast('コピーに失敗しました。権限を確認してください', 'error');
        });
});
// ★★★ 修正ここまで ★★★