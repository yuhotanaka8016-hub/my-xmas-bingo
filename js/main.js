'use strict';

{
	function createColumn(col) {
		const source = [];
		for (let i = 0; i < 15; i++) {
			source[i] = i + 1 + 15 * col;
		}

		const column = [];
		for (let i = 0; i < 5; i++) {
			column[i] = source.splice(Math.floor(Math.random() * source.length), 1)[0];
		}

		return column;
	}

	function createColumns() {
		const columns = [];

		for (let i = 0; i < 5; i++) {
			columns[i] = createColumn(i);
		}
		columns[2][2] = 'FREE';
		return columns;
	}

	function renderBingo(columns) {
		const tbody = document.querySelector('tbody');
		tbody.innerHTML = '';

		for (let row = 0; row < 5; row++) {
			const tr = document.createElement('tr');
			for (let col = 0; col < 5; col++) {
				const td = document.createElement('td');
				td.textContent = columns[col][row];

				if (columns[col][row] === 'FREE') {
					td.classList.add('marked');
					td.style.pointerEvents = 'none';
				}
				td.addEventListener('click', () => {
					td.classList.toggle('marked');
					checkStatus();
				});

				tr.appendChild(td);
			}

			document.querySelector('tbody').appendChild(tr);
		}
	}

	const columns = createColumns();
	renderBingo(columns);

	//ビンゴの判定
	let previousBingoCount = 0;


	// ビンゴの状態（ビンゴ・リーチ）をチェックする関数
	function checkStatus() {

		// tbody 内のすべての行（tr）を取得（ビンゴ表の横列）
		const rows = document.querySelectorAll('tbody tr');

		//「reach」だけをリセットする（bingoは消さない）
		document.querySelectorAll('td').forEach(td => {
			td.classList.remove('reach');
		});

		// ビンゴの成立数を数える変数
		let bingoCount = 0;

		// 判定用の一時的なリスト
		const lines = [];

		// --- 全てのライン（横・縦・斜め）を配列にまとめる ---
		// 横
		rows.forEach(tr => lines.push([...tr.children]));
		// 縦
		for (let col = 0; col < 5; col++) {
			const cells = [];
			rows.forEach(tr => cells.push(tr.children[col]));
			lines.push(cells);
		}
		// 斜め
		lines.push([...rows].map((tr, i) => tr.children[i]));
		lines.push([...rows].map((tr, i) => tr.children[4 - i]));

		// --- 全ラインをチェック ---
		lines.forEach(cells => {
			const status = checkLine(cells);
			if (status === 'bingo') {
				bingoCount++;
			}
		});

		// 2. ビンゴ成立時の処理
		if (bingoCount > previousBingoCount) {
			setTimeout(() => {
				alert(`${bingoCount}列ビンゴ！`);
			}, 50);
		}
		previousBingoCount = bingoCount;
	}


	// 1列分（横・縦・斜め）のマスをチェックする関数
	function checkLine(cells) {

		// cells（tdの集合）の中から
		// 「marked」クラスが付いている td だけを抽出
		const marked = [...cells].filter(td =>
			td.classList.contains('marked')
		);

		// ===== BINGO の判定 =====
		// 5マスすべてが marked の場合
		if (marked.length === 5) {

			// その列の td 全てに「bingo」クラスを付ける
			// ついでに「reach」は不要なので削除
			cells.forEach(td => {
				td.classList.add('bingo');
				td.classList.remove('reach');
			});

			// 呼び出し元に「bingo」と返す
			return 'bingo';
		}

		// ===== REACH の判定 =====
		// 4マスだけ marked の場合（あと1つでビンゴ）
		if (marked.length === 4) {

			// marked されていない残り1マスに「reach」を付ける
			cells.forEach(td => {
				// すでにビンゴになっているマス（他の列で揃っているマス）には reach を付けない
				if (!td.classList.contains('marked') && !td.classList.contains('bingo')) {
					td.classList.add('reach');
				}
			});

			// 呼び出し元に「reach」と返す
			return 'reach';
		}

		// ===== それ以外 =====
		// ビンゴでもリーチでもない場合
		return null;
	}
}

//数字ルーレット
{
	const spinBtn = document.getElementById('spinBtn');
	const display = document.getElementById('display');
	const historyList = document.getElementById('historyList');

	// 1〜75の数字の塊（ソース）を作成
	let numbers = [];
	for (let i = 1; i <= 75; i++) {
		numbers.push(i);
	}

	let isSpinning = false;
	let intervalId = null;

	spinBtn.addEventListener('click', () => {
		if (isSpinning) return; // 回転中は無効

		if (numbers.length === 0) {
			alert('すべての数字が出終わりました！');
			return;
		}

		isSpinning = true;
		spinBtn.disabled = true;

		// --- 高速シャッフル演出 ---
		intervalId = setInterval(() => {
			// 残っている数字からランダムに表示（選んではいない）
			const randomVisual = numbers[Math.floor(Math.random() * numbers.length)];
			display.textContent = randomVisual;
		}, 50);

		// --- 2秒後に停止 ---
		setTimeout(() => {
			clearInterval(intervalId);

			// 実際に配列から1つ取り出す（ここで確定）
			const index = Math.floor(Math.random() * numbers.length);
			const pickedNumber = numbers.splice(index, 1)[0];

			display.textContent = pickedNumber;
			display.classList.add('hit'); // 当たった時のアニメーション用

			// 履歴に追加
			const li = document.createElement('li');
			li.textContent = pickedNumber;
			historyList.appendChild(li);

			isSpinning = false;
			spinBtn.disabled = false;

			// アニメーションクラスをリセット
			setTimeout(() => display.classList.remove('hit'), 500);
		}, 2000);
	});
}