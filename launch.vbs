' Launches ReviewLab with no console window. Shortcuts point at: wscript.exe launch.vbs
Set shell = CreateObject("WScript.Shell")
folder = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = folder
shell.Run "node """ & folder & "\launch.cjs""", 0, False
