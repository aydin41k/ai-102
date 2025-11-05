import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [questions, setQuestions] = useState([])
  const [shuffledQuestions, setShuffledQuestions] = useState([])
  const [shuffledOptionsMap, setShuffledOptionsMap] = useState({}) // Cache shuffled options per question
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({}) // { questionIndex: selectedAnswer }
  const [submittedAnswers, setSubmittedAnswers] = useState({}) // Track which answers were submitted
  const [score, setScore] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [showExplanation, setShowExplanation] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0) // Timer in seconds
  const [examStartTime, setExamStartTime] = useState(Date.now()) // Track when exam started
  const [isTimerStopped, setIsTimerStopped] = useState(false) // Track if timer should be stopped
  const [finalElapsedTime, setFinalElapsedTime] = useState(0) // Store final time when exam finishes

  // Timer effect
  useEffect(() => {
    if (isTimerStopped) return // Stop timer if exam is finished
    
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - examStartTime) / 1000))
    }, 1000)
    return () => clearInterval(timer)
  }, [examStartTime, isTimerStopped])

  // Format time display
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  // Shuffle answer options for a question (pure function)
  const shuffleOptions = (question) => {
    const options = [...question.answer_options]
    const correctAnswer = question.correct_answer_choice
    
    // Create a shuffled array
    const shuffled = options.sort(() => Math.random() - 0.5)
    
    // Create a mapping from old choice letters to new choice letters
    const choiceMapping = {}
    const correctChoice = correctAnswer.charAt(0)
    
    shuffled.forEach((option, index) => {
      const oldChoice = option.charAt(0)
      const newChoice = String.fromCharCode(65 + index) // A, B, C, D
      choiceMapping[newChoice] = oldChoice
      
      // Replace the choice letter in the option
      const optionText = option.substring(option.indexOf('.'))
      shuffled[index] = newChoice + optionText
    })
    
    return { shuffledOptions: shuffled, correctAnswerInShuffled: Object.keys(choiceMapping).find(key => choiceMapping[key] === correctChoice) }
  }

  // Load questions from all files in the questions folder
  useEffect(() => {
    // First, load the manifest to get list of question files
    fetch('/questions/manifest.json')
      .then(res => res.json())
      .then(manifest => {
        // Load all question files in parallel
        const filePromises = manifest.questionFiles.map(filename => 
          fetch(`/questions/${filename}`)
            .then(res => res.json())
            .then(data => {
              // Handle both formats: { "questions": [...] } and [...]
              if (Array.isArray(data)) {
                return data
              } else if (data.questions && Array.isArray(data.questions)) {
                return data.questions
              } else {
                console.warn(`Unexpected format in ${filename}`, data)
                return []
              }
            })
            .catch(err => {
              console.error(`Failed to load ${filename}:`, err)
              return [] // Return empty array on error to continue loading other files
            })
        )
        
        // Wait for all files to load and merge questions
        return Promise.all(filePromises)
          .then(questionArrays => {
            // Flatten and merge all questions from all files
            const allQuestions = questionArrays.flat()
            setQuestions(allQuestions)
            console.log(`Loaded ${allQuestions.length} questions`)
            
            // Select 40 random questions (or fewer if less available) and shuffle them
            const count = Math.min(40, allQuestions.length)
            const selectedQuestions = []
            const indices = new Set()
            
            // Pick random unique indices
            while (indices.size < count) {
              const randomIndex = Math.floor(Math.random() * allQuestions.length)
              if (!indices.has(randomIndex)) {
                indices.add(randomIndex)
                selectedQuestions.push(allQuestions[randomIndex])
              }
            }
            
            // Shuffle the selected questions
            const shuffled = selectedQuestions.sort(() => Math.random() - 0.5)
            setShuffledQuestions(shuffled)
            
            // Shuffle answer options for all questions and cache them
            const optionsMap = {}
            shuffled.forEach((question, idx) => {
              const { shuffledOptions, correctAnswerInShuffled } = shuffleOptions(question)
              optionsMap[idx] = { shuffledOptions, correctAnswerInShuffled }
            })
            setShuffledOptionsMap(optionsMap)
            
            setIsLoading(false)
          })
      })
      .catch(err => {
        console.error('Failed to load question manifest:', err)
        setIsLoading(false)
      })
  }, [])

  const currentQuestion = shuffledQuestions[currentQuestionIndex]
  const currentShuffledOptions = shuffledOptionsMap[currentQuestionIndex] || { shuffledOptions: [], correctAnswerInShuffled: '' }
  
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading exam questions...</p>
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="completion-container">
        <h1>Exam Complete!</h1>
        <div className="stats-box">
          <div className="stat-item">
            <div className="stat-label">Total Questions</div>
            <div className="stat-value">{shuffledQuestions.length}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Answered</div>
            <div className="stat-value">{Object.keys(submittedAnswers).length}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Correct</div>
            <div className="stat-value">{score}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Score</div>
            <div className="stat-value">
              {Object.keys(submittedAnswers).length > 0 
                ? ((score / Object.keys(submittedAnswers).length) * 100).toFixed(1)
                : 0}%
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Time Taken</div>
            <div className="stat-value">{formatTime(finalElapsedTime || elapsedTime)}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button 
            className="primary-button"
            onClick={() => {
              setCurrentQuestionIndex(0)
              setAnswers({})
              setSubmittedAnswers({})
              setScore(0)
              setShowExplanation(false)
              setElapsedTime(0)
              setFinalElapsedTime(0)
              setIsTimerStopped(false)
              setExamStartTime(Date.now())
              // Select 40 new random questions (or fewer if less available) and shuffle them
              const count = Math.min(40, questions.length)
              const selectedQuestions = []
              const indices = new Set()
              
              while (indices.size < count) {
                const randomIndex = Math.floor(Math.random() * questions.length)
                if (!indices.has(randomIndex)) {
                  indices.add(randomIndex)
                  selectedQuestions.push(questions[randomIndex])
                }
              }
              
              const shuffled = selectedQuestions.sort(() => Math.random() - 0.5)
              setShuffledQuestions(shuffled)
              // Reshuffle answer options for all questions
              const optionsMap = {}
              shuffled.forEach((question, idx) => {
                const { shuffledOptions, correctAnswerInShuffled } = shuffleOptions(question)
                optionsMap[idx] = { shuffledOptions, correctAnswerInShuffled }
              })
              setShuffledOptionsMap(optionsMap)
            }}
          >
            Take Exam Again
          </button>
          <button 
            className="secondary-button"
            onClick={() => {
              // Verify exam is complete
              const isComplete = currentQuestionIndex >= shuffledQuestions.length
              const hasResults = shuffledQuestions.length > 0 && Object.keys(submittedAnswers).length > 0
              
              if (isComplete && hasResults) {
                // Refresh the page to start fresh
                window.location.reload()
              } else {
                console.warn('Exam completion verification failed')
              }
            }}
          >
            Restart & Refresh
          </button>
        </div>
      </div>
    )
  }

  const { shuffledOptions, correctAnswerInShuffled } = currentShuffledOptions
  const currentAnswer = answers[currentQuestionIndex]
  const isAnswered = submittedAnswers.hasOwnProperty(currentQuestionIndex)

  const handleAnswerSelect = (answer) => {
    if (!isAnswered) {
      setAnswers({
        ...answers,
        [currentQuestionIndex]: answer
      })
    }
  }

  const handleSubmit = () => {
    if (!currentAnswer) return
    
    setSubmittedAnswers({
      ...submittedAnswers,
      [currentQuestionIndex]: currentAnswer
    })
    
    // Check if correct
    if (currentAnswer === correctAnswerInShuffled) {
      setScore(score + 1)
    }
    
    setShowExplanation(true)
  }

  const handleSkip = () => {
    setShowExplanation(false)
    setCurrentQuestionIndex(Math.min(currentQuestionIndex + 1, shuffledQuestions.length - 1))
  }

  const handleNext = () => {
    if (currentQuestionIndex < shuffledQuestions.length - 1) {
      setShowExplanation(false)
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else if (currentQuestionIndex === shuffledQuestions.length - 1) {
      // On last question, check if all questions are answered
      const allAnswered = Object.keys(submittedAnswers).length === shuffledQuestions.length
      
      if (!allAnswered) {
        // Ask for confirmation if not all questions are answered
        const unansweredCount = shuffledQuestions.length - Object.keys(submittedAnswers).length
        const confirmFinish = confirm(
          `You have ${unansweredCount} unanswered question${unansweredCount > 1 ? 's' : ''}. Do you want to finish the exam anyway?`
        )
        
        if (!confirmFinish) {
          // User chose not to finish, stay on current question
          return
        }
      }
      
      // Stop the timer and store final time
      const finalTime = Math.floor((Date.now() - examStartTime) / 1000)
      setFinalElapsedTime(finalTime)
      setIsTimerStopped(true)
      
      // Advance past the end to show results
      setShowExplanation(false)
      setCurrentQuestionIndex(shuffledQuestions.length)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setShowExplanation(false)
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleReviewQuestion = (index) => {
    setCurrentQuestionIndex(index)
    setShowExplanation(false)
  }

  const handleRemoveQuestion = async () => {
    if (!confirm('Are you sure you want to remove this question from the question bank permanently?')) {
      return
    }
    
    try {
      // Find and remove the question from the original questions array
      const questionToRemove = shuffledQuestions[currentQuestionIndex]
      const updatedQuestions = questions.filter((q, idx) => {
        // Compare by question text to find the original question
        return q.question !== questionToRemove.question
      })
      
      // Save to local storage as fallback
      localStorage.setItem('questions', JSON.stringify(updatedQuestions))
      
      // Update the current exam by removing this question
      const remainingQuestions = shuffledQuestions.filter((q, idx) => idx !== currentQuestionIndex)
      setShuffledQuestions(remainingQuestions)
      
      // Update options map
      const newOptionsMap = {}
      remainingQuestions.forEach((question, idx) => {
        const { shuffledOptions, correctAnswerInShuffled } = shuffleOptions(question)
        newOptionsMap[idx] = { shuffledOptions, correctAnswerInShuffled }
      })
      setShuffledOptionsMap(newOptionsMap)
      
      // Adjust current index if needed
      if (currentQuestionIndex >= remainingQuestions.length) {
        setCurrentQuestionIndex(Math.max(0, remainingQuestions.length - 1))
      }
      
      // Remove from answers and submitted answers for indices > current
      const newAnswers = {}
      const newSubmittedAnswers = {}
      Object.keys(answers).forEach(key => {
        const idx = parseInt(key)
        if (idx < currentQuestionIndex) {
          newAnswers[key] = answers[key]
        } else if (idx > currentQuestionIndex) {
          newAnswers[(idx - 1).toString()] = answers[key]
        }
      })
      Object.keys(submittedAnswers).forEach(key => {
        const idx = parseInt(key)
        if (idx < currentQuestionIndex) {
          newSubmittedAnswers[key] = submittedAnswers[key]
        } else if (idx > currentQuestionIndex) {
          newSubmittedAnswers[(idx - 1).toString()] = submittedAnswers[key]
        }
      })
      setAnswers(newAnswers)
      setSubmittedAnswers(newSubmittedAnswers)
      
      // Update global questions state
      setQuestions(updatedQuestions)
      
      alert('Question removed successfully!')
    } catch (error) {
      console.error('Failed to remove question:', error)
      alert('Failed to remove question. Please try again.')
    }
  }

  // Calculate percentage of answered questions
  const answeredCount = Object.keys(submittedAnswers).length
  const totalQuestions = shuffledQuestions.length
  const progressPercentage = (answeredCount / totalQuestions) * 100
  const accuracy = answeredCount > 0 ? (score / answeredCount * 100).toFixed(1) : 0

  return (
    <div className="exam-container">
      <header className="exam-header">
        <div className="header-left">
          <h2>Azure AI Engineer Certification Exam</h2>
        </div>
        <div className="header-right">
          <div className="time-info">{formatTime(elapsedTime)}</div>
        </div>
      </header>

      <div className="exam-body">
        <aside className="exam-sidebar">
          <div className="progress-section">
            <h3>Progress</h3>
            <div className="progress-bar-container">
              <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
            </div>
            <p className="progress-text">{answeredCount} of {totalQuestions} answered</p>
          </div>

          <div className="stats-section">
            <h3>Stats</h3>
            <div className="stat-box">
              <div className="stat-label">Correct</div>
              <div className="stat-value">{score}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Accuracy</div>
              <div className="stat-value">{accuracy}%</div>
            </div>
          </div>

          <div className="question-nav">
            <h3>Questions</h3>
            <div className="question-grid">
              {shuffledQuestions.map((q, idx) => {
                const answered = submittedAnswers.hasOwnProperty(idx)
                const isCurrent = idx === currentQuestionIndex
                const shuffledOpts = shuffledOptionsMap[idx]
                const isCorrect = answered && shuffledOpts && submittedAnswers[idx] === shuffledOpts.correctAnswerInShuffled
                
                return (
                  <button
                    key={idx}
                    className={`question-number ${answered ? (isCorrect ? 'correct' : 'incorrect') : 'unanswered'} ${isCurrent ? 'current' : ''}`}
                    onClick={() => handleReviewQuestion(idx)}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        <main className="exam-main">
          <div className="question-section">
            <div className="question-header">
              <span className="question-number-badge">Question {currentQuestionIndex + 1} of {totalQuestions}</span>
              <button 
                className="danger-button hidden"
                onClick={handleRemoveQuestion}
                style={{ marginLeft: '1rem' }}
                title="Remove this question permanently"
              >
                🗑️ Remove
              </button>
            </div>

            <div 
              className="question-text"
              dangerouslySetInnerHTML={{ __html: currentQuestion.question }}
            />

            <div className="answer-options">
              {shuffledOptions.map((option, idx) => {
                const choiceLetter = option.charAt(0)
                const isSelected = currentAnswer === choiceLetter
                const isSubmitted = isAnswered
                const isCorrect = choiceLetter === correctAnswerInShuffled
                
                return (
                  <button
                    key={idx}
                    className={`answer-option ${
                      isSelected ? 'selected' : ''
                    } ${
                      isSubmitted 
                        ? (isCorrect ? 'correct' : isSelected ? 'incorrect' : '') 
                        : ''
                    }`}
                    onClick={() => handleAnswerSelect(choiceLetter)}
                    disabled={isSubmitted}
                  >
                    <span 
                      className="option-text"
                      dangerouslySetInnerHTML={{ __html: option }}
                    />
                  </button>
                )
              })}
            </div>

            {showExplanation && (
              <div className="explanation-box">
                <h4>Explanation</h4>
                <div 
                  className="explanation-text"
                  dangerouslySetInnerHTML={{ __html: currentQuestion.explanation }}
                />
              </div>
            )}
          </div>

          <div className="exam-footer">
            <button 
              className="secondary-button"
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
            >
              ← Previous
            </button>
            
            <div className="footer-center">
              {!isAnswered && (
                <button 
                  className="primary-button"
                  onClick={handleSubmit}
                  disabled={!currentAnswer}
                >
                  Submit Answer
                </button>
              )}
              {!isAnswered && currentAnswer && (
                <button 
                  className="secondary-button"
                  onClick={handleSkip}
                  style={{ marginLeft: '10px' }}
                >
                  Skip
                </button>
              )}
              {isAnswered && (
                <button 
                  className="primary-button"
                  onClick={handleNext}
                >
                  {currentQuestionIndex === totalQuestions - 1 ? 'Submit and finish exam' : 'Next →'}
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
