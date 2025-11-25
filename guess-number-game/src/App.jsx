import React, { useState, useEffect } from 'react'
import Game from './components/Game'
import './App.css'

function App() {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Симуляция загрузки приложения
    const timer = setTimeout(() => {
      setIsLoaded(true)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className={`App ${isLoaded ? 'loaded' : ''}`}>
      <div className="app-background">
        <div className="floating-bubble bubble-1"></div>
        <div className="floating-bubble bubble-2"></div>
        <div className="floating-bubble bubble-3"></div>
        <div className="floating-bubble bubble-4"></div>
      </div>
      
      <div className="app-container fade-in">
        <Game />
      </div>

      <footer className="app-footer">
        <p>🎯 Игра "Угадай число" • React • 2024</p>
      </footer>
    </div>
  )
}

export default App