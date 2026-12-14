# 📖 PROCUREMAX STQA - STEP BY STEP WALKTHROUGH

**Follow these exact steps in order. Everything is automated except screenshots.**

---

## PHASE 0: PREPARATION (5 minutes)

### Step 0.1: Verify This Folder Structure
```
Make sure you have:
  ✓ 01_Documentation/ (4 .docx files)
  ✓ 02_Code/ (pom.xml, testng.xml, .java file)
  ✓ 03_Guides/ (this file + SCREENSHOT_GUIDE.md)
  ✓ 04_Scripts/ (SETUP_WINDOWS.bat or SETUP_LINUX_MAC.sh)
  ✓ 05_Screenshots/ (empty folders: Setup, Code_Implementation, etc.)
  ✓ README.md
```

### Step 0.2: Prepare Your Computer
- Close unnecessary programs
- Make sure you have 4GB free RAM
- Have Chrome browser ready
- Have VS Code installed

### Step 0.3: Know Your OS
- **Windows:** You'll use `.bat` files
- **Linux/Mac:** You'll use `.sh` files

---

## PHASE 1: AUTOMATED SETUP (30-40 minutes)

### Step 1.1: Choose Your OS Path

**👉 If you're on WINDOWS, follow 1.2W**  
**👉 If you're on LINUX/MAC, follow 1.2L**

---

### WINDOWS PATH (1.2W - 1.5W)

#### Step 1.2W: Navigate to Scripts Folder
```
1. Open File Explorer
2. Navigate to: 04_Scripts folder
3. You should see: SETUP_WINDOWS.bat
```

#### Step 1.3W: Run Setup Script
```
1. Double-click: SETUP_WINDOWS.bat
2. A command prompt will open
3. Read all the messages
4. When asked, press any key to continue
5. Let it run completely (takes 3-5 minutes)
```

**What the script does:**
- Checks Java installation (outputs: java version)
- Checks Maven installation (outputs: mvn -version)
- Checks Chrome installation
- Downloads all Selenium dependencies (takes 2-3 minutes)
- Creates screenshot folders

**SUCCESS:** You see "BUILD SUCCESS" message

**If you get ERROR:**
- Make sure Java is installed: `java -version`
- Make sure Maven is installed: `mvn -version`
- If missing, install from:
  - Java: https://www.oracle.com/java/technologies/downloads/
  - Maven: https://maven.apache.org/download.cgi

#### Step 1.4W: Screenshot #1 - Setup Complete
```
AFTER setup script finishes:
1. Take screenshot of the command prompt showing BUILD SUCCESS
2. Save as: 01_Java_Version.png (in 05_Screenshots/Setup/)
3. Close the command prompt
```

---

### LINUX/MAC PATH (1.2L - 1.5L)

#### Step 1.2L: Open Terminal
```bash
1. Open Terminal
2. Navigate to: cd path/to/ProcureMax_STQA_Complete/04_Scripts
3. Make script executable: chmod +x SETUP_LINUX_MAC.sh
```

#### Step 1.3L: Run Setup Script
```bash
1. Run: bash SETUP_LINUX_MAC.sh
2. Watch the output
3. Read all messages
4. Let it complete (5-10 minutes)
```

**What the script does:**
- Checks Java installation
- Checks Maven installation
- Checks Chrome/Chromium installation
- Downloads all Selenium dependencies
- Creates screenshot folders

**SUCCESS:** You see "SETUP COMPLETE!" message

#### Step 1.4L: Screenshot #1 - Setup Complete
```
AFTER setup script finishes:
1. Take screenshot showing "SETUP COMPLETE!"
2. Save as: 01_Java_Version.png (in 05_Screenshots/Setup/)
```

---

### Step 1.5: Verify Maven Installation Worked
```bash
# In terminal/command prompt, run:
mvn -version

# Should show something like:
# Apache Maven 3.9.0
# Java version: 11.0.20
```

**If you see version numbers:** ✅ Setup worked!  
**If you see "command not found":** ❌ Maven not in PATH, install manually

---

## PHASE 2: CODE INVESTIGATION (15 minutes)

