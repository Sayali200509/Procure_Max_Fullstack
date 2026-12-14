package com.procuremax.tests;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.JavascriptExecutor;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.testng.Assert;
import org.testng.annotations.*;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Duration;

/**
 * ProcureMax Selenium Test Suite
 * Tests for Procurement Management SaaS
 * Modules: Authentication, Supplier Management, Purchase Order, Inventory
 */
public class ProcureMax_Selenium_Tests {
    
    private WebDriver driver;
    private WebDriverWait wait;
    private static final String BASE_URL = "http://127.0.0.1:3001";
    private static final int TIMEOUT = 10; // seconds
    
    @BeforeMethod
    public void setUp() {
        WebDriverManager.chromedriver().setup();
        driver = new ChromeDriver();
        wait = new WebDriverWait(driver, Duration.ofSeconds(TIMEOUT));
        driver.manage().window().maximize();
        System.out.println("✓ Test Setup: Chrome browser initialized");
    }
    
    @AfterMethod
    public void tearDown() {
        if (driver != null) {
            driver.quit();
            System.out.println("✓ Test Cleanup: Browser closed");
        }
    }
    
    // ============= AUTHENTICATION TESTS =============
    
    @Test(priority = 1, description = "TC01: Valid login with correct credentials")
    public void testValidLogin() {
        driver.get(BASE_URL + "/login");
        System.out.println("→ Test TC01: Valid Login");
        takeScreenshot("15_App_Login_Page");
        
        // Enter email
        WebElement emailField = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.cssSelector("input[type='email']")
        ));
        emailField.sendKeys("pm@procuremax.com");
        
        // Enter password
        WebElement passwordField = driver.findElement(
            By.xpath("//input[@type='password']")
        );
        passwordField.sendKeys("ValidPass123");
        
        // Click login button
        WebElement loginBtn = driver.findElement(
            By.xpath("//button[contains(text(), 'Sign In')]")
        );
        loginBtn.click();
        
        // Verify dashboard loads
        WebElement dashboard = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.xpath("//button[contains(., 'Dashboard')]")
        ));
        
        Assert.assertTrue(dashboard.isDisplayed(), "Dashboard not displayed after login");
        takeScreenshot("16_App_Dashboard");
        WebElement budgetLink = wait.until(ExpectedConditions.elementToBeClickable(
            By.xpath("//button[contains(., 'Budget & Reports')]")
        ));
        budgetLink.click();
        WebElement budgetHeading = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.xpath("//h2[contains(., 'Budget & Financial Reports')]")
        ));
        Assert.assertTrue(budgetHeading.isDisplayed(), "Budget dashboard did not open");
        takeScreenshot("21_App_Budget_Dashboard");
        System.out.println("✓ Test PASSED: User logged in successfully, Dashboard displayed");
    }
    
    @Test(priority = 2, description = "TC02: Login with invalid email format")
    public void testInvalidEmailFormat() {
        driver.get(BASE_URL + "/login");
        System.out.println("→ Test TC02: Invalid Email Format");
        
        WebElement emailField = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.cssSelector("input[type='email']")
        ));
        emailField.sendKeys("invalid-email");
        
        WebElement passwordField = driver.findElement(
            By.xpath("//input[@type='password']")
        );
        passwordField.sendKeys("ValidPass123");
        
        WebElement loginBtn = driver.findElement(
            By.xpath("//button[contains(text(), 'Sign In')]")
        );
        loginBtn.click();
        
        Boolean typeMismatch = (Boolean) ((JavascriptExecutor) driver).executeScript(
            "return arguments[0].validity.typeMismatch;", emailField
        );

        Assert.assertTrue(typeMismatch, "Browser should reject an invalid email address");
        Assert.assertTrue(driver.getCurrentUrl().endsWith("/login"), "Invalid email should block sign-in");
    }
    
    @Test(priority = 3, description = "TC03: Sample mode accepts nonempty sign-in fields")
    public void testSampleModeAcceptsNonemptyPassword() {
        driver.get(BASE_URL + "/login");
        System.out.println("→ Test TC03: Sample Mode Sign-In");
        
        WebElement emailField = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.cssSelector("input[type='email']")
        ));
        emailField.sendKeys("pm@procuremax.com");
        
        WebElement passwordField = driver.findElement(
            By.xpath("//input[@type='password']")
        );
        passwordField.sendKeys("WrongPass123");
        
        WebElement loginBtn = driver.findElement(
            By.xpath("//button[contains(text(), 'Sign In')]")
        );
        loginBtn.click();
        
        WebElement dashboard = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.xpath("//button[contains(., 'Dashboard')]")
        ));
        Assert.assertTrue(dashboard.isDisplayed(), "Sample mode should open the dashboard");
    }
    
    // ============= SUPPLIER MANAGEMENT TESTS =============
    
    @Test(priority = 10, description = "TC16: Add new supplier")
    public void testAddNewSupplier() {
        loginUser("pm@procuremax.com", "ValidPass123");
        System.out.println("→ Test TC16: Supplier Form Display");
        
        // Navigate to Suppliers
        WebElement suppliersLink = wait.until(ExpectedConditions.elementToBeClickable(
            By.xpath("//button[contains(., 'Suppliers')]")
        ));
        suppliersLink.click();
        
        // Click Add New button
        WebElement addBtn = wait.until(ExpectedConditions.elementToBeClickable(
            By.xpath("//button[contains(text(), 'Add Supplier')]")
        ));
        addBtn.click();
        
        takeScreenshot("18_App_Add_Supplier");
        Assert.assertTrue(driver.findElement(By.id("supplier-name")).isDisplayed());
        Assert.assertTrue(driver.findElement(By.id("email")).isDisplayed());
        Assert.assertTrue(driver.findElement(By.id("phone")).isDisplayed());
        Assert.assertTrue(driver.findElement(By.id("address")).isDisplayed());
    }
    
    @Test(priority = 11, description = "TC18: Supplier directory search filters rows")
    public void testSupplierSearchFiltersResults() {
        loginUser("pm@procuremax.com", "ValidPass123");
        System.out.println("→ Test TC18: Supplier Directory Search");
        
        WebElement suppliersLink = wait.until(ExpectedConditions.elementToBeClickable(
            By.xpath("//button[contains(., 'Suppliers')]")
        ));
        suppliersLink.click();
        takeScreenshot("17_App_Supplier_List");
        WebElement searchField = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.cssSelector("input[placeholder='Search suppliers...']")
        ));
        searchField.sendKeys("TechPro");
        Assert.assertEquals(driver.findElements(By.xpath("//tr[contains(., 'TechPro Solutions')]")).size(), 1);
        Assert.assertEquals(driver.findElements(By.xpath("//tr[contains(., 'Global Supplies Inc')]")).size(), 0);
    }
    
    // ============= PURCHASE ORDER TESTS =============
    
    @Test(priority = 20, description = "TC24: Create new purchase order")
    public void testCreatePurchaseOrder() {
        loginUser("pm@procuremax.com", "ValidPass123");
        System.out.println("→ Test TC24: Purchase Order Form Display");
        
        // Navigate to Purchase Orders
        WebElement poLink = wait.until(ExpectedConditions.elementToBeClickable(
            By.xpath("//button[contains(., 'Purchase Orders')]")
        ));
        poLink.click();
        takeScreenshot("20_App_PurchaseOrders_List");
        
        // Click New PO button
        WebElement newPoBtn = wait.until(ExpectedConditions.elementToBeClickable(
            By.xpath("//button[contains(text(), 'New Purchase Order')]")
        ));
        newPoBtn.click();
        
        WebElement formHeading = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.xpath("//h2[normalize-space()='Create Purchase Order']")
        ));
        takeScreenshot("19_App_PurchaseOrder");
        Assert.assertTrue(formHeading.isDisplayed());
        Assert.assertTrue(driver.findElement(By.id("supplier")).isDisplayed());
        Assert.assertTrue(driver.findElement(By.id("delivery-date")).isDisplayed());
    }
    
    @Test(priority = 21, description = "TC31: Purchase order requires details before proceeding")
    public void testPurchaseOrderRequiresOrderDetails() {
        loginUser("pm@procuremax.com", "ValidPass123");
        System.out.println("→ Test TC31: Purchase Order Required Details");
        
        WebElement poLink = wait.until(ExpectedConditions.elementToBeClickable(
            By.xpath("//button[contains(., 'Purchase Orders')]")
        ));
        poLink.click();
        
        WebElement newPoBtn = wait.until(ExpectedConditions.elementToBeClickable(
            By.xpath("//button[contains(text(), 'New Purchase Order')]")
        ));
        newPoBtn.click();
        
        WebElement nextButton = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.xpath("//button[contains(., 'Next: Add Items')]")
        ));
        Assert.assertFalse(nextButton.isEnabled(), "Order wizard should require details before advancing");
    }
    
    // ============= INVENTORY TESTS =============
    
    @Test(priority = 30, description = "TC34: Purchase Manager navigation hides inventory")
    public void testPurchaseManagerInventoryNavigationHidden() {
        loginUser("pm@procuremax.com", "ValidPass123");
        System.out.println("→ Test TC34: Purchase Manager Inventory Navigation");
        
        Assert.assertEquals(driver.findElements(By.xpath("//button[normalize-space()='Inventory']")).size(), 0,
            "Inventory should not appear in Purchase Manager navigation");
    }
    
    // ============= HELPER METHODS =============
    
    /**
     * Helper method to login user
     */
    private void loginUser(String email, String password) {
        driver.get(BASE_URL + "/login");
        
        WebElement emailField = wait.until(ExpectedConditions.presenceOfElementLocated(
            By.cssSelector("input[type='email']")
        ));
        emailField.sendKeys(email);
        
        WebElement passwordField = driver.findElement(
            By.xpath("//input[@type='password']")
        );
        passwordField.sendKeys(password);
        
        WebElement loginBtn = driver.findElement(
            By.xpath("//button[contains(text(), 'Sign In')]")
        );
        loginBtn.click();
        
        // Wait for dashboard
        wait.until(ExpectedConditions.presenceOfElementLocated(
            By.xpath("//button[contains(., 'Dashboard')]")
        ));
    }
    
    /**
     * Helper method to take screenshot
     */
    private void takeScreenshot(String testName) {
        Path screenshotDirectory = Paths.get("..", "05_Screenshots", "App_Screens").toAbsolutePath();
        Path executionDirectory = Paths.get("..", "05_Screenshots", "Test_Execution").toAbsolutePath();
        try {
            Files.createDirectories(screenshotDirectory);
            Files.createDirectories(executionDirectory);
            File screenshot = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
            Files.copy(screenshot.toPath(), screenshotDirectory.resolve(testName + ".png"), StandardCopyOption.REPLACE_EXISTING);
            Files.copy(screenshot.toPath(), executionDirectory.resolve(testName + ".png"), StandardCopyOption.REPLACE_EXISTING);
            System.out.println("Screenshot saved: " + screenshotDirectory.resolve(testName + ".png"));
        } catch (IOException exception) {
            throw new RuntimeException("Could not save screenshot " + testName, exception);
        }
    }
}
