const int BUTTON_W = 25;
const int BUTTON_A = 26;
const int BUTTON_S = 27;
const int BUTTON_D = 32;

int currentW = HIGH;
int currentA = HIGH;
int currentS = HIGH;
int currentD = HIGH;

int previousW = HIGH;
int previousA = HIGH;
int previousS = HIGH;
int previousD = HIGH;


const unsigned long debounceDelay = 35;

unsigned long lastTimeW = 0;
unsigned long lastTimeA = 0;
unsigned long lastTimeS = 0;
unsigned long lastTimeD = 0;

String lastCommand = "";

void setup()
{
  
  Serial.begin(115200);


  pinMode(BUTTON_W, INPUT_PULLUP);
  pinMode(BUTTON_A, INPUT_PULLUP);
  pinMode(BUTTON_S, INPUT_PULLUP);
  pinMode(BUTTON_D, INPUT_PULLUP);


  delay(1000);


  Serial.println("PHOENIX_CONTROLLER_READY");

  Serial.println("Controller initialized successfully.");

  Serial.println("Waiting for button input...");
}


void loop()
{

  readButtons();


  sendButtonInformation();


  delay(2);
}


void readButtons()
{

  int readingW = digitalRead(BUTTON_W);
  int readingA = digitalRead(BUTTON_A);
  int readingS = digitalRead(BUTTON_S);
  int readingD = digitalRead(BUTTON_D);


  if (readingW != previousW)
  {
    lastTimeW = millis();
  }

  if ((millis() - lastTimeW) > debounceDelay)
  {
    currentW = readingW;
  }

  previousW = readingW;




  if (readingA != previousA)
  {
    lastTimeA = millis();
  }

  if ((millis() - lastTimeA) > debounceDelay)
  {
    currentA = readingA;
  }

  previousA = readingA;


  if (readingS != previousS)
  {
    lastTimeS = millis();
  }

  if ((millis() - lastTimeS) > debounceDelay)
  {
    currentS = readingS;
  }

  previousS = readingS;


  if (readingD != previousD)
  {
    lastTimeD = millis();
  }

  if ((millis() - lastTimeD) > debounceDelay)
  {
    currentD = readingD;
  }

  previousD = readingD;
}




void sendButtonInformation()
{


  String command = "";

  if (currentW == LOW)
  {
    command += "W";
  }

  if (currentA == LOW)
  {
    command += "A";
  }

  if (currentS == LOW)
  {
    command += "S";
  }

  if (currentD == LOW)
  {
    command += "D";
  }


  
  if (command == "")
  {
    command = "N";
  }


  if (command != lastCommand)
  {
    Serial.println(command);

    lastCommand = command;
  }
}