### Step 2.1: Open VS Code with Project
```bash
1. Open Terminal/Command Prompt
2. Navigate to: 02_Code folder
3. Run: code .
4. VS Code will open with project loaded
```

### Step 2.2: Explore File Structure
```
In VS Code, you should see:
  ├── pom.xml (Maven configuration)
  ├── testng.xml (TestNG configuration)
  └── ProcureMax_Selenium_Tests.java (main test code)
```

### Step 2.3: Screenshots #2-14: Code Files

**Take these screenshots in order:**

1. **Screenshot #2:** pom.xml full file
   - Click on pom.xml in VS Code
   - Take screenshot showing full file
   - Save as: 06_pom_xml_Full.png

2. **Screenshot #3:** Java file header
   - Click on ProcureMax_Selenium_Tests.java
   - Scroll to top
   - Show imports
   - Save as: 07_TestClass_Header.png

3. **Screenshot #4:** Before/After methods
   - Scroll to @BeforeMethod
   - Show @BeforeMethod and @AfterMethod
   - Save as: 08_BeforeAfter_Methods.png

4. **Screenshot #5:** testValidLogin method
   - Find: @Test public void testValidLogin()
   - Show this complete method
   - Save as: 09_Test_ValidLogin.png

5. **Screenshot #6:** testAddNewSupplier method
   - Find: @Test public void testAddNewSupplier()
   - Show this complete method
   - Save as: 10_Test_AddSupplier.png

6. **Screenshot #7:** testCreatePurchaseOrder method
   - Find: @Test public void testCreatePurchaseOrder()
   - Show this complete method
   - Save as: 11_Test_CreatePO.png

7. **Screenshot #8:** testAddInventoryItem method
   - Find: @Test public void testAddInventoryItem()
   - Show this complete method
   - Save as: 12_Test_AddInventory.png

8. **Screenshot #9:** testng.xml file
   - Click on testng.xml in VS Code
   - Show entire file
   - Save as: 13_testng_xml_Config.png

9. **Screenshot #10:** Maven build success (from Phase 1)
   - If you don't have this, run: `mvn clean install`
   - Screenshot showing BUILD SUCCESS
   - Save as: 14_Maven_Build_Success.png

---

## PHASE 3: PREPARE APPLICATION (30 minutes)

### Step 3.1: Start ProcureMax Backend
```bash
# In terminal:
1. Navigate to: backend folder
2. Run: npm install
3. Wait for completion
4. Run: npm start
5. You should see: "Server listening on port 3000"
```

**Screenshot #11:** Backend running
- Take screenshot showing port 3000 message
- Save as: 15_Backend_Running.png

### Step 3.2: Start ProcureMax Frontend
```bash
# In NEW terminal:
1. Navigate to: frontend folder
2. Run: npm install
3. Wait for completion
4. Run: npm start
5. You should see: "VITE v4.x.x ready in Xms"
```

**Screenshot #12:** Frontend running
- Take screenshot showing VITE ready message
- Save as: 16_Frontend_Running.png

### Step 3.3: Open Application in Browser
```
1. Open Chrome/Firefox browser
2. Go to: http://localhost:5173
3. You should see ProcureMax login page
```

**Screenshot #13:** Login page
- Show ProcureMax login screen
- Save as: 17_App_Login_Page.png

### Step 3.4: Login to Application
```
1. Enter email: pm@procuremax.com
2. Enter password: ValidPass123
3. Click Login
4. You should see Dashboard
```

**Screenshot #14:** Dashboard
- Save as: 18_App_Dashboard.png

### Step 3.5: Explore Application Pages

Take these 5 screenshots by navigating through the menu:

1. **Supplier Management**
   - Click on menu: Suppliers
   - Save as: 19_App_Supplier_List.png

2. **Add Supplier Form**
   - Click: Add New Supplier
   - Save as: 20_App_Add_Supplier.png

3. **Purchase Order**
   - Click on menu: Purchase Orders
   - Save as: 21_App_PurchaseOrder.png

4. **Inventory**
   - Click on menu: Inventory
   - Save as: 22_App_Inventory.png

5. **Budget**
   - Click on menu: Budget
   - Save as: 23_App_Budget.png

