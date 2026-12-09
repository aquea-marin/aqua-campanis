# Demo de la CLI con VHS (https://github.com/charmbracelet/vhs)
# Genera docs/media/aqua-cli.gif desde la raíz del repo:
#   make record-cli

Output docs/media/aqua-cli.mp4

Set Shell "bash"
Set FontFamily "JetBrainsMono Nerd Font"
Set FontSize 22
Set Width 1200
Set Height 700
Set Padding 24
Set Margin 0
Set Theme "Catppuccin Mocha"
Set Framerate 10
Set TypingSpeed 55ms
Set CursorBlink false

Hide
Type "export PATH=$HOME/.local/bin:$PATH"
Enter
Type "clear"
Enter
Show

Type "aqua list"
Enter
Sleep 4s

Type "aqua info forge"
Enter
Sleep 3s

Type "aqua forge 'aqua campanis'"
Enter
Sleep 4s

Type "aqua doctor"
Enter
Sleep 5s
