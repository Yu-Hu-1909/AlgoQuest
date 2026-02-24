// ===== Application State =====
let testCases = []; // User-created OR admin-loaded visible test cases
let hiddenTestCases = []; // Admin-loaded hidden test cases (for submit only)
let problemData = null; // Loaded problem data
let currentEditingId = null;
let codeContent = '';

// ===== DOM Elements =====
const codeEditor = document.getElementById('codeEditor');
const lineNumbers = document.getElementById('lineNumbers');
const testCaseList = document.getElementById('testCaseList');
const testCasePlaceholder = document.getElementById('testCasePlaceholder');
const resultsContainer = document.getElementById('resultsContainer');
const resultsSummary = document.getElementById('resultsSummary');
const resultsList = document.getElementById('resultsList');
const loadingOverlay = document.getElementById('loadingOverlay');
const testCaseModal = document.getElementById('testCaseModal');

// ===== Buttons =====
const runBtn = document.getElementById('runBtn');
const submitBtn = document.getElementById('submitBtn');
const clearBtn = document.getElementById('clearBtn');
const addTestCaseBtn = document.getElementById('addTestCaseBtn');
const addFirstTestCaseBtn = document.getElementById('addFirstTestCaseBtn');
const closeResultsBtn = document.getElementById('closeResultsBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const saveTestCaseBtn = document.getElementById('saveTestCaseBtn');

// ===== Modal Inputs =====
const modalTitle = document.getElementById('modalTitle');
const testCaseDescription = document.getElementById('testCaseDescription');
const testCaseInput = document.getElementById('testCaseInput');
const testCaseOutput = document.getElementById('testCaseOutput');

// ===== Initialize Application =====
function init() {
    loadFromLocalStorage();
    loadProblemData(); // Load problem if available
    updateLineNumbers();
    renderTestCases();
    attachEventListeners();
}

// ===== Load Problem Data (Admin Configured) =====
function loadProblemData() {
    // This will be called when admin uploads problem via JSON
    // For now, check if problem data exists in a global variable or fetch from file
    
    // Example: Check if problemData is loaded by admin
    if (window.PROBLEM_DATA) {
        problemData = window.PROBLEM_DATA;
        
        // Load visible test cases (sampleTestCases)
        if (problemData.sampleTestCases) {
            const visibleCases = problemData.sampleTestCases.filter(tc => tc.visible !== false);
            testCases = [...visibleCases];
        }
        
        // Load hidden test cases (for submit only - user cannot see these)
        if (problemData.hiddenTestCases) {
            hiddenTestCases = problemData.hiddenTestCases.filter(tc => tc.visible === false);
        }
        
        // Load starter code if available
        if (problemData.starterCode && problemData.starterCode.java) {
            codeEditor.value = problemData.starterCode.java;
            codeContent = problemData.starterCode.java;
        }
        
        // Display problem statement
        if (problemData.statement) {
            displayProblemStatement(problemData.statement);
        }
        
        renderTestCases();
    }
}

// ===== Display Problem Statement =====
function displayProblemStatement(statement) {
    const problemPanel = document.querySelector('.problem-panel .panel-content');
    
    let html = '<div class="problem-content">';
    
    if (statement.description) {
        html += `<div class="problem-description">${escapeHtml(statement.description).replace(/\n/g, '<br>')}</div>`;
    }
    
    if (statement.inputFormat) {
        html += `
            <div class="problem-section">
                <h3>Input Format</h3>
                <p>${escapeHtml(statement.inputFormat).replace(/\n/g, '<br>')}</p>
            </div>
        `;
    }
    
    if (statement.outputFormat) {
        html += `
            <div class="problem-section">
                <h3>Output Format</h3>
                <p>${escapeHtml(statement.outputFormat).replace(/\n/g, '<br>')}</p>
            </div>
        `;
    }
    
    if (statement.constraints) {
        html += `
            <div class="problem-section">
                <h3>Constraints</h3>
                <ul>
                    ${statement.constraints.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    
    if (statement.examples) {
        html += `<div class="problem-section"><h3>Examples</h3>`;
        statement.examples.forEach((ex, i) => {
            html += `
                <div class="example-block">
                    <strong>Example ${i + 1}:</strong>
                    <div class="example-input"><strong>Input:</strong><pre>${escapeHtml(ex.input)}</pre></div>
                    <div class="example-output"><strong>Output:</strong><pre>${escapeHtml(ex.output)}</pre></div>
                    ${ex.explanation ? `<div class="example-explanation"><em>${escapeHtml(ex.explanation)}</em></div>` : ''}
                </div>
            `;
        });
        html += `</div>`;
    }
    
    html += '</div>';
    problemPanel.innerHTML = html;
}

// ===== Event Listeners =====
function attachEventListeners() {
    // Code editor
    codeEditor.addEventListener('input', handleCodeInput);
    codeEditor.addEventListener('scroll', syncScroll);
    codeEditor.addEventListener('keydown', handleTab);
    
    // Buttons
    runBtn.addEventListener('click', handleRunTestCases);
    submitBtn.addEventListener('click', handleSubmit);
    clearBtn.addEventListener('click', handleClear);
    addTestCaseBtn.addEventListener('click', () => openModal());
    addFirstTestCaseBtn.addEventListener('click', () => openModal());
    closeResultsBtn.addEventListener('click', () => resultsContainer.style.display = 'none');
    
    // Modal
    closeModalBtn.addEventListener('click', closeModal);
    cancelModalBtn.addEventListener('click', closeModal);
    saveTestCaseBtn.addEventListener('click', handleSaveTestCase);
    
    // Click outside modal to close
    testCaseModal.addEventListener('click', (e) => {
        if (e.target === testCaseModal) closeModal();
    });
}

// ===== Code Editor Functions =====
function handleCodeInput(e) {
    codeContent = e.target.value;
    updateLineNumbers();
    saveToLocalStorage();
}

function updateLineNumbers() {
    const lines = codeEditor.value.split('\n').length;
    lineNumbers.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
}

function syncScroll() {
    lineNumbers.scrollTop = codeEditor.scrollTop;
}

function handleTab(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        const start = e.target.selectionStart;
        const end = e.target.selectionEnd;
        const value = e.target.value;
        
        e.target.value = value.substring(0, start) + '\t' + value.substring(end);
        e.target.selectionStart = e.target.selectionEnd = start + 1;
        
        handleCodeInput(e);
    }
}

function handleClear() {
    if (confirm('Are you sure you want to clear the code editor?')) {
        codeEditor.value = '';
        codeContent = '';
        updateLineNumbers();
        saveToLocalStorage();
    }
}

// ===== Test Case Management =====
function openModal(testCaseId = null) {
    if (testCaseId) {
        // Edit mode - only allow editing user-created test cases
        currentEditingId = testCaseId;
        const testCase = testCases.find(tc => tc.id === testCaseId);
        
        // Don't allow editing admin-loaded sample test cases
        if (testCase.isAdminLoaded) {
            alert('Cannot edit admin-provided test cases');
            return;
        }
        
        modalTitle.textContent = 'Edit Test Case';
        testCaseDescription.value = testCase.description;
        testCaseInput.value = testCase.input;
        testCaseOutput.value = testCase.expectedOutput;
    } else {
        // Add mode
        currentEditingId = null;
        modalTitle.textContent = 'Add Test Case';
        testCaseDescription.value = '';
        testCaseInput.value = '';
        testCaseOutput.value = '';
    }
    
    testCaseModal.classList.add('active');
}

function closeModal() {
    testCaseModal.classList.remove('active');
    currentEditingId = null;
}

function handleSaveTestCase() {
    const description = testCaseDescription.value.trim();
    const input = testCaseInput.value;
    const expectedOutput = testCaseOutput.value;
    
    if (!description) {
        alert('Please enter a description for the test case');
        return;
    }
    
    if (currentEditingId) {
        // Update existing test case
        const index = testCases.findIndex(tc => tc.id === currentEditingId);
        testCases[index] = {
            ...testCases[index],
            description,
            input,
            expectedOutput
        };
    } else {
        // Add new test case (user-created)
        const newTestCase = {
            id: Date.now(),
            description,
            input,
            expectedOutput,
            visible: true,
            isUserCreated: true // Mark as user-created
        };
        testCases.push(newTestCase);
    }
    
    saveToLocalStorage();
    renderTestCases();
    closeModal();
}

function deleteTestCase(testCaseId) {
    const testCase = testCases.find(tc => tc.id === testCaseId);
    
    // Don't allow deleting admin-loaded sample test cases
    if (testCase && testCase.isAdminLoaded) {
        alert('Cannot delete admin-provided test cases');
        return;
    }
    
    if (confirm('Are you sure you want to delete this test case?')) {
        testCases = testCases.filter(tc => tc.id !== testCaseId);
        saveToLocalStorage();
        renderTestCases();
    }
}

function renderTestCases() {
    // Only show VISIBLE test cases (user-created + admin sample cases)
    // Hidden test cases are NEVER displayed
    const visibleTestCases = testCases.filter(tc => tc.visible !== false);
    
    if (visibleTestCases.length === 0) {
        testCaseList.innerHTML = '';
        testCasePlaceholder.style.display = 'flex';
    } else {
        testCasePlaceholder.style.display = 'none';
        testCaseList.innerHTML = visibleTestCases.map(tc => `
            <div class="testcase-item ${tc.isAdminLoaded ? 'admin-loaded' : ''}">
                <div class="testcase-header">
                    <div class="testcase-title">
                        ${escapeHtml(tc.description)}
                        ${tc.isAdminLoaded ? '<span class="badge-sample">Sample</span>' : ''}
                    </div>
                    <div class="testcase-actions">
                        ${!tc.isAdminLoaded ? `
                            <button class="btn btn-icon btn-small" onclick="openModal(${tc.id})" title="Edit">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                </svg>
                            </button>
                            <button class="btn btn-icon btn-small" onclick="deleteTestCase(${tc.id})" title="Delete">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                </svg>
                            </button>
                        ` : '<span class="text-muted" style="font-size: 0.7rem;">Admin Test Case</span>'}
                    </div>
                </div>
                <div class="testcase-content">
                    <div class="testcase-section">
                        <div class="testcase-label">Input</div>
                        <div class="testcase-value">${escapeHtml(tc.input) || '(empty)'}</div>
                    </div>
                    <div class="testcase-section">
                        <div class="testcase-label">Expected Output</div>
                        <div class="testcase-value">${escapeHtml(tc.expectedOutput) || '(empty)'}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// ===== Compilation & Execution =====
async function compileAndRun(code, input) {
    try {
        const response = await fetch('https://emkc.org/api/v2/piston/execute', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                language: 'java',
                version: '15.0.2',
                files: [{
                    name: 'Main.java',
                    content: code
                }],
                stdin: input,
                compile_timeout: 10000,
                run_timeout: 3000
            })
        });
        
        if (!response.ok) {
            throw new Error('API request failed');
        }
        
        const result = await response.json();
        
        // Check if compilation failed
        if (result.compile && result.compile.code !== 0) {
            return {
                success: false,
                output: '',
                error: result.compile.output || result.compile.stderr || 'Compilation failed',
                isCompileError: true
            };
        }
        
        // Check if execution failed
        if (result.run.code !== 0 && result.run.stderr) {
            return {
                success: false,
                output: result.run.output || '',
                error: result.run.stderr,
                isRuntimeError: true
            };
        }
        
        return {
            success: true,
            output: result.run.output || '',
            error: '',
            exitCode: result.run.code
        };
        
    } catch (error) {
        return {
            success: false,
            output: '',
            error: `Error: ${error.message}. Please check your internet connection or try again later.`,
            isNetworkError: true
        };
    }
}

