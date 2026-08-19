import { useEffect, useState } from "react";
import "./App.css";

const solvedBoard = [1, 2, 3, 4, 5, 6, 7, 8, 0];


// Create a random solvable puzzle
function createRandomPuzzle() {
  let board = [...solvedBoard];
  let emptyIndex = 8;

  for (let i = 0; i < 100; i++) {
    const row = Math.floor(emptyIndex / 3);
    const col = emptyIndex % 3;

    const possibleMoves = [];

    if (row > 0) possibleMoves.push(emptyIndex - 3);
    if (row < 2) possibleMoves.push(emptyIndex + 3);
    if (col > 0) possibleMoves.push(emptyIndex - 1);
    if (col < 2) possibleMoves.push(emptyIndex + 1);

    const randomIndex =
      possibleMoves[Math.floor(Math.random() * possibleMoves.length)];

    board[emptyIndex] = board[randomIndex];
    board[randomIndex] = 0;

    emptyIndex = randomIndex;
  }

  return board;
}


// Check whether puzzle can be solved
function isSolvable(board) {
  const numbers = board.filter((number) => number !== 0);

  let inversions = 0;

  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] > numbers[j]) {
        inversions++;
      }
    }
  }

  return inversions % 2 === 0;
}


function App() {

  // Normal random puzzle when game opens
  const [board, setBoard] = useState(createRandomPuzzle());

  const [customMode, setCustomMode] = useState(false);
  const [selectedBox, setSelectedBox] = useState(null);

  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);


  // TIMER
  useEffect(() => {

    if (!gameStarted || gameWon) {
      return;
    }

    const timer = setInterval(() => {
      setSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(timer);

  }, [gameStarted, gameWon]);


  // FORMAT TIME
  function formatTime(totalSeconds) {

    const minutes = Math.floor(totalSeconds / 60);

    const remainingSeconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  }


  // OPEN CUSTOM MODE
  function openCustomMode() {

    setCustomMode(true);

    setGameStarted(false);
    setGameWon(false);

    setSelectedBox(null);
  }


  // EXIT CUSTOM MODE
  function exitCustomMode() {

    setCustomMode(false);

    setSelectedBox(null);

    // Generate another random puzzle
    setBoard(createRandomPuzzle());
  }


  // SELECT A BOX
  function selectBox(index) {

    if (!customMode) {
      return;
    }

    setSelectedBox(index);
  }


  // CHANGE VALUE OF SELECTED BOX
  function changeValue(value) {

    if (selectedBox === null) {
      return;
    }

    const newBoard = [...board];

    // Remove this value if it already exists somewhere else
    const oldIndex = newBoard.indexOf(value);

    if (value !== 0 && oldIndex !== -1 && oldIndex !== selectedBox) {
      newBoard[oldIndex] = newBoard[selectedBox];
    }

    newBoard[selectedBox] = value;

    setBoard(newBoard);
  }


  // CONFIRM CUSTOM PUZZLE
  function confirmCustomPuzzle() {

    const numbers = board.filter((number) => number !== 0);

    // Must have exactly 1-8
    const uniqueNumbers = new Set(numbers);

    if (
      numbers.length !== 8 ||
      uniqueNumbers.size !== 8 ||
      !numbers.every((number) => number >= 1 && number <= 8)
    ) {
      alert("Please use every number from 1 to 8 exactly once.");
      return;
    }

    if (!isSolvable(board)) {
      alert("This puzzle cannot be solved. Change the arrangement.");
      return;
    }

    setCustomMode(false);
    setSelectedBox(null);

    setMoves(0);
    setSeconds(0);

    setGameWon(false);
    setGameStarted(true);
  }


  // START RANDOM GAME
  function startRandomGame() {

    setMoves(0);
    setSeconds(0);

    setGameWon(false);
    setGameStarted(true);
  }


  // MOVE TILE DURING GAME
  function moveTile(index) {

    if (!gameStarted || gameWon) {
      return;
    }

    const emptyIndex = board.indexOf(0);

    const row = Math.floor(index / 3);
    const col = index % 3;

    const emptyRow = Math.floor(emptyIndex / 3);
    const emptyCol = emptyIndex % 3;

    const rowDifference = Math.abs(row - emptyRow);
    const colDifference = Math.abs(col - emptyCol);

    // Tile must be next to empty space
    if (rowDifference + colDifference === 1) {

      const newBoard = [...board];

      newBoard[emptyIndex] = board[index];
      newBoard[index] = 0;

      const newMoves = moves + 1;

      setBoard(newBoard);
      setMoves(newMoves);

      checkWin(newBoard);
    }
  }


  // CHECK WIN
  function checkWin(newBoard) {

    const won = newBoard.every(
      (value, index) => value === solvedBoard[index]
    );

    if (won) {
      setGameWon(true);
    }
  }


  // NEW RANDOM GAME
  function newGame() {

    setBoard(createRandomPuzzle());

    setGameStarted(false);
    setGameWon(false);

    setMoves(0);
    setSeconds(0);

    setCustomMode(false);
    setSelectedBox(null);
  }


  return (

    <div className="app">

      <main className="game-container">


        {/* HEADER */}

        <header className="header">

          <div>

            <p className="small-title">
              BRAIN TRAINER
            </p>

            <h1>
              8<span>Puzzle</span>
            </h1>

          </div>


          <button
            className="custom-button"
            onClick={openCustomMode}
            disabled={gameStarted}
          >
            🧩 Custom
          </button>

        </header>


        {/* CUSTOM MODE */}

        {customMode && (

          <section className="game-card">

            <div className="intro">

              <h2>
                Customize Your Puzzle
              </h2>

              <p>
                Select a box and choose the number
                you want to place there.
              </p>

            </div>


            {/* CUSTOM BOARD */}

            <div className="board">

              {board.map((tile, index) => (

                <button
                  key={index}
                  className={`tile ${
                    tile === 0 ? "empty" : ""
                  } ${
                    selectedBox === index
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => selectBox(index)}
                >

                  {tile !== 0 && tile}

                </button>

              ))}

            </div>


            {/* NUMBER SELECTOR */}

            <div className="number-selector">

              <p>
                {selectedBox === null
                  ? "Select a box first"
                  : `Box ${selectedBox + 1} selected`}
              </p>


              <div className="number-buttons">

                {[1, 2, 3, 4, 5, 6, 7, 8].map(
                  (number) => (

                    <button
                      key={number}
                      onClick={() =>
                        changeValue(number)
                      }
                    >
                      {number}
                    </button>

                  )
                )}


                {/* EMPTY */}

                <button
                  onClick={() => changeValue(0)}
                >
                  ⬜
                </button>

              </div>

            </div>


            {/* CUSTOM CONTROLS */}

            <div className="controls">

              <button
                className="secondary-btn"
                onClick={exitCustomMode}
              >
                ← Cancel
              </button>


              <button
                className="new-game-btn"
                onClick={confirmCustomPuzzle}
              >
                ✓ Confirm & Play
              </button>

            </div>

          </section>

        )}


        {/* NORMAL RANDOM SCREEN */}

        {!customMode &&
          !gameStarted &&
          !gameWon && (

          <section className="game-card">

            <div className="intro">

              <h2>
                Ready to Play?
              </h2>

              <p>
                A random puzzle has been created
                for you.
              </p>

            </div>


            <div className="board">

              {board.map((tile, index) => (

                <button
                  key={index}
                  className={`tile ${
                    tile === 0 ? "empty" : ""
                  }`}
                >
                  {tile !== 0 && tile}
                </button>

              ))}

            </div>


            <div className="setup-info">

              <div>
                🎲 Random Puzzle
              </div>

              <div>
                🧩 Or create your own
              </div>

            </div>


            <div className="controls">

              <button
                className="secondary-btn"
                onClick={newGame}
              >
                🎲 New Puzzle
              </button>

              <button
                className="new-game-btn"
                onClick={startRandomGame}
              >
                ▶ Start Game
              </button>

            </div>

          </section>

        )}


        {/* PLAYING */}

        {gameStarted && !gameWon && (

          <section className="game-card">

            <div className="game-top">

              <div className="stat">

                <span>⏱️</span>

                <div>
                  <small>TIME</small>
                  <strong>
                    {formatTime(seconds)}
                  </strong>
                </div>

              </div>


              <div className="stat">

                <span>🎯</span>

                <div>
                  <small>MOVES</small>
                  <strong>
                    {moves}
                  </strong>
                </div>

              </div>


              <div className="stat">

                <span>🧩</span>

                <div>
                  <small>MODE</small>
                  <strong>
                    {customMode
                      ? "Custom"
                      : "Random"}
                  </strong>
                </div>

              </div>

            </div>


            <div className="board">

              {board.map((tile, index) => (

                <button
                  key={index}
                  className={`tile ${
                    tile === 0 ? "empty" : ""
                  }`}
                  onClick={() => moveTile(index)}
                >
                  {tile !== 0 && tile}
                </button>

              ))}

            </div>


            <p className="playing-message">

              Arrange the numbers:

              <strong>
                {" "}1 → 2 → 3 → 4 → 5 → 6 → 7 → 8
              </strong>

            </p>


            <div className="controls">

              <button
                className="secondary-btn"
                onClick={newGame}
              >
                🏠 New Puzzle
              </button>

            </div>

          </section>

        )}


        {/* WIN SCREEN */}

        {gameWon && (

          <section className="game-card win-card">

            <div className="trophy">
              🏆
            </div>

            <h2>
              Puzzle Complete!
            </h2>

            <p className="win-message">
              You solved the puzzle!
            </p>


            <div className="result-grid">

              <div className="result">

                <span>🎯</span>

                <small>
                  TOTAL MOVES
                </small>

                <strong>
                  {moves}
                </strong>

              </div>


              <div className="result">

                <span>⏱️</span>

                <small>
                  COMPLETION TIME
                </small>

                <strong>
                  {formatTime(seconds)}
                </strong>

              </div>

            </div>


            <button
              className="new-game-btn full-btn"
              onClick={newGame}
            >
              🎮 Play Another Puzzle
            </button>

          </section>

        )}


          <div className="creator-credit">
  <span>Designed & developed by</span>
  <strong>Suresh</strong>
</div>

      </main>

    </div>
  );
}

export default App;