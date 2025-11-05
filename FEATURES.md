# Exam UI Features

## Core Functionality

### Question Management
- **Loading**: Questions loaded from `public/questions.json` on app start
- **Shuffling**: Questions shuffled into random order on each exam attempt
- **Navigation**: Move through questions with Previous/Next buttons or jump to any question

### Answer Handling
- **Option Shuffling**: Answer options shuffled for each question (A/B/C/D randomized)
- **Selection**: Click an answer to select it (highlighted in blue)
- **Submission**: Submit button appears when an answer is selected
- **Skip**: Option to skip questions without answering
- **Feedback**: Immediate visual feedback showing correct (green) or incorrect (red) after submission

### Progress Tracking
- **Progress Bar**: Visual bar showing percentage of questions answered
- **Statistics Panel**:
  - Number of correct answers
  - Accuracy percentage (correct/answered)
  - Total questions
  - Questions answered
- **Question Grid**: 
  - Shows all question numbers
  - Current question highlighted in blue
  - Correct answers in green
  - Incorrect answers in red
  - Unanswered questions in white

### User Experience
- **Explanations**: Show explanation after submitting an answer
- **Re-attempt**: "Take Exam Again" reshuffles everything for a fresh attempt
- **Navigation Lock**: Questions become read-only after submission
- **No Time Limit**: Take as long as needed to answer

### Visual Design
- **Azure Theme**: Uses Azure blue (#0078d4) matching Microsoft certification exams
- **Clean Layout**: Three-column layout (header, sidebar, main content)
- **Responsive**: Adapts to mobile, tablet, and desktop screens
- **Professional**: Clean, modern interface with Microsoft design language

### Technical Features
- **Caching**: Shuffled options cached to prevent re-shuffling on re-render
- **State Management**: Proper React state management for all exam data
- **Loading States**: Loading spinner while fetching questions
- **Error Handling**: Graceful error handling for failed requests
- **HTML Rendering**: Supports HTML formatting in questions and explanations

## UI Components

### Header
- Exam title
- Time information (no time limit)

### Sidebar
- Progress bar
- Statistics cards
- Question navigation grid

### Main Content
- Question counter badge
- Question text (HTML rendered)
- Answer options (buttons)
- Explanation box (after submission)

### Footer
- Previous button
- Submit/Skip/Next buttons
- Action buttons

### Completion Screen
- Final statistics
- Take Exam Again button

## Data Flow

1. **Load**: Questions fetched from JSON file
2. **Shuffle**: Questions and options shuffled once on load
3. **Display**: Current question shown with shuffled options
4. **Select**: User selects an answer
5. **Submit**: Answer submitted and checked against correct answer
6. **Score**: Score updated if correct
7. **Explain**: Explanation shown
8. **Navigate**: Move to next question or review
9. **Complete**: When all done, show completion screen

## Browser Compatibility

Built with modern web standards and works in:
- Chrome/Edge (Chromium)
- Firefox
- Safari
- Mobile browsers

## Performance

- Fast initial load
- Smooth transitions
- Responsive interactions
- No unnecessary re-renders
- Optimized shuffling (done once, cached)