async function handleRunTestCases() {
    const code = codeEditor.value.trim();
    
    if (!code) {
        alert('Please write some code before running test cases');
        return;
    }
    
    // Only run VISIBLE test cases
    const visibleTestCases = testCases.filter(tc => tc.visible !== false);
    
    if (visibleTestCases.length === 0) {
        alert('Please add at least one test case');
        return;
    }
    
    // Show loading
    loadingOverlay.classList.add('active');
    
    const results = [];
    
    // Run only visible test cases
    for (let i = 0; i < visibleTestCases.length; i++) {
        const tc = visibleTestCases[i];
        const result = await compileAndRun(code, tc.input);
        
        // If compilation error, stop and show error for first test case
        if (result.isCompileError) {
            results.push({
                testCase: tc,
                passed: false,
                actualOutput: '',
                error: result.error,
                isCompileError: true
            });
            break;
        }
        
        const actualOutput = result.output.trim();
        const expectedOutput = tc.expectedOutput.trim();
        const passed = actualOutput === expectedOutput;
        
        results.push({
            testCase: tc,
            passed,
            actualOutput: result.output,
            expectedOutput: tc.expectedOutput,
            error: result.error,
            isRuntimeError: result.isRuntimeError
        });
    }
    
    // Hide loading
    loadingOverlay.classList.remove('active');
    
    // Display results
    displayResults(results);
}

