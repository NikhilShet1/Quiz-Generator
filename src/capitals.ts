export const stateCapitals: Record<string, string> = {
  "Alabama": "Montgomery",
  "Alaska": "Juneau",
  "Arizona": "Phoenix",
  "Arkansas": "Little Rock",
  "California": "Sacramento",
  "Colorado": "Denver",
  "Connecticut": "Hartford",
  "Delaware": "Dover",
  "Florida": "Tallahassee",
  "Georgia": "Atlanta",
  "Hawaii": "Honolulu",
  "Idaho": "Boise",
  "Illinois": "Springfield",
  "Indiana": "Indianapolis",
  "Iowa": "Des Moines",
  "Kansas": "Topeka",
  "Kentucky": "Frankfort",
  "Louisiana": "Baton Rouge",
  "Maine": "Augusta",
  "Maryland": "Annapolis",
  "Massachusetts": "Boston",
  "Michigan": "Lansing",
  "Minnesota": "St. Paul",
  "Mississippi": "Jackson",
  "Missouri": "Jefferson City",
  "Montana": "Helena",
  "Nebraska": "Lincoln",
  "Nevada": "Carson City",
  "New Hampshire": "Concord",
  "New Jersey": "Trenton",
  "New Mexico": "Santa Fe",
  "New York": "Albany",
  "North Carolina": "Raleigh",
  "North Dakota": "Bismarck",
  "Ohio": "Columbus",
  "Oklahoma": "Oklahoma City",
  "Oregon": "Salem",
  "Pennsylvania": "Harrisburg",
  "Rhode Island": "Providence",
  "South Carolina": "Columbia",
  "South Dakota": "Pierre",
  "Tennessee": "Nashville",
  "Texas": "Austin",
  "Utah": "Salt Lake City",
  "Vermont": "Montpelier",
  "Virginia": "Richmond",
  "Washington": "Olympia",
  "West Virginia": "Charleston",
  "Wisconsin": "Madison",
  "Wyoming": "Cheyenne"
};

export interface Question {
  id: number;
  state: string;
  correctAnswer: string;
  choices: string[]; // Shuffled A, B, C, D options
}

export interface QuizForm {
  formNumber: number;
  questions: Question[];
}

/**
 * Helper to shuffle any array deterministically or randomly.
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generates a unique quiz form containing all 50 states randomized.
 */
export function generateQuizForm(formNumber: number): QuizForm {
  const states = Object.keys(stateCapitals);
  const shuffledStates = shuffleArray(states);
  const allCapitals = Object.values(stateCapitals);

  const questions: Question[] = [];

  shuffledStates.forEach((state, index) => {
    const correctAnswer = stateCapitals[state];
    
    // Choose 3 distinct wrong capitals
    const wrongCapitalsList = allCapitals.filter(c => c !== correctAnswer);
    const shuffledWrong = shuffleArray(wrongCapitalsList);
    const wrongChoices = shuffledWrong.slice(0, 3);
    
    // Combine correct and wrong answers, then shuffle them
    const choices = shuffleArray([correctAnswer, ...wrongChoices]);

    questions.push({
      id: index + 1,
      state,
      correctAnswer,
      choices
    });
  });

  return {
    formNumber,
    questions
  };
}

/**
 * Generates a text representation of a quiz form matching the exact format specified by the user.
 */
export function generateQuizText(form: QuizForm): string {
  let output = `Name :
Date :
Period :
                   State Capitals Quiz (Form-${form.formNumber})

`;

  form.questions.forEach((q, idx) => {
    output += `              ${idx + 1}. What is the capital of ${q.state} ?\n`;
    const letters = ['A', 'B', 'C', 'D'];
    q.choices.forEach((choice, choiceIdx) => {
      output += `                           ${letters[choiceIdx]}. ${choice}\n`;
    });
    output += `\n`;
  });

  return output;
}

/**
 * Generates the answer key corresponding to a quiz form.
 */
