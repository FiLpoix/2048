var board;
var score = 0;
var rows = 4;
var columns = 4;

window.onload = function () {
    setGame();
};

function setGame() {
    score = 0;
    document.getElementById("score").innerText = 0;
    document.getElementById("game-over-overlay").classList.remove("visible");

    board = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ];

    const boardEl = document.getElementById("board");
    boardEl.innerHTML = "";

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            let tile = document.createElement("div");
            tile.id = r + "-" + c;
            updateTile(tile, board[r][c]);
            boardEl.append(tile);
        }
    }

    setTwo();
    setTwo();
}

function restartGame() {
    setGame();
}

function hasEmptyTile() {
    for (let r = 0; r < rows; r++)
        for (let c = 0; c < columns; c++)
            if (board[r][c] === 0) return true;
    return false;
}

function isGameOver() {
    if (hasEmptyTile()) return false;

    // Check horizontal merges
    for (let r = 0; r < rows; r++)
        for (let c = 0; c < columns - 1; c++)
            if (board[r][c] === board[r][c + 1]) return false;

    // Check vertical merges
    for (let r = 0; r < rows - 1; r++)
        for (let c = 0; c < columns; c++)
            if (board[r][c] === board[r + 1][c]) return false;

    return true;
}

function showGameOver() {
    document.getElementById("final-score").innerText = score;
    document.getElementById("game-over-overlay").classList.add("visible");
}

function setTwo() {
    if (!hasEmptyTile()) return;
    let found = false;
    while (!found) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * columns);
        if (board[r][c] === 0) {
            board[r][c] = 2;
            let tile = document.getElementById(r + "-" + c);
            tile.innerText = "2";
            tile.classList.value = "";
            tile.classList.add("tile", "x2", "tile-new");
            found = true;
        }
    }
}

function updateTile(tile, num, wasMerged = false) {
    tile.innerText = "";
    tile.classList.value = "";
    tile.classList.add("tile");
    if (num > 0) {
        tile.innerText = num;
        if (num <= 4096) {
            tile.classList.add("x" + num);
        } else {
            tile.classList.add("x8192");
        }
        if (wasMerged) {
            tile.classList.add("tile-merged");
        }
    }
}

document.addEventListener("keyup", (e) => {
    // Ignore input if game over overlay is visible
    if (document.getElementById("game-over-overlay").classList.contains("visible")) return;

    let moved = false;

    if (e.code === "ArrowLeft")       moved = slideLeft();
    else if (e.code === "ArrowRight") moved = slideRight();
    else if (e.code === "ArrowUp")    moved = slideUp();
    else if (e.code === "ArrowDown")  moved = slideDown();

    if (moved) {
        setTwo();
        document.getElementById("score").innerText = score;
        if (isGameOver()) {
            setTimeout(showGameOver, 300);
        }
    }
});

function filterzero(row) {
    return row.filter(n => n !== 0);
}

// Returns { row, mergedAt } where mergedAt is a Set of final indices that were merges
function slide(row) {
    row = filterzero(row);
    let mergedAt = new Set();

    for (let i = 0; i < row.length - 1; i++) {
        if (row[i] === row[i + 1]) {
            row[i] *= 2;
            row[i + 1] = 0;
            score += row[i];
            mergedAt.add(i);
        }
    }

    row = filterzero(row);
    while (row.length < columns) row.push(0);

    return { row, mergedAt };
}

function boardChanged(prevBoard) {
    for (let r = 0; r < rows; r++)
        for (let c = 0; c < columns; c++)
            if (board[r][c] !== prevBoard[r][c]) return true;
    return false;
}

function slideLeft() {
    let prev = board.map(r => [...r]);
    for (let r = 0; r < rows; r++) {
        let { row, mergedAt } = slide(board[r]);
        board[r] = row;
        for (let c = 0; c < columns; c++) {
            let tile = document.getElementById(r + "-" + c);
            updateTile(tile, board[r][c], mergedAt.has(c));
        }
    }
    return boardChanged(prev);
}

function slideRight() {
    let prev = board.map(r => [...r]);
    for (let r = 0; r < rows; r++) {
        let row = [...board[r]].reverse();
        let { row: slid, mergedAt } = slide(row);
        slid.reverse();
        board[r] = slid;

        // mergedAt indices are in reversed space; convert back
        let mergedAtOriginal = new Set([...mergedAt].map(i => columns - 1 - i));

        for (let c = 0; c < columns; c++) {
            let tile = document.getElementById(r + "-" + c);
            updateTile(tile, board[r][c], mergedAtOriginal.has(c));
        }
    }
    return boardChanged(prev);
}

function slideUp() {
    let prev = board.map(r => [...r]);
    for (let c = 0; c < columns; c++) {
        let col = [board[0][c], board[1][c], board[2][c], board[3][c]];
        let { row, mergedAt } = slide(col);
        for (let r = 0; r < rows; r++) {
            board[r][c] = row[r];
            let tile = document.getElementById(r + "-" + c);
            updateTile(tile, board[r][c], mergedAt.has(r));
        }
    }
    return boardChanged(prev);
}

function slideDown() {
    let prev = board.map(r => [...r]);
    for (let c = 0; c < columns; c++) {
        let col = [board[0][c], board[1][c], board[2][c], board[3][c]].reverse();
        let { row: slid, mergedAt } = slide(col);
        slid.reverse();
        let mergedAtOriginal = new Set([...mergedAt].map(i => rows - 1 - i));

        for (let r = 0; r < rows; r++) {
            board[r][c] = slid[r];
            let tile = document.getElementById(r + "-" + c);
            updateTile(tile, board[r][c], mergedAtOriginal.has(r));
        }
    }
    return boardChanged(prev);
}