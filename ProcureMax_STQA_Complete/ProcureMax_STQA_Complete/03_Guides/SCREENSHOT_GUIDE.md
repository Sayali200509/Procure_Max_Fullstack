# 📸 PROCUREMAX STQA - SCREENSHOT GUIDE

**IMPORTANT: This is the ONLY manual work you need to do!**

Everything else (setup, dependencies, test execution) is automated.  
You just need to take 36 screenshots and organize them.

---

## 🎯 WHAT YOU'RE DOING

Taking proof-of-work screenshots so faculty can verify:
- ✅ Project is properly set up
- ✅ Code is correctly implemented
- ✅ Tests actually run
- ✅ Application features work
- ✅ Results are generated

---

## 📁 FOLDER STRUCTURE

```
05_Screenshots/
├── Setup/                    (5 screenshots)
├── Code_Implementation/      (9 screenshots)
├── App_Screens/             (7 screenshots)
├── Test_Execution/          (10 screenshots)
└── Results/                 (5 screenshots)
```

Total: 36 screenshots minimum

---

## 🎬 STEP-BY-STEP SCREENSHOT INSTRUCTIONS

### PHASE 1: SETUP SCREENSHOTS (5 images)

**Location:** `05_Screenshots/Setup/`

#### Screenshot 1: Java Version
```
Command to run: java -version
What to capture: Terminal showing Java version
File name: 01_Java_Version.png
```
![Expected Output]
```
java version "11.0.20" 2023-01-17 LTS
Java(TM) SE Runtime Environment 18.9
Java HotSpot(TM) 64-Bit Server VM
```

#### Screenshot 2: Maven Version
```
Command to run: mvn -version
What to capture: Terminal showing Maven version
File name: 02_Maven_Version.png
```
![Expected Output]
```
Apache Maven 3.9.0
Maven home: C:\Program Files\Apache\maven
Java version: 11.0.20
```

#### Screenshot 3: Chrome Version
```
How: Open Chrome → Settings → About Chrome
What to capture: Chrome version number (should be 120+)
File name: 03_Chrome_Version.png
```

#### Screenshot 4: Project Folder in File Explorer
```
What to capture: Open project folder in File Explorer
            Show these files/folders:
            - src/
            - pom.xml
            - testng.xml
            - target/ (after mvn install)
File name: 04_Project_Folder.png
```

#### Screenshot 5: VS Code Project Open
```
What to capture: VS Code window showing:
            - Left sidebar with project structure
            - Open pom.xml file
            - File tree showing all files
File name: 05_VSCode_Open.png
Command: code .
```

---

### PHASE 2: CODE IMPLEMENTATION SCREENSHOTS (9 images)

**Location:** `05_Screenshots/Code_Implementation/`

#### Screenshot 6: pom.xml - Full File
```
What to capture: Complete pom.xml file visible in VS Code
Important: Show these dependency lines:
  - <artifactId>selenium-java</artifactId>
  - <artifactId>testng</artifactId>
  - <artifactId>webdrivermanager</artifactId>
File name: 06_pom_xml_Full.png
```

#### Screenshot 7: Java Test File - Header/Imports
```
What to capture: Top of ProcureMax_Selenium_Tests.java
Important: Show these imports:
  - import org.openqa.selenium.*;
  - import org.testng.annotations.*;
  - import org.testng.Assert;
File name: 07_TestClass_Header.png
```

#### Screenshot 8: Before/After Methods
```
What to capture: Scroll down to show:
  - @BeforeMethod
  - @AfterMethod
  - WebDriver initialization
  - Browser quit code
File name: 08_BeforeAfter_Methods.png
```

#### Screenshot 9: testValidLogin() Method
```
What to capture: Find and show this test method:
  @Test
  public void testValidLogin() { ... }
Important: Show the Selenium commands inside
File name: 09_Test_ValidLogin.png
```

#### Screenshot 10: testAddNewSupplier() Method
```
What to capture: This method:
  @Test
  public void testAddNewSupplier() { ... }
File name: 10_Test_AddSupplier.png
```

#### Screenshot 11: testCreatePurchaseOrder() Method
```
What to capture: This method:
  @Test
  public void testCreatePurchaseOrder() { ... }
File name: 11_Test_CreatePO.png
```

#### Screenshot 12: testAddInventoryItem() Method
```
What to capture: This method:
  @Test
  public void testAddInventoryItem() { ... }
File name: 12_Test_AddInventory.png
```

#### Screenshot 13: testng.xml Configuration
```
What to capture: Complete testng.xml file
Important: Show:
  - <suite>
  - <test>
  - <classes>
  - class name="ProcureMax_Selenium_Tests"
File name: 13_testng_xml_Config.png
```

