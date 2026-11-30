"""Read what you copied, on a Mac, Linux or Windows."""

import subprocess

# Each computer has its own way to print the clipboard. The first that works wins.
COMMANDS = [
    ["pbpaste"],                                                 # Mac
    ["wl-paste", "--no-newline"],                                # Linux (Wayland)
    ["xclip", "-selection", "clipboard", "-o"],                  # Linux (X11)
    ["powershell", "-NoProfile", "-Command", "Get-Clipboard"],   # Windows
]


def paste():
    """The text you copied, or "" if there's none we can read."""
    for command in COMMANDS:
        try:
            done = subprocess.run(command, capture_output=True, check=True,
                                  encoding="utf-8", errors="replace")
        except (OSError, subprocess.CalledProcessError):
            continue
        return done.stdout
    return ""
