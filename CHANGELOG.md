# Changelog

All notable changes to this project will be documented in this file.

## [0.13.1] - 2025-11-03

### Fixed
- Fixed bug where "Next" button was disabled on the last question, preventing users from completing the exam
- Updated handleNext function to allow advancing past the last question to show exam results screen

### Added
- Added "Restart & Refresh" button on exam completion screen that verifies exam completion and refreshes the page to start a new exam session
- "Next" button now displays "Submit and finish exam" when on the last question
- Added confirmation dialog when attempting to finish exam with unanswered questions
- Timer automatically stops when exam is completed and displays final duration on results screen
- Exam completion now verifies all questions are answered before finishing (with option to finish anyway if some are unanswered)

## [0.13.0] - 2025-11-03

### Changed
- Refactored question loading to crawl all JSON files in the `/public/questions` folder
- Added manifest.json file to list all question files to load
- Updated question loading logic to handle both JSON formats (object with `questions` property and direct array)
- Questions from all files are now merged before selecting 40 random questions for the exam

## [0.12.0] - 2025-01-26

### Changed
- Modified exam to randomly select 40 questions (or fewer if less available) from the question pool on each exam attempt
- Cleaned questions.json to remove malformed citation markers (`:contentReference[oaicite:X]{index=X}`)

## [0.1.0] - 2025-01-26

### Added
- Created React exam UI application using Vite
- Implemented Azure certification exam-style interface with header, sidebar, and main content areas
- Added question shuffling functionality for random question order
- Added answer option shuffling for each question
- Built progress tracking with visual progress bar
- Added statistics display showing answered count, correct answers, and accuracy percentage
- Implemented question navigation grid showing status of all questions (answered/unanswered, correct/incorrect)
- Added Next/Previous navigation buttons
- Added ability to jump to any question via the navigation grid
- Built answer submission and scoring functionality
- Added explanation display after answer submission
- Implemented "Take Exam Again" feature that reshuffles questions and options
- Added responsive design for mobile devices
- Created loading spinner for data loading state
- Built completion screen with final statistics

### Technical Details
- Built with React 19.1.1 and Vite 7.1.7
- Reads questions from JSON file in public directory
- Uses Segoe UI font to match Microsoft design language
- Implements Azure blue colour scheme (#0078d4)
- Supports HTML rendering for questions, answers, and explanations
- Caches shuffled options per question to prevent re-shuffling on re-render

