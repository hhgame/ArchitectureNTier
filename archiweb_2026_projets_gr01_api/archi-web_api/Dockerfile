# Utilise une image Node.js officielle
FROM node:22-alpine

# Crée le dossier de travail dans le conteneur
WORKDIR /app

# Copie les fichiers de dépendances
COPY package*.json ./

# Installe les dépendances
RUN npm install

# Copie tout le reste du code
COPY . .

# Expose le port 3000 (celui de NestJS)
EXPOSE 3000

# Commande de démarrage (Mode développement pour voir les logs)
CMD ["npm", "run", "start:dev"]