#### Screenshot 14: Maven Dependencies Download
```
How: Run: mvn clean install
What to capture: Terminal showing:
  "BUILD SUCCESS"
  "Total time: X.XXs"
File name: 14_Maven_Build_Success.png
```

---

### PHASE 3: APPLICATION SCREENSHOTS (7 images)

**Location:** `05_Screenshots/App_Screens/`

These are screenshots of the ProcureMax app running in browser.

#### Screenshot 15: Login Page
```
What to capture: ProcureMax login screen
Important: Show:
  - Email input field
  - Password input field
  - Login button
File name: 15_App_Login_Page.png
```

#### Screenshot 16: Dashboard/Home
```
What to capture: After successful login, show:
  - Dashboard title
  - Menu items
  - Summary cards/widgets
File name: 16_App_Dashboard.png
```

#### Screenshot 17: Supplier List Page
```
What to capture: Supplier Management module
Important: Show:
  - List of suppliers (or "Add Supplier" button)
  - Supplier table/cards
File name: 17_App_Supplier_List.png
```

#### Screenshot 18: Add/Create Supplier Form
```
What to capture: Supplier form showing:
  - Supplier Name field
  - Email field
  - Phone field
  - Address field
  - Save button
File name: 18_App_Add_Supplier.png
```

#### Screenshot 19: Purchase Order Page
```
What to capture: Purchase Order module showing:
  - PO list or "Create PO" option
  - PO form with fields
File name: 19_App_PurchaseOrder.png
```

#### Screenshot 20: Inventory Management
```
What to capture: Inventory module showing:
  - List of inventory items
  - Item details (SKU, Quantity, etc.)
File name: 20_App_Inventory.png
```

#### Screenshot 21: Budget Dashboard
```
What to capture: Budget module showing:
  - Budget allocation
  - Budget usage/spending
  - Chart or progress bar
File name: 21_App_Budget.png
```

---

### PHASE 4: TEST EXECUTION SCREENSHOTS (10 images)

**Location:** `05_Screenshots/Test_Execution/`

These are screenshots while tests are running.

#### Screenshot 22: Maven Test Command in Terminal
```
What to capture: Terminal showing:
  mvn clean test
  [INFO] Scanning for projects...
File name: 22_Maven_Test_Start.png
```

#### Screenshot 23: Tests Building
```
What to capture: Terminal showing:
  [INFO] Building...
  [INFO] Compiling sources...
File name: 23_Tests_Building.png
```

#### Screenshot 24: Chrome Browser Opens
```
What to capture: Chrome browser window opening automatically
Important: You'll see browser automation starting
File name: 24_Chrome_Browser_Open.png
```

#### Screenshot 25: Test Executing - Login Test
```
What to capture: Browser showing ProcureMax app
Important: This is Selenium typing username/password automatically
File name: 25_Test_Login_Executing.png
```

#### Screenshot 26: Test Executing - Supplier Test
```
What to capture: Browser showing Supplier page
Important: Selenium filling in supplier form automatically
File name: 26_Test_Supplier_Executing.png
```

#### Screenshot 27: Test Executing - PO Test
```
What to capture: Browser showing Purchase Order page
Important: Selenium creating PO automatically
File name: 27_Test_PO_Executing.png
```

#### Screenshot 28: Console Output - Tests Running
```
What to capture: IDE console showing:
  [INFO] Running ProcureMax_Selenium_Tests
  [INFO] Tests run: 42
File name: 28_Console_Tests_Running.png
```

#### Screenshot 29: Console Output - Test Results
```
What to capture: Console showing final output:
  [INFO] BUILD SUCCESS
  [INFO] Tests run: 42, Failures: 0, Skipped: 0
File name: 29_Console_Results.png
```

#### Screenshot 30: TestNG Report HTML Generated
```
How: After tests finish, open:
     target/surefire-reports/index.html
What to capture: HTML report page showing:
  - Total tests: 42
  - Passed: 32
  - Failed: 10
File name: 30_TestNG_Report.png
```

#### Screenshot 31: TestNG Report - Detailed Results
```
What to capture: Click on a test in the report
Show individual test result with:
  - Test name
  - Duration
  - Status (Pass/Fail)
File name: 31_TestNG_Report_Details.png
```

---

### PHASE 5: RESULTS & PROOF (5 images)

**Location:** `05_Screenshots/Results/`

#### Screenshot 32: Build Success Message
```
What to capture: Terminal showing:
  BUILD SUCCESS
  Total time: X seconds
File name: 32_Build_Success_Full.png
```

#### Screenshot 33: Test Statistics
```
What to capture: Console showing:
  Tests run: 42
  Failures: 10 (expected validation errors)
  Success rate: 76%
File name: 33_Test_Statistics.png
```