async function handleSubmit() {
    const code = codeEditor.value.trim();
    
    if (!code) {
        alert('Please write some code before submitting');
        return;
    }
    
    // CRITICAL: Submit uses HIDDEN test cases (not visible to user)
    // If no hidden test cases, use visible ones as fallback
    const testCasesToRun = hiddenTestCases.length > 0 ? hiddenTestCases : testCases.filter(tc => tc.visible !== false);
    
    if (testCasesToRun.length === 0) {
        alert('No test cases available for submission. Please add test cases or contact admin.');
        return;
    }
    
    // Show loading
    loadingOverlay.classList.add('active');
    
    const results = [];
    
    // Run all submit test cases (hidden)
    for (let i = 0; i < testCasesToRun.length; i++) {
        const tc = testCasesToRun[i];
        const result = await compileAndRun(code, tc.input);
        
        if (result.isCompileError) {
            results.push({
                testCase: tc,
                passed: false,
                actualOutput: '',
                error: result.error,
                isCompileError: true
            });
            break;
        }
        
        const actualOutput = result.output.trim();
        const expectedOutput = tc.expectedOutput.trim();
        const passed = actualOutput === expectedOutput;
        
        results.push({
            testCase: tc,
            passed,
            actualOutput: result.output,
            expectedOutput: tc.expectedOutput,
            error: result.error,
            isRuntimeError: result.isRuntimeError,
            points: tc.points || 0
        });
    }
    
    // Hide loading
    loadingOverlay.classList.remove('active');
    
    // Display results (with limited info for hidden cases)
    displayResults(results, true);
}

