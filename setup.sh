#!/bin/bash
echo "Automation Script..."

if [ "$1" == "env" ]; then

touch .env

echo "MAIL_HOSTNAME=
WEB_PORT=8080
SMTP_HOST=$HOST
SMTP_PORT=465
SMTP_USE_SSL=true
SMTP_USE_TLS=false
SMTP_USERNAME=
SMTP_PASSWORD=
SMTP_FROM=
ENQUIRY_RECIPIENT=
MURAL_BOOKING_RECIPIENT="

echo "Enter your Gmail ID (e.g. example@gmail.com):"
read MAIL_ID

echo "Enter your Gmail App Password (Note: Use an App Password, not your regular Gmail password):"
read PASSWORD

echo "MAIL_HOSTNAME=smtp.gmail.com" >> .env 
echo "WEB_PORT=8080" >> .env
echo "SMTP_HOST=smtp.gmail.com" >> .env
echo "SMTP_PORT=465" >> .env
echo "SMTP_USE_SSL=true" >> .env
echo "SMTP_USE_TLS=false" >> .env
echo "SMTP_USERNAME=$MAIL_ID" >> .env
echo "SMTP_PASSWORD=$PASSWORD" >> .env
echo "SMTP_FROM=$MAIL_ID" >> .env
echo "ENQUIRY_RECIPIENT=$MAIL_ID" >> .env
echo "MURAL_BOOKING_RECIPIENT=" >> .env

elif [ "$1" == "start" ]; then

docker compose up --build -d
echo "Localhost URL: http://localhost:8080"
echo "Local IP URL: http://LOCAL-IP:8080"

elif [ "$1" == "status" ]; then

docker compose ps
echo "Localhost URL: http://localhost:8080"
echo "Local IP URL: http://LOCAL-IP:8080"

elif [ "$1" == "logs" ]; then

docker compose ps
docker compose logs -f frontend api

elif [ "$1" == "backup" ]; then

sudo mkdir ~/backup
sudo cp -r /var/mail/ ~/backup/mail/ 
sudo cp -r /var/mail-state/ ~/backup/mail-state/
sudo cp -r /var/log/mail/ ~/backup/mail-logs/
sudo cp -r /tmp/docker-mailserver/ ~/backup/docker-mailserver/
sudo cp -r /etc/letsencrypt/ ~/backup/letsencrypt/

elif [ "$1" == "stop" ]; then

docker compose down

elif [ "$1" == "help" ]; then
# Help Menu
echo "It is a custom made script to automate the web server..."
echo "Help Menu"
echo "[1] env    -> Set Up Environment Variables"
echo "[2] start  -> Start The Server" 
echo "[3] stop   -> Stop The Server"
echo "[4] status -> Status Of the Server"
echo "[5] logs   -> View Server Logs"
echo "[6] backup -> File Backup"
echo "[7] help   -> Help Menu"

else
# Error message
echo "Error..."
echo "Argument Command Missing..."
echo "Help Menu"
echo "[1] env    -> Set Up Environment Variables"
echo "[2] start  -> Start The Server" 
echo "[3] stop   -> Stop The Server"
echo "[4] status -> Status Of the Server"
echo "[5] logs   -> View Server Logs"
echo "[6] backup -> File Backup"
echo "[7] help   -> Help Menu"
fi