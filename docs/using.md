# Using Kehai

[Documentation](README.md) › Using Kehai

- [First run](#first-run)
- [Keys and touch](#keys-and-touch)
- [The header](#the-header)
- [Window and displays](#window-and-displays)
- [In the tray](#in-the-tray)
- [Away and night](#away-and-night)
- [Updating](#updating)
- [When something goes wrong](#when-something-goes-wrong)

## First run

The first time it opens, Kehai runs a short setup. It asks which display it is for and
moves there as soon as you choose, so the rest of setup happens on the panel itself:
what it can read on this machine, notifications included, then the layout and colours,
drawn for that display, and last whether it starts with Windows.

**Skip setup** opens the panel as it is, and **Settings → About → Run setup again**
brings setup back. A copy updated from 0.6 or earlier skips it.

## Keys and touch

| Key | Does |
| --- | --- |
| `S` | Open and close settings |
| `Esc` | Back to the dashboard |
| `F11` | Fullscreen |

Nothing on the panel you can press is smaller than 28px, so a touchscreen needs no
mode of its own. Transport and timer buttons are bigger still.

Hold a tile for half a second, or right-click it, and that widget's options open beside
it. The rest of the panel dims and the tile stays lit, so a change shows on it as you
make it. Dragging the seek bar never counts as a hold. On a remote panel a hold only
says the options are on the computer Kehai runs on.

## The header

The layout's name in the header switches layout: tap it, or press Ctrl K, for a list
of the layouts, with each one drawn small as it sits in this window, and the dock's
scenes under them. With a keyboard, typing narrows the list, the arrow keys move
through it and Enter uses the one picked. On a touchscreen, swipe sideways along the
header for the next or previous layout. The gear, or S, opens settings, where typing in
**Find a setting** lists the rows that match and takes you to the one you pick.

Beside the layout, a dot and a word say where the panel's data comes from:

| Header | Means |
| --- | --- |
| `ENGINE` | The desktop app, reading this machine |
| `MOCK` | The renderer on its own, in a browser, with made-up data |
| `REMOTE` | A [remote panel](remote-panel.md), showing another machine |
| `REMOTE · VIEW ONLY` | The same, with its buttons turned off by the host |
| `REMOTE · OFFLINE SINCE 23:12` | The host stopped answering at 23:12; every tile is dimmed |

**Settings → Window** can hide the header until you move to the top of the screen.

## Window and displays

The window is undecorated and draws its own title bar; drag it by the top strip. The
green light at its right end fills the display or puts Kehai in a window, and the red
one hides it in the tray.

**Settings → Window** shows your displays as the system arranges them. Tap one and
Kehai moves there, filling it or in a window. It reopens on that display, and if the
display is not connected it opens in a window on the main one instead, says so in the
header, and moves back by itself once the display returns. Dragging it onto another
display makes that the one it is for.

The same page turns on starting with Windows and the auto-hiding header.

## In the tray

Kehai lives in the tray, as a wallpaper app does: it has no taskbar button and is not
in Alt+Tab. Windows 11 puts a new icon under `^` at first; drag it onto the taskbar to
keep it in sight.

Click the icon to show the panel and again to hide it. If the panel is behind another
window, a click brings it to the front instead. The diamond fills in while an agent
waits on you, and the icon's hover text says where the panel is and how many remote
panels are connected. Right-click it for the rest:

| Item | Does |
| --- | --- |
| **Go to** a session | While agents wait on you, up to three, longest waiting first: brings that session's window to the front, as a tap on it in the panel does |
| **Hide the panel** / **Show the panel** | The same as a click |
| **Move to** | Puts the panel on another display, as Settings → Window does |
| **Settings** | Shows the panel with Settings open |
| **Report a bug** | See [When something goes wrong](#when-something-goes-wrong) |
| **Open the log folder** | Shows `kehai.log` in Explorer |
| **Check for updates** | Reads **Install 0.x.y** once one is found |
| **Quit Kehai** | Stops Kehai, remote panels included |

Closing the panel hides it, and Kehai carries on: its readings, the agents it watches,
any tablet showing its panel. The first time, it says so and offers to quit instead.
Starting Kehai again while it runs shows the panel rather than a second copy.

**Settings → Window → Taskbar button** brings back the button and Alt+Tab. **When Kehai
starts** can keep the panel hidden, for a desk where a tablet is the panel. On a Linux
desktop with no tray, Kehai keeps its taskbar entry and closing it quits.

## Away and night

**Settings → Appearance** turns the panel down at night, between two times you set, and
decides what it shows while nobody is at the computer.

<p align="center">
  <img src="screenshots/appearance.png" alt="Settings, Appearance, at night, with Find a setting at the top and Close at the foot: This display's brightness at 80% as ten blocks with minus and plus, held at 36% for the night until 07:00, then the night's hours, 22:00 to 07:00, and how dim, Half" width="80%">
</p>

Most displays let programs set their brightness, over a control line called DDC/CI.
On one that does, Kehai turns the display's own backlight down, so what it draws keeps
its contrast and black is really dark. **This display → Brightness** sets the level
night and away come back to, and the display's own buttons set it too. How far night
goes is a share of that level:

| How dim | The display | What Kehai draws |
| --- | --- | --- |
| **A little** | 75% of your level | As it is |
| **Half** | 45% of your level | As it is |
| **A lot** | As low as it goes | Darker as well |

On a display that doesn't answer, or while Kehai is on another display than the one it
is for, Kehai leaves every display's brightness alone and darkens what it draws instead.

After a while with no keyboard, mouse or touch — 10 minutes unless you pick 5, 30 or
never — it goes quiet. What it shows then is your choice:

| Quiet view | Shows |
| --- | --- |
| **Clock** | The time, dim, and only what is running or waiting on you, with notifications as a count and never their text. The display turns down as at night |
| **Dimmed panel** | The panel as it was, with notification text hidden. The display turns down as at night, or the panel is drawn at half brightness where it can't |
| **Nothing** | Dark, with the display as low as it goes, until an agent waits on you. Then it shows the agent, with the display turned down as at night |

A touch or a nudge of the mouse brings it back, and the first tap only wakes it, so it
never presses a button you could not see. While Windows is locked its lock screen
covers every display, and Kehai stops drawing.

Many displays save each change of brightness to their own memory, so Kehai changes it
only when something changes: night starting or ending, you leaving or coming back. A
change made with the display's buttons by day becomes your level; at night it lasts
until morning. When Kehai quits, or is hidden in the tray, the display gets your level
back, and if Kehai ever stops unexpectedly, it puts it back the next time it starts.
Setting the brightness works on Windows for now.

Setup turns night and away on. A copy that already had settings keeps both off until
you turn them on.

## Updating

An installed copy updates itself. **Settings → About → Check** asks GitHub for the
latest release, shows what changed, and **Install** closes Kehai, runs the new
installer and opens it again. Turn on **Check automatically** to have it look once a
day; it is off until you do.

Every update is signed, and Kehai refuses one whose signature does not match the key
built into it. The portable build cannot replace itself, so it links to the release
page instead.

## When something goes wrong

Kehai keeps a log on this PC of what it started, what failed and why: `kehai.log`, in
its local app-data folder. **Settings → About** lists the last five problems, each with
what Kehai did about it, and has:

| Row | Does |
| --- | --- |
| **Log** | **Open folder** shows the file; **Copy** copies its last 200 lines |
| **More detail** | Also logs, once a minute, how often each source published and the processor time each part of Kehai used, until Kehai restarts |
| **Report a bug** | Opens a new issue on GitHub with the version, Windows, your displays and the last problems filled in. You write what happened, read the rest, and press Create, or don't |

If Kehai closed unexpectedly, the next start says so under the header, with **Report
it**. What the log holds, and never holds, is in [Privacy](privacy.md).
