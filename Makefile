.PHONY: install test uninstall
install:
	./install.sh
test:
	gjs -m usage.test.js
uninstall:
	-gnome-extensions disable sess-usage@agent-sessions
	rm -f $${XDG_DATA_HOME:-$$HOME/.local/share}/gnome-shell/extensions/sess-usage@agent-sessions
