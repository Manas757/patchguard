FROM node:20
WORKDIR /app
RUN npm init -y && npm install express better-sqlite3 body-parser cors cookie-parser escape-html
CMD ["sh", "-c", "node setup.js && node target.js"]