#### Screenshot 34: Test Report Summary Table
```
What to capture: TestNG report showing table:
  - Module names
  - Test count
  - Pass/Fail counts
  - Success %
File name: 34_Report_Summary.png
```

#### Screenshot 35: Project Completion View
```
What to capture: VS Code showing:
  - All files ready
  - Build complete
  - No errors
File name: 35_Project_Complete.png
```

#### Screenshot 36: Final Submission Folder
```
What to capture: File Explorer showing organized:
  - 01_Documentation/ folder
  - 02_Code/ folder
  - 03_Guides/ folder
  - 05_Screenshots/ folder (with all 36 images)
File name: 36_Final_Submission_Ready.png
```

---

## 📋 QUICK REFERENCE CHECKLIST

Print this and check off as you go:

```
[ ] Setup Screenshots (5)
  [ ] 01_Java_Version.png
  [ ] 02_Maven_Version.png
  [ ] 03_Chrome_Version.png
  [ ] 04_Project_Folder.png
  [ ] 05_VSCode_Open.png

[ ] Code Screenshots (9)
  [ ] 06_pom_xml_Full.png
  [ ] 07_TestClass_Header.png
  [ ] 08_BeforeAfter_Methods.png
  [ ] 09_Test_ValidLogin.png
  [ ] 10_Test_AddSupplier.png
  [ ] 11_Test_CreatePO.png
  [ ] 12_Test_AddInventory.png
  [ ] 13_testng_xml_Config.png
  [ ] 14_Maven_Build_Success.png

[ ] App Screens (7)
  [ ] 15_App_Login_Page.png
  [ ] 16_App_Dashboard.png
  [ ] 17_App_Supplier_List.png
  [ ] 18_App_Add_Supplier.png
  [ ] 19_App_PurchaseOrder.png
  [ ] 20_App_Inventory.png
  [ ] 21_App_Budget.png

[ ] Test Execution (10)
  [ ] 22_Maven_Test_Start.png
  [ ] 23_Tests_Building.png
  [ ] 24_Chrome_Browser_Open.png
  [ ] 25_Test_Login_Executing.png
  [ ] 26_Test_Supplier_Executing.png
  [ ] 27_Test_PO_Executing.png
  [ ] 28_Console_Tests_Running.png
  [ ] 29_Console_Results.png
  [ ] 30_TestNG_Report.png
  [ ] 31_TestNG_Report_Details.png

[ ] Results (5)
  [ ] 32_Build_Success_Full.png
  [ ] 33_Test_Statistics.png
  [ ] 34_Report_Summary.png
  [ ] 35_Project_Complete.png
  [ ] 36_Final_Submission_Ready.png

TOTAL: 36 screenshots
```

---

## 🖼️ HOW TO TAKE SCREENSHOTS

### Windows:
```
Method 1: Snipping Tool
  - Press: Windows Key + Shift + S
  - Select area
  - Automatically copies to clipboard

Method 2: Built-in Screenshot
  - Press: Print Screen
  - Open Paint
  - Paste and save as PNG

Recommended: Download ShareX (free) or Snagit
```

### macOS:
```
Method 1: Screenshot Tool
  - Press: Cmd + Shift + 3 (full screen)
  - Press: Cmd + Shift + 4 (select area)
  - Saves to Desktop automatically

Method 2: Use Preview App
  - Open Preview
  - File → Take Screenshot
  - Choose window or selection
```

### Linux:
```
Method 1: Built-in Screenshot
  - Press: Ctrl + Print Screen
  - Or use Gnome Screenshot

Method 2: Scrot Command
  - scrot ~/screenshot.png
```

---

## 📌 IMPORTANT NOTES

1. **File names must be EXACT** - Use exact names from this guide
2. **Save as PNG** - All screenshots should be .png format
3. **Organize immediately** - Save each screenshot in correct folder
4. **Make them clear** - No blurry screenshots, maximize windows
5. **Show full windows** - Don't crop off important details

---

## ⏱️ TIME TO COMPLETE

- Setup screenshots: **10-15 minutes**
- Code screenshots: **15-20 minutes**
- App screenshots: **20-30 minutes**
- Test execution: **15-20 minutes**
- Results screenshots: **5-10 minutes**

**Total Time: 1.5-2 hours of screenshot work**

---

## 🚀 AFTER SCREENSHOTS ARE DONE

1. Verify all 36 screenshots are in `05_Screenshots/`
2. Check folder structure matches above
3. Run: `mvn test` one more time
4. Take final screenshot showing "BUILD SUCCESS"
5. Copy everything to `06_FinalSubmission/` folder
6. You're ready to submit!

---

**Good luck! You've got this! 🎉**

Generated: September 27, 2026
