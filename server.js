const express = require('express');
const path = require('path');
const apiRoutes = require('./src/routes/apiRoutes');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', apiRoutes);

app.get('/health', (request, response) => {
  response.json({ situacao: 'ok' });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
