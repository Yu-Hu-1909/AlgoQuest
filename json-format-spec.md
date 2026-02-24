# JSON Data Format Specification

This document describes the JSON format for storing problem statements, test cases, and submit cases for the Java Code Compiler.

## Complete Problem Structure

The complete problem JSON combines all components into a single object:

```json
{
  "problemId": "unique-problem-id",
  "title": "Problem Title",
  "difficulty": "easy|medium|hard",
  "timeLimit": 2000,          // milliseconds
  "memoryLimit": 256,         // megabytes
  "statement": { ... },       // Problem statement object
  "sampleTestCases": [ ... ], // Visible test cases
  "hiddenTestCases": [ ... ], // Hidden test cases for submit
  "starterCode": { ... },     // Optional starter code
  "metadata": { ... }         // Additional metadata
}
```

---

## 1. Problem Statement Format

```json
{
  "description": "Main problem description with formatting\nSupports **markdown** and `code` blocks",

  "inputFormat": "Description of input format:\n- First line: ...\n- Second line: ...",

  "outputFormat": "Description of expected output format",

  "constraints": ["1 ≤ n ≤ 10^5", "0 ≤ array[i] ≤ 10^9"],

  "examples": [
    {
      "input": "Sample input string",
      "output": "Expected output string",
      "explanation": "Optional explanation of the example"
    }
  ],

  "notes": ["Additional note 1", "Additional note 2"]
}
```

### Field Descriptions:

- **description**: Full problem description (supports markdown)
- **inputFormat**: How input will be provided
- **outputFormat**: How output should be formatted
- **constraints**: Array of constraint strings
- **examples**: Array of example objects with input/output/explanation
- **notes**: Optional additional notes or hints

---

## 2. Sample Test Cases Format (Visible to User)

```json
{
  "sampleTestCases": [
    {
      "id": 1,
      "description": "Test case description",
      "input": "Input data as string\nMultiline supported",
      "expectedOutput": "Expected output as string",
      "visible": true,
      "points": 0
    }
  ]
}
```

### Field Descriptions:

- **id**: Unique identifier for the test case
- **description**: Human-readable description
- **input**: Input data (string, can be multiline)
- **expectedOutput**: Expected output (string, can be multiline)
- **visible**: Always `true` for sample test cases
- **points**: Usually `0` for sample cases (no points awarded)

---

## 3. Hidden Test Cases Format (For Submit)

```json
{
  "hiddenTestCases": [
    {
      "id": 3,
      "description": "Edge Case - Description",
      "input": "Input data",
      "expectedOutput": "Expected output",
      "visible": false,
      "points": 20
    }
  ]
}
```

### Field Descriptions:

- **id**: Unique identifier (should continue from sample test cases)
- **description**: Internal description (not shown to user before submission)
- **input**: Input data
- **expectedOutput**: Expected output
- **visible**: Always `false` for hidden test cases
- **points**: Points awarded for passing this test case

---

## 4. Starter Code Format (Optional)

```json
{
  "starterCode": {
    "java": "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        // Starter code\n    }\n}"
  }
}
```

### Field Descriptions:

- **java**: Pre-filled Java code in the editor
- Can add other languages in future: `"python"`, `"cpp"`, etc.

---

## 5. Metadata Format (Optional)

```json
{
  "metadata": {
    "tags": ["array", "hash-table", "dynamic-programming"],
    "companies": ["Google", "Amazon"],
    "createdBy": "admin-username",
    "createdAt": "2026-01-12T09:57:13+05:30",
    "updatedAt": "2026-01-12T09:57:13+05:30"
  }
}
```

---

## Simplified Formats (Minimal)

### Minimal Problem Statement Only

```json
{
  "problemId": "simple-problem",
  "title": "Simple Addition",
  "statement": {
    "description": "Add two numbers and print the result.",
    "inputFormat": "Two integers a and b",
    "outputFormat": "Single integer a + b"
  }
}
```

### Test Cases Only (Standalone)

```json
[
  {
    "id": 1,
    "description": "Basic test",
    "input": "5 10",
    "expectedOutput": "15",
    "visible": true,
    "points": 0
  },
  {
    "id": 2,
    "description": "Hidden edge case",
    "input": "0 0",
    "expectedOutput": "0",
    "visible": false,
    "points": 20
  }
]
```

---

## Usage Examples

### Loading in JavaScript

```javascript
// Load complete problem
fetch("problems/two-sum.json")
  .then((res) => res.json())
  .then((problem) => {
    // Display problem statement
    displayProblemStatement(problem.statement);

    // Load sample test cases (visible to user)
    loadSampleTestCases(problem.sampleTestCases);

    // Store hidden test cases for submit
    hiddenTestCases = problem.hiddenTestCases;

    // Load starter code if available
    if (problem.starterCode && problem.starterCode.java) {
      codeEditor.value = problem.starterCode.java;
    }
  });
```

### Direct Assignment

```javascript
// Hardcoded in JS file
const problem = {
  problemId: "fizzbuzz",
  title: "FizzBuzz",
  statement: {
    description: "Print FizzBuzz sequence...",
    inputFormat: "Single integer n",
    outputFormat: "n lines with FizzBuzz sequence",
  },
  sampleTestCases: [
    {
      id: 1,
      description: "Sample 1",
      input: "15",
      expectedOutput:
        "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
      visible: true,
      points: 0,
    },
  ],
  hiddenTestCases: [
    {
      id: 2,
      description: "Large number",
      input: "100",
      expectedOutput: "...",
      visible: false,
      points: 100,
    },
  ],
};
```

---

## File Organization Suggestions

### Option 1: Single File Per Problem

```
problems/
├── two-sum.json
├── fizzbuzz.json
└── palindrome.json
```

### Option 2: Separate Components

```
problems/
├── two-sum/
│   ├── statement.json
│   ├── test-cases.json
│   └── metadata.json
```

### Option 3: All Problems in One File

```json
{
  "problems": [
    { "problemId": "two-sum", ... },
    { "problemId": "fizzbuzz", ... }
  ]
}
```

---

## Important Notes

1. **Line Endings**: Use `\n` for newlines in input/output strings
2. **Whitespace**: Be careful with trailing spaces in expected output
3. **Points**: Total points should add up to 100 (or your scoring system)
4. **IDs**: Keep test case IDs unique within a problem
5. **Visibility**: Sample cases should have `visible: true`, hidden cases `visible: false`
6. **File Size**: Keep individual JSON files under 100KB for performance

---

## Integration with Current App

To integrate this format, you'll need to:

1. **Load problem data** from JSON file or API endpoint
2. **Display problem statement** in the left panel
3. **Pre-populate sample test cases** in the right panel
4. **Store hidden test cases** for submit functionality
5. **Load starter code** into the editor (if provided)

See `problem-format-example.json` for a complete working example.