export function generateAnswerKeyText(form: QuizForm): string {
  let output = `                   Answer Key for State Capitals Quiz (Form-${form.formNumber})\n\n`;
  form.questions.forEach((q, idx) => {
    const letters = ['A', 'B', 'C', 'D'];
    const correctLetterIdx = q.choices.indexOf(q.correctAnswer);
    const correctLetter = letters[correctLetterIdx >= 0 ? correctLetterIdx : 0];
    output += `               ${idx + 1}. ${correctLetter} (${q.correctAnswer})\n`;
  });
  return output;
}

/**
 * Generates the exact Python code requested by the teacher.
 */
export function generatePythonCode(): string {
  return `import random

# The quiz data. Keys are states and values are their capitals.
capitals = {
    'Alabama': 'Montgomery', 'Alaska': 'Juneau', 'Arizona': 'Phoenix',
    'Arkansas': 'Little Rock', 'California': 'Sacramento', 'Colorado': 'Denver',
    'Connecticut': 'Hartford', 'Delaware': 'Dover', 'Florida': 'Tallahassee',
    'Georgia': 'Atlanta', 'Hawaii': 'Honolulu', 'Idaho': 'Boise',
    'Illinois': 'Springfield', 'Indiana': 'Indianapolis', 'Iowa': 'Des Moines',
    'Kansas': 'Topeka', 'Kentucky': 'Frankfort', 'Louisiana': 'Baton Rouge',
    'Maine': 'Augusta', 'Maryland': 'Annapolis', 'Massachusetts': 'Boston',
    'Michigan': 'Lansing', 'Minnesota': 'St. Paul', 'Mississippi': 'Jackson',
    'Missouri': 'Jefferson City', 'Montana': 'Helena', 'Nebraska': 'Lincoln',
    'Nevada': 'Carson City', 'New Hampshire': 'Concord', 'New Jersey': 'Trenton',
    'New Mexico': 'Santa Fe', 'New York': 'Albany', 'North Carolina': 'Raleigh',
    'North Dakota': 'Bismarck', 'Ohio': 'Columbus', 'Oklahoma': 'Oklahoma City',
    'Oregon': 'Salem', 'Pennsylvania': 'Harrisburg', 'Rhode Island': 'Providence',
    'South Carolina': 'Columbia', 'South Dakota': 'Pierre', 'Tennessee': 'Nashville',
    'Texas': 'Austin', 'Utah': 'Salt Lake City', 'Vermont': 'Montpelier',
    'Virginia': 'Richmond', 'Washington': 'Olympia', 'West Virginia': 'Charleston',
    'Wisconsin': 'Madison', 'Wyoming': 'Cheyenne'
}

# Generate 35 quiz files.
for quizNum in range(35):
    # Create the quiz and answer key files.
    quizFile = open(f'capitalsquiz{quizNum + 1}.txt', 'w')
    answerKeyFile = open(f'capitalsquiz_answers{quizNum + 1}.txt', 'w')

    # Write out the header for the quiz.
    quizFile.write('Name :\\nDate :\\nPeriod :\\n')
    quizFile.write((' ' * 19) + f'State Capitals Quiz (Form-{quizNum + 1})\\n\\n')

    # Shuffle the order of the states.
    states = list(capitals.keys())
    random.shuffle(states)

    # Loop through all 50 states, making a question for each.
    for questionNum in range(50):
        # Get right and wrong answers.
        correctAnswer = capitals[states[questionNum]]
        wrongAnswers = list(capitals.values())
        wrongAnswers.remove(correctAnswer)
        wrongAnswers = random.sample(wrongAnswers, 3)
        
        answerOptions = wrongAnswers + [correctAnswer]
        random.shuffle(answerOptions)

        # Write the question and the answer options to the quiz file.
        quizFile.write(f'              {questionNum + 1}. What is the capital of {states[questionNum]} ?\\n')
        for i in range(4):
            quizFile.write(f'                           {"ABCD"[i]}. {answerOptions[i]}\\n')
        quizFile.write('\\n')

        # Write the answer key to a file.
        answerKeyFile.write(f'               {questionNum + 1}. {"ABCD"[answerOptions.index(correctAnswer)]} ({correctAnswer})\\n')

    quizFile.close()
    answerKeyFile.close()

print("Successfully generated 35 unique quizzes and answer keys in text files!")
`;
}
