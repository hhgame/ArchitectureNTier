# Image Node pour le dev
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

# Installe les dépendances (Angular CLI inclus si besoin)
RUN npm install

COPY . .

# Expose le port 4200
EXPOSE 4200

# En Docker sur Windows, on garde le polling pour fiabiliser la détection des
# fichiers. Le watch et le live reload restent actifs pour éviter un rebuild
# manuel à chaque modification front.
CMD ["npm", "start"]
