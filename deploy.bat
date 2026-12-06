@echo off
rem Publish sekibo-collection to Vercel (production). Double-click to run.
rem Only committed files (git HEAD) are published - the same thing GitHub auto-deploy used to publish.
rem git push alone does NOT publish (Vercel is not connected to GitHub since 2026-12-06).
cd /d "%~dp0"
set "PATH=D:\game\.tools\node-v24.18.0-win-x64;%PATH%"
set "OUT=%TEMP%\deploy-sekibo-collection"
if exist "%OUT%" rmdir /s /q "%OUT%"
if exist "%OUT%.zip" del /q "%OUT%.zip"
mkdir "%OUT%"
echo Uncommitted changes below are NOT published: > deploy_log.txt
git status --short >> deploy_log.txt
echo Publishing commit: >> deploy_log.txt
git log --oneline -1 >> deploy_log.txt
git archive --format=zip -o "%OUT%.zip" HEAD
if errorlevel 1 goto fail
tar -xf "%OUT%.zip" -C "%OUT%"
if errorlevel 1 goto fail
pushd "%OUT%"
call npx --yes vercel@59.10.0 link --yes --project sekibo-collection --scope team_DEVj2yi4DRszpkMFlnwQeOHW >> "%~dp0deploy_log.txt" 2>&1
call npx --yes vercel@59.10.0 deploy --prod --yes --scope team_DEVj2yi4DRszpkMFlnwQeOHW >> "%~dp0deploy_log.txt" 2>&1
set "ERR=%ERRORLEVEL%"
popd
echo EXIT %ERR% >> deploy_log.txt
type deploy_log.txt
echo.
echo Done. The URL above is the public page.
pause
exit /b %ERR%
:fail
echo EXPORT FAILED. Nothing was published. >> deploy_log.txt
type deploy_log.txt
pause
exit /b 1
