import React, { useState, useEffect, useRef } from 'react'
import './Game.css'

const Game = () => {
  const [targetNumber, setTargetNumber] = useState(null)
  const [userGuess, setUserGuess] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('')
  const [gameHistory, setGameHistory] = useState([])
  const [gameStarted, setGameStarted] = useState(false)
  const [bestScore, setBestScore] = useState(null)
  const [hints, setHints] = useState([])
  const [animations, setAnimations] = useState([])
  const [difficulty, setDifficulty] = useState('medium')
  const inputRef = useRef(null)

  const difficultySettings = {
    easy: { max: 50, name: 'Легкий', color: '#4CAF50' },
    medium: { max: 100, name: 'Средний', color: '#FF9800' },
    hard: { max: 200, name: 'Сложный', color: '#F44336' }
  }

  // Инициализация игры
  const startGame = () => {
    const { max } = difficultySettings[difficulty]
    const newTargetNumber = Math.floor(Math.random() * max) + 1
    setTargetNumber(newTargetNumber)
    setUserGuess('')
    setAttempts(0)
    setMessage(`🎯 Я загадал число от 1 до ${max}. Попробуй угадать!`)
    setGameStarted(true)
    setHints([])
    setAnimations(['bounce'])
    
    setTimeout(() => {
      setAnimations([])
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }, 1000)
  }

  // Генерация подсказок
  const generateHint = (guess, target, attemptsCount) => {
    const difference = Math.abs(target - guess)
    const newHints = []

    if (attemptsCount === 3) {
      const isEven = target % 2 === 0
      newHints.push({
        type: 'even',
        text: `💡 Число ${isEven ? 'чётное' : 'нечётное'}`,
        emoji: isEven ? '🔢' : '❓'
      })
    }

    if (attemptsCount === 5) {
      const range = target < difficultySettings[difficulty].max / 2 ? 
        `меньше ${Math.floor(difficultySettings[difficulty].max / 2)}` : 
        `больше или равно ${Math.floor(difficultySettings[difficulty].max / 2)}`
      newHints.push({
        type: 'range',
        text: `🎯 Число ${range}`,
        emoji: '🎯'
      })
    }

    if (attemptsCount >= 7) {
      if (difference > 20) {
        newHints.push({
          type: 'hotcold',
          text: `🥶 Очень холодно! (разница > 20)`,
          emoji: '🥶'
        })
      } else if (difference > 10) {
        newHints.push({
          type: 'hotcold',
          text: `😅 Холодно (разница > 10)`,
          emoji: '😅'
        })
      } else if (difference > 5) {
        newHints.push({
          type: 'hotcold',
          text: `🌤 Тепло (разница > 5)`,
          emoji: '🌤'
        })
      } else if (difference > 2) {
        newHints.push({
          type: 'hotcold',
          text: `🔥 Горячо! (разница ≤ 5)`,
          emoji: '🔥'
        })
      } else {
        newHints.push({
          type: 'hotcold',
          text: `🧨 ОЧЕНЬ ГОРЯЧО! (разница ≤ 2)`,
          emoji: '🧨'
        })
      }
    }

    // Математические подсказки
    if (attemptsCount >= 4) {
      if (target % 5 === 0) {
        newHints.push({
          type: 'math',
          text: `🧮 Число делится на 5`,
          emoji: '🧮'
        })
      }
      if (target % 3 === 0) {
        newHints.push({
          type: 'math',
          text: `📐 Число делится на 3`,
          emoji: '📐'
        })
      }
    }

    setHints(prev => [...new Set([...prev, ...newHints])])
  }

  // Обработка отправки предположения
  const handleSubmit = (e) => {
    e.preventDefault()
    
    const guess = parseInt(userGuess)
    const { max } = difficultySettings[difficulty]
    
    if (isNaN(guess) || guess < 1 || guess > max) {
      setAnimations(['shake'])
      setMessage(`❌ Пожалуйста, введите число от 1 до ${max}!`)
      setTimeout(() => setAnimations([]), 500)
      return
    }

    const newAttempts = attempts + 1
    setAttempts(newAttempts)

    // Генерация подсказок
    generateHint(guess, targetNumber, newAttempts)

    // Проверка угадал ли пользователь
    if (guess === targetNumber) {
      setAnimations(['celebrate'])
      const successMessage = `🎉 УРА! Ты угадал число ${targetNumber} за ${newAttempts} попыток!`
      setMessage(successMessage)
      
      setGameHistory(prev => [...prev, { 
        target: targetNumber, 
        attempts: newAttempts,
        date: new Date().toLocaleString(),
        difficulty: difficulty
      }])
      
      if (!bestScore || newAttempts < bestScore) {
        setBestScore(newAttempts)
        localStorage.setItem('bestScore', newAttempts.toString())
      }
      
      setGameStarted(false)
    } else if (guess < targetNumber) {
      setAnimations(['pulse'])
      setMessage(`📈 Слишком маленькое! Попытка: ${newAttempts}`)
      setTimeout(() => setAnimations([]), 300)
    } else {
      setAnimations(['pulse'])
      setMessage(`📉 Слишком большое! Попытка: ${newAttempts}`)
      setTimeout(() => setAnimations([]), 300)
    }

    setUserGuess('')
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  // Быстрые подсказки
  const quickHint = () => {
    if (!gameStarted || attempts < 2) return
    
    const hintTypes = [
      `🔍 Число между 1 и ${difficultySettings[difficulty].max}`,
      `💭 Попробуй метод половинного деления!`,
      `🎲 Не бойся экспериментировать с числами`,
      `📊 Анализируй предыдущие попытки`,
      `⚡ Используй логику, а не случайность`
    ]
    
    const randomHint = hintTypes[Math.floor(Math.random() * hintTypes.length)]
    setHints(prev => [...prev, {
      type: 'quick',
      text: randomHint,
      emoji: '💡'
    }])
  }

  // Загрузка лучшего результата
  useEffect(() => {
    const savedBestScore = localStorage.getItem('bestScore')
    if (savedBestScore) {
      setBestScore(parseInt(savedBestScore))
    }
  }, [])

  const resetGame = () => {
    setTargetNumber(null)
    setUserGuess('')
    setAttempts(0)
    setMessage('')
    setGameStarted(false)
    setHints([])
    setAnimations([])
  }

  const getProgress = () => {
    const maxAttempts = 15
    return Math.min((attempts / maxAttempts) * 100, 100)
  }

  return (
    <div className={`game-container ${animations.join(' ')}`}>
      <div className="game-header">
        <h1>🎯 Угадай Число</h1>
        <div className="difficulty-selector">
          <label>Уровень сложности:</label>
          <select 
            value={difficulty} 
            onChange={(e) => setDifficulty(e.target.value)}
            disabled={gameStarted}
          >
            <option value="easy">🥦 Легкий (1-50)</option>
            <option value="medium">🎯 Средний (1-100)</option>
            <option value="hard">🔥 Сложный (1-200)</option>
          </select>
        </div>
      </div>

      {bestScore && (
        <div className="best-score" style={{borderLeftColor: difficultySettings[difficulty].color}}>
          🏆 Лучший результат: {bestScore} попыток
        </div>
      )}

      {!gameStarted && attempts === 0 && (
        <div className="welcome-screen">
          <div className="welcome-content">
            <h2>Добро пожаловать в игру!</h2>
            <p>Я загадаю число от 1 до {difficultySettings[difficulty].max}, а ты попробуешь его угадать.</p>
            <div className="features">
              <div className="feature">💡 Умные подсказки</div>
              <div className="feature">🎯 3 уровня сложности</div>
              <div className="feature">🏆 Система рекордов</div>
              <div className="feature">📊 Детальная статистика</div>
            </div>
            <button onClick={startGame} className="start-button glow">
              🚀 Начать игру
            </button>
          </div>
        </div>
      )}

      {gameStarted && (
        <div className="game-screen">
          <div className="progress-container">
            <div className="progress-label">Прогресс: {attempts}/15 попыток</div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: `${getProgress()}%`,
                  backgroundColor: difficultySettings[difficulty].color
                }}
              ></div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="guess-form">
            <input
              ref={inputRef}
              type="number"
              value={userGuess}
              onChange={(e) => setUserGuess(e.target.value)}
              placeholder={`Введите число от 1 до ${difficultySettings[difficulty].max}`}
              min="1"
              max={difficultySettings[difficulty].max}
              className="guess-input"
              autoFocus
            />
            <button type="submit" className="guess-button">
              🔍 Проверить
            </button>
          </form>

          <button onClick={quickHint} className="hint-button" disabled={attempts < 2}>
            💡 Быстрая подсказка
          </button>
        </div>
      )}

      {message && (
        <div className={`message ${message.includes('🎉') ? 'success' : 
                         message.includes('❌') ? 'error' : 'info'}`}>
          {message}
        </div>
      )}

      {attempts > 0 && (
        <div className="stats">
          <div className="stat">
            <span>🎯 Попыток:</span>
            <strong>{attempts}</strong>
          </div>
          <div className="stat">
            <span>⚡ Сложность:</span>
            <strong style={{color: difficultySettings[difficulty].color}}>
              {difficultySettings[difficulty].name}
            </strong>
          </div>
          <div className="stat">
            <span>📈 Диапазон:</span>
            <strong>1-{difficultySettings[difficulty].max}</strong>
          </div>
        </div>
      )}

      {hints.length > 0 && (
        <div className="hints-container">
          <h3>💡 Активные подсказки:</h3>
          <div className="hints-list">
            {hints.slice(-4).map((hint, index) => (
              <div key={index} className={`hint ${hint.type}`}>
                <span className="hint-emoji">{hint.emoji}</span>
                <span className="hint-text">{hint.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!gameStarted && attempts > 0 && (
        <div className="action-buttons">
          <button onClick={startGame} className="restart-button">
            🔄 Играть снова
          </button>
          <button onClick={resetGame} className="reset-button">
            🏠 Новая игра
          </button>
        </div>
      )}

      {gameHistory.length > 0 && (
        <div className="history">
          <h3>📊 История последних игр:</h3>
          <div className="history-list">
            {gameHistory.slice(-5).reverse().map((game, index) => (
              <div key={index} className="history-item">
                <div className="history-main">
                  <span className="history-number">Число: {game.target}</span>
                  <span className="history-attempts">{game.attempts} попыток</span>
                </div>
                <div className="history-details">
                  <span className="history-difficulty" style={{color: difficultySettings[game.difficulty].color}}>
                    {difficultySettings[game.difficulty].name}
                  </span>
                  <span className="history-date">{game.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Game