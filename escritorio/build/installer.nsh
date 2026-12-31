; © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
; Último paso de la instalación: el dueño escanea el QR y autoriza la computadora (Panel → Computadoras).
; El QR y la espera los hace el mismo programa: --estado, --vigilar y --pedir (main.js). En las actualizaciones (/S) esta página no sale.
!macro customFinishPage
  !include nsDialogs.nsh
  Var qrMsj
  Var qrYa
  Var qrCod
  Var qrFoto
  Function StartApp
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" ""
  FunctionEnd
  Function qrPedir
    Pop $0
    ${NSD_SetText} $qrMsj "Se abre WhatsApp con el mensaje listo. Envíelo."
    Exec '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" --pedir'
  FunctionEnd
  Function qrMira
    ${If} ${FileExists} "$PLUGINSDIR\ok.txt"
      ${NSD_KillTimer} qrMira
      StrCpy $qrYa 1
      ${NSD_SetText} $qrMsj "Autorizada. Toque Terminar."
      GetDlgItem $0 $HWNDPARENT 1
      EnableWindow $0 1
    ${EndIf}
  FunctionEnd
  Function qrEntra
    !insertmacro MUI_HEADER_TEXT "Último paso: autorizar esta computadora" "Se hace una sola vez. Después el programa abre normal."
    StrCpy $qrYa 0
    ExecWait '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" --estado "--salida=$PLUGINSDIR"' $1
    StrCpy $qrCod ""
    ClearErrors
    FileOpen $0 "$PLUGINSDIR\codigo.txt" r
    ${IfNot} ${Errors}
      FileRead $0 $qrCod
      FileClose $0
    ${EndIf}
    ${If} $1 == 0
      StrCpy $qrYa 1
    ${EndIf}
    nsDialogs::Create 1018
    Pop $0
    GetDlgItem $0 $HWNDPARENT 1
    SendMessage $0 ${WM_SETTEXT} 0 "STR:Terminar"
    EnableWindow $0 $qrYa
    GetDlgItem $0 $HWNDPARENT 3
    ShowWindow $0 ${SW_HIDE}
    GetDlgItem $0 $HWNDPARENT 2
    SendMessage $0 ${WM_SETTEXT} 0 "STR:Cerrar"
    EnableWindow $0 1
    ${If} $qrYa == 1
      ${NSD_CreateLabel} 0 20u 100% 30u "Esta computadora ya está autorizada. Toque Terminar para abrir DALACELL STORE."
      Pop $0
      nsDialogs::Show
    ${Else}
      Exec '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" --vigilar "--salida=$PLUGINSDIR"'
      ${NSD_CreateBitmap} 0 0 200 200 ""
      Pop $0
      ${NSD_SetBitmap} $0 "$PLUGINSDIR\qr.bmp" $qrFoto
      ${NSD_CreateLabel} 140u 0 160u 14u "Escanee para entrar"
      Pop $0
      CreateFont $1 "Segoe UI" 13 700
      SendMessage $0 ${WM_SETFONT} $1 1
      ${NSD_CreateLabel} 140u 20u 160u 32u "1. Abra la cámara de su celular$\r$\n2. Apunte a este código$\r$\n3. Toque Autorizar"
      Pop $0
      ${NSD_CreateButton} 140u 56u 130u 16u "Enviar el enlace por WhatsApp"
      Pop $0
      ${NSD_OnClick} $0 qrPedir
      ${NSD_CreateLabel} 140u 80u 160u 20u "Esperando que la autoricen..."
      Pop $qrMsj
      ${NSD_CreateLabel} 140u 106u 160u 10u "Código $qrCod"
      Pop $0
      ${NSD_CreateTimer} qrMira 1500
      nsDialogs::Show
      ${NSD_KillTimer} qrMira
      ${NSD_FreeBitmap} $qrFoto
    ${EndIf}
  FunctionEnd
  Function qrSale
    ${If} $qrYa != 1
      Abort
    ${EndIf}
    Call StartApp
  FunctionEnd
  Page custom qrEntra qrSale
!macroend
