; Installs Device Empire for the current Windows user. No administrator rights needed.
Unicode true
!include MUI2.nsh
Name "Device Empire"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Device Empire"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\DeviceEmpire"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Device Empire.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "Device Empire"
VIAddVersionKey "FileDescription" "Device Empire setup"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "LegalCopyright" "Device Empire"
Section
  nsExec::Exec 'taskkill /IM "Device Empire.exe" /F'
  Pop $0
  Sleep 400
  SetOutPath "$INSTDIR"
  File /r "${APP}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\Device Empire.lnk" "$INSTDIR\Device Empire.exe"
  CreateShortcut "$SMPROGRAMS\Device Empire.lnk" "$INSTDIR\Device Empire.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Device Empire"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Device Empire.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd
; Uninstalling leaves the saved games alone. It only removes the folder if this really is where the game lives.
Section "Uninstall"
  nsExec::Exec 'taskkill /IM "Device Empire.exe" /F'
  Pop $0
  Sleep 400
  IfFileExists "$INSTDIR\Device Empire.exe" 0 +2
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\Device Empire.lnk"
  Delete "$SMPROGRAMS\Device Empire.lnk"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
