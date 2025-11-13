@echo off
REM Simple batch script to fix cache configuration on AWS
REM This uses Git Bash if available, otherwise provides manual instructions

echo ========================================
echo Fixing Cache Configuration on AWS
echo ========================================
echo.

REM Check if Git Bash is available
where bash >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Git Bash found! Using it to fix SSH key permissions...
    echo.
    
    REM Fix permissions and connect
    bash -c "cd '%~dp0' && chmod 400 map-hms-key.pem && echo SSH key permissions fixed!"
    
    echo.
    echo Connecting to AWS server...
    echo.
    
    bash -c "cd '%~dp0' && ssh -i map-hms-key.pem ec2-user@13.60.92.37 'cd /var/www/map-hms && echo \"=== Starting Cache Fix ===\" && cp .env .env.backup.$(date +%%Y%%m%%d_%%H%%M%%S) && echo \"Backup created\" && (grep -q ^CACHE_STORE .env && sed -i \"s/^CACHE_STORE=.*/CACHE_STORE=database/\" .env && echo \"Updated CACHE_STORE\" || (echo \"\" >> .env && echo \"CACHE_STORE=database\" >> .env && echo \"Added CACHE_STORE\")) && echo \"Current setting:\" && grep CACHE_STORE .env && echo \"\" && echo \"Creating cache table...\" && sudo docker exec map-hms-app php artisan cache:table 2>/dev/null && echo \"Running migrations...\" && sudo docker exec map-hms-app php artisan migrate --force && echo \"Clearing caches...\" && sudo docker exec map-hms-app php artisan cache:clear && sudo docker exec map-hms-app php artisan config:clear && sudo docker exec map-hms-app php artisan route:clear && sudo docker exec map-hms-app php artisan view:clear && echo \"Restarting container...\" && sudo docker restart map-hms-app && echo \"\" && echo \"=== Cache Fix Completed Successfully! ===\"'"
    
    if %ERRORLEVEL% EQU 0 (
        echo.
        echo ========================================
        echo SUCCESS! Cache configuration fixed.
        echo ========================================
        echo.
        echo Next steps:
        echo 1. Rebuild the mobile app
        echo 2. Test student login
        echo 3. Verify profile loads correctly
        echo.
    ) else (
        echo.
        echo ========================================
        echo ERROR: Fix failed. Check error messages above.
        echo ========================================
    )
) else (
    echo Git Bash not found.
    echo.
    echo Please use one of these options:
    echo.
    echo Option 1: Install Git for Windows (includes Git Bash)
    echo   Download from: https://git-scm.com/download/win
    echo.
    echo Option 2: Use manual SSH connection
    echo   1. Open Git Bash or any SSH client
    echo   2. Navigate to this directory
    echo   3. Run: chmod 400 map-hms-key.pem
    echo   4. Run: ssh -i map-hms-key.pem ec2-user@13.60.92.37
    echo   5. Follow instructions in FIX_SUMMARY.md
    echo.
    echo Option 3: Use PuTTY
    echo   1. Convert PEM to PPK using PuTTYgen
    echo   2. Connect to 13.60.92.37 as ec2-user
    echo   3. Follow instructions in FIX_SUMMARY.md
    echo.
)

pause