---

## PHASE 4: RUN TESTS (20-30 minutes)

### Step 4.1: Open New Terminal for Tests
```
1. Open a NEW terminal/command prompt
2. Navigate to: 02_Code folder
3. Do NOT close backend/frontend terminals
```

### Step 4.2: Run Maven Test
```bash
# In the test terminal:
mvn clean test

# You will see:
# [INFO] Scanning for projects...
# [INFO] Building...
# [INFO] Compiling...
# [INFO] Running tests...
```

**Screenshot #15:** Maven test starting
- Show: mvn clean test command in terminal
- Save as: 24_Maven_Test_Start.png

### Step 4.3: Watch Tests Execute

**Important:** You will see Chrome browser open automatically!

**What happens:**
1. Chrome opens (don't close it!)
2. Selenium logs into ProcureMax
3. Selenium fills out forms automatically
4. Tests run one by one
5. Chrome closes when done

**Take these screenshots while tests run:**

1. **Tests building**
   - Screenshot showing: "[INFO] Building" or "Compiling"
   - Save as: 25_Tests_Building.png

2. **Chrome opens**
   - Screenshot of Chrome window opening
   - Save as: 26_Chrome_Open.png

3. **Selenium logging in**
   - Screenshot of browser typing username/password
   - Save as: 27_Test_Login_Executing.png

4. **Selenium filling forms**
   - Screenshot of Selenium filling supplier form or PO
   - Save as: 28_Test_Executing.png

5. **Console output**
   - Screenshot of terminal showing: "Tests run: 42"
   - Save as: 29_Console_Running.png

6. **Final results**
   - Screenshot showing: "BUILD SUCCESS"
   - Save as: 30_Console_Results.png

### Step 4.4: Tests Complete

**You should see:**
```
[INFO] Tests run: 42, Failures: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

**If you see BUILD FAILURE:**
- Check error messages in console
- Make sure backend is running on port 3000
- Make sure frontend is running on port 5173

---

## PHASE 5: VIEW TEST REPORTS (15 minutes)

### Step 5.1: Open Test Report
```bash
# After tests complete, run:
mvn surefire-report:report

# Then open:
# Windows: start target\surefire-reports\index.html
# Mac/Linux: open target/surefire-reports/index.html
```

**Screenshot #16:** Test report main page
- Show: List of all tests, pass/fail statistics
- Save as: 31_TestNG_Report.png

### Step 5.2: View Test Details
```
1. In the HTML report, click on a test name
2. View the test details page
3. Shows: test name, duration, status
```

**Screenshot #17:** Test details
- Show details of one test
- Save as: 32_TestNG_Report_Details.png

### Step 5.3: Final Proof Screenshots

**Screenshot #18:** Success message
- Show terminal with: BUILD SUCCESS
- Save as: 33_Build_Success.png

**Screenshot #19:** Statistics
- From console, show: Tests run: 42, Failures: 0
- Save as: 34_Test_Statistics.png

**Screenshot #20:** Final submission ready
- Show all folders organized in File Explorer
- Save as: 35_Final_Ready.png

---

## PHASE 6: ORGANIZE & SUBMIT (30 minutes)

### Step 6.1: Organize Screenshots

**Make sure all 36 screenshots are in correct folders:**

```
05_Screenshots/
├── Setup/ (5 files)
│   ├── 01_Java_Version.png
│   ├── 02_Maven_Version.png
│   ├── 03_Chrome_Version.png
│   ├── 04_Project_Folder.png
│   └── 05_VSCode_Open.png
│
├── Code_Implementation/ (9 files)
│   ├── 06_pom_xml_Full.png
│   ├── 07_TestClass_Header.png
│   ... etc
│
├── App_Screens/ (7 files)
│   ├── 17_App_Login_Page.png
│   ... etc
│
├── Test_Execution/ (10 files)
│   ├── 24_Maven_Test_Start.png
│   ... etc
│
└── Results/ (5 files)
    ├── 31_TestNG_Report.png
    ... etc
```

### Step 6.2: Copy to Final Submission Folder
```bash
1. Copy entire 01_Documentation/ to 06_FinalSubmission/
2. Copy entire 02_Code/ to 06_FinalSubmission/
3. Copy entire 05_Screenshots/ to 06_FinalSubmission/
4. Copy README.md to 06_FinalSubmission/
```

### Step 6.3: Verify Complete Package
```
06_FinalSubmission/ should have:
✓ 01_Documentation/ (4 .docx files)
✓ 02_Code/ (pom.xml, testng.xml, .java file)
✓ 05_Screenshots/ (36 images, organized)
✓ README.md
```

### Step 6.4: Create Submission File
```bash
# Create a ZIP file:
# Right-click 06_FinalSubmission/ → Send to → Compressed folder
# Or: zip -r ProcureMax_STQA_Final.zip 06_FinalSubmission/
```

---

## PHASE 7: FINAL VERIFICATION (15 minutes)

### Step 7.1: Checklist Before Submission

```
[ ] All 4 documentation files present
[ ] All 3 code files present
[ ] All 36 screenshots present
[ ] Screenshots organized in 5 folders
[ ] All screenshots are PNG format
[ ] Filenames match SCREENSHOT_GUIDE.md
[ ] Can run "mvn test" successfully
[ ] Test report generates without errors
[ ] README.md included
[ ] Folder structure is clean
```

### Step 7.2: Faculty Demo Simulation

Practice this 10-minute demo:

```
1. Open VS Code (2 min)
   - Show pom.xml with Selenium dependencies
   - Show Java test code
   - Show testng.xml

2. Run Maven Test (5 min)
   - Command: mvn clean test
   - Let tests execute
   - Show Chrome automating

3. Show Test Report (3 min)
   - Open target/surefire-reports/index.html
   - Show all tests, pass/fail statistics
```

### Step 7.3: Ready for Submission!

You're done when you have:
- ✅ All files organized
- ✅ All screenshots taken and organized
- ✅ Can run tests successfully
- ✅ Test report generates
- ✅ Can demo for 10 minutes

---

## ⏱️ TIMELINE SUMMARY

| Phase | Time | Status |
|-------|------|--------|
| 0. Preparation | 5 min | Quick |
| 1. Automated Setup | 30 min | Automated |
| 2. Code Investigation | 15 min | Screenshots |
| 3. App Preparation | 30 min | Setup |
| 4. Run Tests | 30 min | Execution |
| 5. View Reports | 15 min | Verification |
| 6. Organize & Submit | 30 min | Assembly |
| 7. Final Check | 15 min | Verification |
| **TOTAL** | **3.5 hours** | **COMPLETE** |

---

## 🚨 TROUBLESHOOTING DURING STEPS

### "Java not found" (Step 1)
→ Install from: https://www.oracle.com/java/technologies/downloads/

### "Maven not found" (Step 1)
→ Install from: https://maven.apache.org/

### "Port 3000 already in use" (Step 3)
→ Kill process: `lsof -i :3000` then `kill -9 <PID>`

### "Port 5173 already in use" (Step 3)
→ Kill process or use: `npm start -- --port 5174`

### "Chrome driver not found" (Step 4)
→ Don't worry! WebDriverManager auto-downloads it

### "Tests timeout" (Step 4)
→ Increase TIMEOUT in Java code to 15 seconds

### "Tests fail" (Step 4)
→ Make sure both backend AND frontend are running

---

## ✅ SUCCESS INDICATORS

After each phase, you should see:

**After Phase 1:** "BUILD SUCCESS" message  
**After Phase 2:** All code files visible in VS Code  
**After Phase 3:** ProcureMax login page in browser  
**After Phase 4:** "Tests run: 42" in console  
**After Phase 5:** HTML test report opens  
**After Phase 6:** All files organized cleanly  
**After Phase 7:** Can run mvn test and get success  

---

## 🎉 YOU'RE DONE!

When you reach this point:
```
✅ Setup complete
✅ 36 screenshots taken and organized
✅ mvn test runs successfully
✅ Test report generates
✅ Files organized for submission
✅ Ready to demo for faculty
```

**Congratulations! Your STQA project is complete!** 🎓

---

**Time to complete: 3-4 hours total**  
**You can do this! Good luck! 🚀**
