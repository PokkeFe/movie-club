FROM node:14-alpine
COPY /app /app
WORKDIR /app
RUN npm install
ENV PORT=80
CMD node ./index.js