# Usamos una imagen ligera de Node.js
FROM node:20-alpine

# Creamos el directorio de la app
WORKDIR /app

# Copiamos archivos de dependencias
COPY package*.json ./

# Instalamos dependencias
RUN npm install

# Copiamos el resto del código
COPY . .

# Construimos el proyecto NestJS
RUN npm run build

# Exponemos el puerto 3000 (el que configuramos en Nginx)
EXPOSE 3000

# Comando para arrancar la app
CMD ["npm", "run", "start:prod"]