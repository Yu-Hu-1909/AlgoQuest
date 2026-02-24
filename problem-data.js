// =========================================
// ADMIN: Load Problem Data with Hidden Test Cases
// =========================================
// This file should be loaded BEFORE compiler-app.js
// It sets up the problem data that the app will use

window.PROBLEM_DATA = {
    "problemId": "simple-addition",
    "title": "Simple Addition",
    "difficulty": "easy",
    "timeLimit": 2000,
    "memoryLimit": 256,
    
    "statement": {
        "description": "Write a program that reads two integers and outputs their sum.",
        "inputFormat": "Two space-separated integers a and b",
        "outputFormat": "Single integer representing a + b",
        "constraints": [
            "-10^9 ≤ a, b ≤ 10^9"
        ],
        "examples": [
            {
                "input": "5 10",
                "output": "15",
                "explanation": "5 + 10 = 15"
            },
            {
                "input": "100 200",
                "output": "300",
                "explanation": "100 + 200 = 300"
            }
        ]
    },
    
    // VISIBLE TEST CASES - User can see these
    "sampleTestCases": [
        {
            "id": 1,
            "description": "Sample Test 1",
            "input": "5 10",
            "expectedOutput": "15",
            "visible": true,
            "points": 0,
            "isAdminLoaded": true
        },
        {
            "id": 2,
            "description": "Sample Test 2",
            "input": "100 200",
            "expectedOutput": "300",
            "visible": true,
            "points": 0,
            "isAdminLoaded": true
        }
    ],
    
    // HIDDEN TEST CASES - User CANNOT see these (used only for submit)
    "hiddenTestCases": [
        {
            "id": 3,
            "description": "Hidden Test 1 - Negative Numbers",
            "input": "-5 10",
            "expectedOutput": "5",
            "visible": false,
            "points": 25
        },
        {
            "id": 4,
            "description": "Hidden Test 2 - Both Negative",
            "input": "-100 -200",
            "expectedOutput": "-300",
            "visible": false,
            "points": 25
        },
        {
            "id": 5,
            "description": "Hidden Test 3 - Large Numbers",
            "input": "1000000000 1000000000",
            "expectedOutput": "2000000000",
            "visible": false,
            "points": 25
        },
        {
            "id": 6,
            "description": "Hidden Test 4 - Zero",
            "input": "0 0",
            "expectedOutput": "0",
            "visible": false,
            "points": 25
        }
    ],
    
    "starterCode": {
        "java": "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        \n        // Write your code here\n        \n        sc.close();\n    }\n}"
    }
};

console.log('✅ Problem data loaded:', window.PROBLEM_DATA.title);
console.log('   - Visible test cases:', window.PROBLEM_DATA.sampleTestCases.length);
console.log('   - Hidden test cases:', window.PROBLEM_DATA.hiddenTestCases.length);
