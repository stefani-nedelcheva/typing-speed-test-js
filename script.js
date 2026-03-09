const paragraphs = [
  'Great products feel simple on the surface because the hard decisions were made behind the scenes. Clear naming, readable logic, and consistent interfaces turn everyday code into software that teams can keep shipping with confidence.',
  'A small side project becomes portfolio worthy when it solves one problem well. Fast loading screens, thoughtful empty states, and a polished README often leave a stronger impression than a large unfinished application.',
  'Frontend work is more than layout. It is timing, feedback, accessibility, and trust. Tiny improvements to validation, spacing, and loading behavior make a product feel far more reliable than extra decoration ever could.',
]

const quoteElement = document.getElementById('quote')
const typingInput = document.getElementById('typingInput')
const restartButton = document.getElementById('restartButton')
const focusButton = document.getElementById('focusButton')
const timeLeftElement = document.getElementById('timeLeft')
const wpmElement = document.getElementById('wpm')
const accuracyElement = document.getElementById('accuracy')
const charactersElement = document.getElementById('characters')
const summaryElement = document.getElementById('summary')
const summaryText = document.getElementById('summaryText')

const testDuration = 60
let activeText = ''
let timer = null
let timeLeft = testDuration
let hasStarted = false

function pickParagraph() {
  return paragraphs[Math.floor(Math.random() * paragraphs.length)]
}

function renderQuote(text) {
  quoteElement.innerHTML = ''
  text.split('').forEach((character, index) => {
    const span = document.createElement('span')
    span.textContent = character

    if (index === 0) {
      span.classList.add('current')
    }

    quoteElement.appendChild(span)
  })
}

function setSummary(text) {
  summaryText.textContent = text
  summaryElement.classList.remove('hidden')
}

function getMetrics(inputValue) {
  const quoteCharacters = Array.from(quoteElement.querySelectorAll('span'))
  let correctCharacters = 0
  let typedCharacters = inputValue.length

  quoteCharacters.forEach((characterSpan, index) => {
    const typedCharacter = inputValue[index]
    characterSpan.classList.remove('correct', 'incorrect', 'current')

    if (typedCharacter == null) {
      if (index === inputValue.length) {
        characterSpan.classList.add('current')
      }

      return
    }

    if (typedCharacter === characterSpan.textContent) {
      characterSpan.classList.add('correct')
      correctCharacters += 1
    } else {
      characterSpan.classList.add('incorrect')
    }
  })

  const elapsedSeconds = Math.max(1, testDuration - timeLeft)
  const wordsTyped = correctCharacters / 5
  const wpm = Math.round(wordsTyped / (elapsedSeconds / 60))
  const accuracy = typedCharacters === 0 ? 100 : Math.round((correctCharacters / typedCharacters) * 100)

  return {
    correctCharacters,
    typedCharacters,
    wpm,
    accuracy,
    isComplete: inputValue === activeText,
  }
}

function updateStats(metrics) {
  wpmElement.textContent = metrics.wpm
  accuracyElement.textContent = `${metrics.accuracy}%`
  charactersElement.textContent = metrics.correctCharacters
}

function finishTest(metrics) {
  window.clearInterval(timer)
  timer = null
  typingInput.disabled = true

  setSummary(
    `You finished with ${metrics.wpm} WPM, ${metrics.accuracy}% accuracy, and ${metrics.correctCharacters} correct characters.`,
  )
}

function startTimer() {
  timer = window.setInterval(() => {
    timeLeft -= 1
    timeLeftElement.textContent = `${timeLeft}s`

    const metrics = getMetrics(typingInput.value)
    updateStats(metrics)

    if (timeLeft <= 0) {
      finishTest(metrics)
    }
  }, 1000)
}

function resetTest() {
  activeText = pickParagraph()
  timeLeft = testDuration
  hasStarted = false
  window.clearInterval(timer)
  timer = null

  typingInput.value = ''
  typingInput.disabled = false
  timeLeftElement.textContent = `${testDuration}s`
  wpmElement.textContent = '0'
  accuracyElement.textContent = '100%'
  charactersElement.textContent = '0'
  summaryElement.classList.add('hidden')

  renderQuote(activeText)
  typingInput.focus()
}

typingInput.addEventListener('input', () => {
  if (!hasStarted) {
    hasStarted = true
    startTimer()
  }

  const metrics = getMetrics(typingInput.value)
  updateStats(metrics)

  if (metrics.isComplete) {
    finishTest(metrics)
  }
})

restartButton.addEventListener('click', resetTest)
focusButton.addEventListener('click', () => typingInput.focus())

resetTest()
