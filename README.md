# Azure Certification Exam UI

A React-based exam interface designed to mimic the Azure certification exam experience. This application allows exam takers to practice with questions from `questions.json`, featuring shuffled questions and answer options, progress tracking, and comprehensive statistics.

## Features

- **Question Shuffling**: Questions are presented in random order on each exam attempt
- **Answer Option Shuffling**: Answer options are shuffled for each question
- **Progress Tracking**: Visual progress bar and statistics showing answered/correct/accuracy
- **Question Navigation**: Grid view showing status of all questions with ability to jump to any question
- **Real-time Feedback**: Immediate indication of correct/incorrect answers with explanations
- **Azure-style UI**: Matches the look and feel of Microsoft Azure certification exams
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **No Time Limit**: Take your time to answer questions thoughtfully

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Ensure `questions.json` is in the `public` directory

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to the URL shown in the terminal (typically `http://localhost:5173`)

### Building for Production

To create a production build:

```bash
npm run build
```

The built files will be in the `dist` directory.

To preview the production build:

```bash
npm run preview
```

## How to Use

1. **Start Exam**: Questions will automatically load from `questions.json`
2. **Answer Questions**: Click on an answer option to select it
3. **Submit**: Click "Submit Answer" to check your answer and see the explanation
4. **Navigate**: Use Previous/Next buttons or the question grid to move between questions
5. **Review**: Correct answers show in green, incorrect in red in the question grid
6. **Track Progress**: Monitor your progress in the sidebar with statistics and progress bar
7. **Take Again**: When finished, click "Take Exam Again" to reshuffle and retry

## Project Structure

```
/
├── public/
│   ├── questions.json      # Question data
│   └── vite.svg
├── src/
│   ├── App.jsx             # Main application component
│   ├── App.css             # Application styles
│   ├── index.css           # Global styles
│   ├── main.jsx            # Entry point
│   └── assets/
├── package.json
├── vite.config.js
└── README.md
```

## Question Format

Questions are loaded from `questions.json` with the following structure:

```json
{
  "questions": [
    {
      "question": "HTML formatted question text",
      "answer_options": [
        "A. First option",
        "B. Second option",
        "C. Third option",
        "D. Fourth option"
      ],
      "correct_answer_choice": "A",
      "explanation": "HTML formatted explanation"
    }
  ]
}
```

## Technologies Used

- React 19.1.1
- Vite 7.1.7
- CSS3 (no framework dependencies)

## License

MIT
