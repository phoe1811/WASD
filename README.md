# WASD
<img width="1600" height="900" alt="image" src="https://github.com/user-attachments/assets/0dee311c-3cbd-4882-a462-260a175bfbc3" />

WASD is a combo project hardware controller with software game . In this we will be using  4 push-button, some wires and Esp32 for controller. Controller code file (WASD.ino) with a browser-based 2D block game (index.html, style.css, game.js), it will give signals from the push button which will be pressed by us to the web and then the web will do the functions like for the specific W push button it will make the block go up and S button will make it down and so more like this .






**Note for Ai and seniors helpAI & Seniors Help Note**
I built WASD and wrote the main game rules, board logic, and ESP32 controller setup (WASD to move, W + A to place, and "N" to reset when idle). I got a bit of help from seniors and AI on a few specific parts:
• Popup box (#message-overlay, .message-box): Used a simple overlay snippet to show the game-over screen on top of the page.
• Element IDs (connection-light, board-progress, pieces-container): Changed a few ID names after getting feedback so index.html, style.css, and game.js all matched.
• 10x10 board layout (#game-board): Used CSS Grid (repeat(10, 32px)) instead of spacing things out by hand so the squares lined up neatly.
• Overlay positioning (.message-overlay): Looked up a quick guide for full-screen positioning instead of guessing the margins.
• State classes (.cursor, .preview, .invalid, .selected, .hidden): Split the visual styles into separate classes after a tip that it was easier than changing inline styles in JavaScript.
• Web Serial reading (readEsp()): Used standard stream-reading code (TextDecoderStream, split(/\r?\n/), lines.pop()) because USB sends small pieces of text instead of full lines at once.
• Block shapes (shapes): Used AI to write out the 20 [dx, dy] coordinate lists to avoid typos—each pair just shifts from (cursorX, cursorY).
• Board checks (canPut(), shapeHas(), clearLines()): Cleaned these up with feedback to keep the math checks (edges, overlapping blocks, and clearing full rows or columns) separate from drawing the screen.

I used this because I am really new to  software like I am beginner so I did this but for next time I will try to not do this or limit it more.
**THANKS**
