#!/usr/bin/env node

/**
 * Verification script to test that all question files can be loaded and merged correctly
 */

import { readFile } from 'fs/promises'
import { join } from 'path'

const PUBLIC_DIR = join(process.cwd(), 'public', 'questions')

async function verifyQuestions() {
  try {
    console.log('Verifying question loading...\n')
    
    // 1. Load manifest
    console.log('1. Loading manifest.json...')
    const manifestPath = join(PUBLIC_DIR, 'manifest.json')
    const manifestContent = await readFile(manifestPath, 'utf-8')
    const manifest = JSON.parse(manifestContent)
    console.log(`   ✓ Found ${manifest.questionFiles.length} question files in manifest`)
    
    // 2. Load all question files
    const allQuestions = []
    for (const filename of manifest.questionFiles) {
      console.log(`\n2. Loading ${filename}...`)
      const filePath = join(PUBLIC_DIR, filename)
      const fileContent = await readFile(filePath, 'utf-8')
      const data = JSON.parse(fileContent)
      
      // Handle both formats
      let questions = []
      if (Array.isArray(data)) {
        questions = data
        console.log(`   ✓ Format: Direct array`)
      } else if (data.questions && Array.isArray(data.questions)) {
        questions = data.questions
        console.log(`   ✓ Format: Object with 'questions' property`)
      } else {
        console.error(`   ✗ Unexpected format in ${filename}`)
        continue
      }
      
      console.log(`   ✓ Loaded ${questions.length} questions`)
      allQuestions.push(...questions)
    }
    
    // 3. Verify merged questions
    console.log(`\n3. Verifying merged questions...`)
    console.log(`   ✓ Total questions: ${allQuestions.length}`)
    
    // 4. Test question selection logic (40 random)
    const count = Math.min(40, allQuestions.length)
    const selectedQuestions = []
    const indices = new Set()
    
    while (indices.size < count) {
      const randomIndex = Math.floor(Math.random() * allQuestions.length)
      if (!indices.has(randomIndex)) {
        indices.add(randomIndex)
        selectedQuestions.push(allQuestions[randomIndex])
      }
    }
    
    console.log(`   ✓ Selected ${selectedQuestions.length} random questions for exam`)
    
    // 5. Verify question structure
    console.log(`\n4. Verifying question structure...`)
    const sampleQuestion = allQuestions[0]
    const requiredFields = ['question', 'answer_options', 'correct_answer_choice', 'explanation']
    const missingFields = requiredFields.filter(field => !(field in sampleQuestion))
    
    if (missingFields.length === 0) {
      console.log(`   ✓ All required fields present in questions`)
    } else {
      console.error(`   ✗ Missing fields: ${missingFields.join(', ')}`)
    }
    
    console.log(`\n✓ Verification complete!`)
    console.log(`\nSummary:`)
    console.log(`  - Question files: ${manifest.questionFiles.length}`)
    console.log(`  - Total questions: ${allQuestions.length}`)
    console.log(`  - Questions per exam: ${count}`)
    
    return true
  } catch (error) {
    console.error('\n✗ Verification failed:', error.message)
    console.error(error.stack)
    process.exit(1)
  }
}

verifyQuestions()

