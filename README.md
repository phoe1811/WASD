# WASD
WASD is a combo project hardware controller with software game . In this we will be using  4 push-button, some wires and Esp32 for controller. Controller code file (WASD.ino) with a browser-based 2D block game (index.html, style.css, game.js), it will give signals from the push button which will be pressed by us to the web and then the web will do the functions like for the specific W push button it will make the block go up and S button will make it down and so more like this .
I will be documenting my work here with much of  Screenshots and short  lines .
<img width="959" height="510" alt="image" src="https://github.com/user-attachments/assets/d27e824f-89b1-4878-9052-aff18d45656f" />
working with the controller side code as I do not know too good C ++ but I am trying so It will take time for me to  make logic in code.

<img width="919" height="536" alt="Screenshot 2026-12-11 085147" src="https://github.com/user-attachments/assets/612a3242-e41a-4d69-84d9-f49b7e1edba0" />

Damn I did whole 1 hr work ad Its gone because I used wrong api I used waka's api instead of hackatime but now configured it up and its working correctly I think.


<img width="959" height="507" alt="Screenshot 2026-12-11 091625" src="https://github.com/user-attachments/assets/c512f482-d732-4bff-8e1b-7c6d92644f61" />

and  I am working with cotroler side code yet and I am stuck at the setup for sending button data info but still trying ad it might be done in some time

<img width="959" height="512" alt="Screenshot 2026-12-11 092241" src="https://github.com/user-attachments/assets/e961afc0-9966-4bf9-9897-abe95d6483c5" />
<img width="959" height="508" alt="Screenshot 2026-12-11 092310" src="https://github.com/user-attachments/assets/b06d925a-a950-4337-b385-24c917f2c28c" />
<img width="956" height="503" alt="Screenshot 2026-12-11 092351" src="https://github.com/user-attachments/assets/125287aa-9b19-4a30-83db-fe0edabab23c" />


Hurray controller side code doneee!! and now I will be moving to VS code for web 2d block game so firstly I will be writing index.html i know a little for it.
<img width="152" height="58" alt="Screenshot 2026-12-11 092418" src="https://github.com/user-attachments/assets/23517b8c-8765-4caf-8535-74a14c60454a" />

Going for <img width="268" height="87" alt="image" src="https://github.com/user-attachments/assets/602640ce-8eec-46bd-9757-58dfca72db1b" />
Still working with index.html <img width="494" height="488" alt="image" src="https://github.com/user-attachments/assets/58874f89-dbb6-4b5f-9eda-95e48cfb3ea5" />
I think it will take some time.
<img width="923" height="395" alt="image" src="https://github.com/user-attachments/assets/fdf341fe-3810-48a4-8449-46993b67c4a4" />
I am here right now.
All done guys its done damn all index.html , style.css , game.js 
ad the game is also working after doing some wiring debugs 

<img width="906" height="494" alt="Screenshot 2026-12-12 114213" src="https://github.com/user-attachments/assets/156be90a-32c6-4574-9f4a-503e3cff12ad" />
from this to this
<img width="915" height="500" alt="Screenshot 2026-12-12 150110" src="https://github.com/user-attachments/assets/ad8a7088-b549-4536-b0b5-7be160f09bae" />

<img width="916" height="503" alt="Screenshot 2026-12-12 150052" src="https://github.com/user-
attachments/assets/22813290-38c1-4044-b22a-8976d110351d" />
<img width="1600" height="900" alt="WhatsApp Image 2026-12-12 at 3 19 17 PM" src="https://github.com/user-attachments/assets/66b7b12a-e862-4500-9637-2b55d50e9505" />


**DAMNNN!!!!!!!!**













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
