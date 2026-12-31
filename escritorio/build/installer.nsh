; © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
; Último paso de la instalación: la clave que da el dueño (Panel → Computadoras). La revisa el mismo programa: --estado, --pedir-clave y --clave= (main.js).
; En las actualizaciones (/S) esta página no sale.
!macro customFinishPage
  !include nsDialogs.nsh
  Var claveCaja
  Var claveMsj
  Var claveYa
  Var claveCod
  Function StartApp
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" ""
  FunctionEnd
  Function claveTecla
    Pop $0
    ${NSD_GetText} $claveCaja $1
    StrLen $2 $1
    GetDlgItem $0 $HWNDPARENT 1
    ${If} $2 >= 8
      EnableWindow $0 1
    ${Else}
      EnableWindow $0 0
    ${EndIf}
  FunctionEnd
  Function clavePedir
    Pop $0
    ${NSD_SetText} $claveMsj "Se abre WhatsApp con el mensaje listo. Envíelo y espere la clave."
    Exec '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" --pedir-clave'
  FunctionEnd
  Function claveEntra
    !insertmacro MUI_HEADER_TEXT "Último paso: la clave" "Se escribe una sola vez. Después el programa abre normal."
    StrCpy $claveYa 0
    ExecWait '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" --estado "--salida=$PLUGINSDIR\codigo.txt"' $1
    StrCpy $claveCod ""
    ClearErrors
    FileOpen $0 "$PLUGINSDIR\codigo.txt" r
    ${IfNot} ${Errors}
      FileRead $0 $claveCod
      FileClose $0
    ${EndIf}
    ${If} $1 == 0
      StrCpy $claveYa 1
    ${EndIf}
    nsDialogs::Create 1018
    Pop $0
    GetDlgItem $0 $HWNDPARENT 1
    SendMessage $0 ${WM_SETTEXT} 0 "STR:Terminar"
    EnableWindow $0 $claveYa
    GetDlgItem $0 $HWNDPARENT 3
    ShowWindow $0 ${SW_HIDE}
    GetDlgItem $0 $HWNDPARENT 2
    SendMessage $0 ${WM_SETTEXT} 0 "STR:Cerrar"
    EnableWindow $0 1
    ${If} $claveYa == 1
      ${NSD_CreateLabel} 0 20u 100% 30u "Esta computadora ya tiene la clave. Toque Terminar para abrir DALACELL STORE."
      Pop $0
    ${Else}
      ${NSD_CreateLabel} 0 4u 100% 20u "Pida la clave por WhatsApp al 7047-7013 y escríbala aquí."
      Pop $0
      ${NSD_CreateButton} 0 26u 130u 18u "Pedir la clave por WhatsApp"
      Pop $0
      ${NSD_OnClick} $0 clavePedir
      ${NSD_CreateLabel} 0 56u 100% 10u "Clave:"
      Pop $0
      ${NSD_CreateText} 0 68u 130u 16u ""
      Pop $claveCaja
      CreateFont $0 "Consolas" 14 700
      SendMessage $claveCaja ${WM_SETFONT} $0 1
      ${NSD_AddStyle} $claveCaja ${ES_UPPERCASE}
      ${NSD_SetTextLimit} $claveCaja 12
      ${NSD_OnChange} $claveCaja claveTecla
      ${NSD_CreateLabel} 0 90u 100% 24u ""
      Pop $claveMsj
      ${NSD_CreateLabel} 0 122u 100% 10u "Esta computadora es el código $claveCod"
      Pop $0
    ${EndIf}
    nsDialogs::Show
  FunctionEnd
  Function claveSale
    ${If} $claveYa != 1
      ${NSD_GetText} $claveCaja $1
      StrLen $2 $1
      ${If} $2 < 8
        Abort
      ${EndIf}
      ${NSD_SetText} $claveMsj "Revisando la clave..."
      GetDlgItem $0 $HWNDPARENT 1
      EnableWindow $0 0
      ExecWait '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "--clave=$1"' $2
      GetDlgItem $0 $HWNDPARENT 1
      EnableWindow $0 1
      ${If} $2 != 0
        ${If} $2 == 2
          ${NSD_SetText} $claveMsj "Esa clave no es. Revísela e intente de nuevo."
        ${ElseIf} $2 == 3
          ${NSD_SetText} $claveMsj "Todavía no le han dado la clave a esta computadora. Si se la acaban de dar, espere un minuto e intente de nuevo."
        ${Else}
          ${NSD_SetText} $claveMsj "No se pudo revisar. Vea el internet e intente de nuevo."
        ${EndIf}
        Abort
      ${EndIf}
    ${EndIf}
    Call StartApp
  FunctionEnd
  Page custom claveEntra claveSale
!macroend
