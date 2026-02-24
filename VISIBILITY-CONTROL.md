# Visibility Control Documentation

## ✅ What's Protected Now

The updated compiler now properly separates **visible** and **hidden** test cases:

## 1. **Visible Test Cases** (User Can See)

- ✅ Sample test cases provided by admin (`sampleTestCases`)
- ✅ User-created custom test cases
- ✅ Shown in the right panel "Test Cases"
- ✅ Used when clicking "Run Test Cases"
- ✅ Full input/output details visible in results

## 2. **Hidden Test Cases** (User CANNOT See)

- ❌ **Never shown** in the UI test case panel
- ❌ **Cannot be edited or deleted** by users
- ✅ **Only used** when clicking "Submit"
- ✅ Results show **pass/fail only** without revealing input/output for hidden cases
- ✅ Store in `hiddenTestCases` array (separate from `testCases`)

---

## How It Works

### Test Case Separation

```javascript
// In compiler-app.js:
let testCases = []; // Visible: user-created + admin sample cases
let hiddenTestCases = []; // Hidden: admin submit cases ONLY
```

### When User Clicks "Run Test Cases"

- Runs **ONLY visible test cases** (`testCases.filter(tc => tc.visible !== false)`)
- Shows full input/output details
- User can see exactly what was tested

### When User Clicks "Submit"

- Runs **ONLY hidden test cases** (`hiddenTestCases`)
- Shows **limited info**: just pass/fail status
- **Does NOT reveal** the input or expected output for hidden cases
- Displays score based on points earned

### Protection Features

1. **Admin-loaded test cases** have `isAdminLoaded: true`
2. Users **cannot edit or delete** admin test cases
3. Edit/Delete buttons are **hidden** for admin test cases
4. Shows "Sample" badge for admin-provided test cases

---

## Loading Problem Data

### Step 1: Create problem data file (`problem-data.js`)

```javascript
window.PROBLEM_DATA = {
  sampleTestCases: [
    // VISIBLE to user
    {
      id: 1,
      description: "Sample Test 1",
      input: "5 10",
      expectedOutput: "15",
      visible: true, // ← Must be true
      isAdminLoaded: true, // ← Prevents editing
      points: 0,
    },
  ],

  hiddenTestCases: [
    // HIDDEN from user
    {
      id: 3,
      description: "Hidden Test - Negative Numbers",
      input: "-5 10",
      expectedOutput: "5",
      visible: false, // ← Must be false
      points: 25,
    },
  ],
};
```

### Step 2: Include in HTML **BEFORE** compiler-app.js

```html
<!-- Load problem data FIRST -->
<script src="problem-data.js"></script>

<!-- Then load the main app -->
<script src="compiler-app.js"></script>
```

---

## Result Display Differences

### Run Test Cases (Visible)

```
✓ PASSED - Test Case 1: Sample Test 1
  Input: 5 10
  Expected Output: 15
  Actual Output: 15
```

### Submit (Hidden Cases)

```
✓ PASSED - Test Case 1
  Hidden Test Case
  Test case details are hidden for submission
```

---

## File Visibility Summary

| File/Feature                  | Visible to User      | Controls                |
| ----------------------------- | -------------------- | ----------------------- |
| **Sample Test Cases** (admin) | ✅ Yes (read-only)   | Cannot edit/delete      |
| **User-Created Test Cases**   | ✅ Yes (full access) | Can edit/delete         |
| **Hidden Test Cases**         | ❌ Never shown       | N/A - completely hidden |
| **Problem Statement**         | ✅ Yes               | Read-only               |
| **Starter Code**              | ✅ Yes               | Can modify in editor    |
| **Submit Results** (hidden)   | ⚠️ Pass/Fail only    | No input/output shown   |

---

## Testing the Visibility

### To verify hidden test cases work:

1. **Load problem data** with both sample and hidden test cases
2. **Check right panel** - should only see sample test cases
3. **Click "Run Test Cases"** - should only run visible cases with full details
4. **Click "Submit"** - should run hidden cases but NOT show their details
5. **Check results** - hidden case results should say "Hidden Test Case"

---

## Example Usage

See the demo files:

- **[problem-data.js](file:///Users/aayush/dev/Projects/mysterypuzzle/problem-data.js)** - Example problem with visible + hidden test cases
- **[problem-format-example.json](file:///Users/aayush/dev/Projects/mysterypuzzle/problem-format-example.json)** - JSON format specification

To use the demo:

1. Open `compiler.html`
2. Add `<script src="problem-data.js"></script>` before the closing `</body>` tag (but before compiler-app.js)
3. Refresh the page
4. You'll see the problem statement and 2 visible test cases
5. Submit will run 4 additional hidden test cases

---

## Key Points

✅ **Visible test cases**: shown in UI, full details in results  
❌ **Hidden test cases**: never shown in UI, limited details in submit results  
🔒 **Admin test cases**: protected from editing/deletion  
👤 **User test cases**: full CRUD access  
🎯 **Submit scoring**: based on hidden test case points