function displayResults(results, isSubmit = false) {
    const totalTests = results.length;
    const passedTests = results.filter(r => r.passed).length;
    const allPassed = passedTests === totalTests;
    
    // Calculate score for submit
    let totalScore = 0;
    if (isSubmit) {
        totalScore = results.reduce((sum, r) => sum + (r.passed ? (r.points || 0) : 0), 0);
    }
    
    // Update summary
    resultsSummary.className = 'results-summary ' + (allPassed ? 'passed' : 'failed');
    resultsSummary.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                ${allPassed 
                    ? '<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>'
                    : '<path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>'
                }
            </svg>
            <span>${isSubmit ? 'Submission' : 'Test'} Results: ${passedTests}/${totalTests} Passed</span>
            ${isSubmit && totalScore > 0 ? `<span style="margin-left: 1rem; color: var(--color-accent);">Score: ${totalScore}/100</span>` : ''}
        </div>
    `;
    
    // Update results list
    resultsList.innerHTML = results.map((result, index) => {
        const { testCase, passed, actualOutput, expectedOutput, error, isCompileError, isRuntimeError } = result;
        
        // For submit with hidden test cases, show limited info
        const showFullDetails = !isSubmit || testCase.visible !== false;
        
        return `
            <div class="result-item">
                <div class="result-header">
                    <div class="result-title">
                        Test Case ${index + 1}${showFullDetails ? ': ' + escapeHtml(testCase.description) : ''}
                    </div>
                    <div class="result-status ${passed ? 'passed' : 'failed'}">
                        ${passed ? '✓ PASSED' : '✗ FAILED'}
                    </div>
                </div>
                <div class="result-details">
                    ${isCompileError ? `
                        <div class="result-section">
                            <div class="result-label">Compilation Error</div>
                            <div class="result-value" style="color: var(--color-error);">${escapeHtml(error)}</div>
                        </div>
                    ` : showFullDetails ? `
                        <div class="result-section">
                            <div class="result-label">Input</div>
                            <div class="result-value">${escapeHtml(testCase.input) || '(empty)'}</div>
                        </div>
                        <div class="result-section">
                            <div class="result-label">Expected Output</div>
                            <div class="result-value">${escapeHtml(expectedOutput) || '(empty)'}</div>
                        </div>
                        <div class="result-section">
                            <div class="result-label">Actual Output</div>
                            <div class="result-value">${escapeHtml(actualOutput) || '(empty)'}</div>
                        </div>
                        ${error ? `
                            <div class="result-section">
                                <div class="result-label">${isRuntimeError ? 'Runtime Error' : 'Error'}</div>
                                <div class="result-value" style="color: var(--color-error);">${escapeHtml(error)}</div>
                            </div>
                        ` : ''}
                    ` : `
                        <div class="result-section">
                            <div class="result-label">Hidden Test Case</div>
                            <div class="result-value" style="color: var(--color-text-muted);">Test case details are hidden for submission</div>
                        </div>
                    `}
                </div>
            </div>
        `;
    }).join('');
    
    // Show results container
    resultsContainer.style.display = 'block';
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ===== Local Storage =====
function saveToLocalStorage() {
    const data = {
        code: codeContent,
        testCases: testCases.filter(tc => tc.isUserCreated) // Only save user-created test cases
    };
    localStorage.setItem('javaCompiler', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const data = localStorage.getItem('javaCompiler');
    if (data) {
        try {
            const parsed = JSON.parse(data);
            codeContent = parsed.code || '';
            
            // Load user-created test cases
            const userTestCases = parsed.testCases || [];
            testCases = [...userTestCases];
            
            codeEditor.value = codeContent;
        } catch (e) {
            console.error('Error loading from localStorage:', e);
        }
    }
}

// ===== Utility Functions =====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== Initialize on Page Load =====
document.addEventListener('DOMContentLoaded', init);
