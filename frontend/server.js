const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.static('public'));
app.use(express.json());

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>TP Docker Compose - Blog</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 20px;
        }
        .container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          border-radius: 20px;
          padding: 40px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }
        h1 {
          color: #667eea;
          margin-bottom: 10px;
          font-size: 2.5em;
        }
        .subtitle {
          color: #666;
          margin-bottom: 30px;
          font-size: 1.1em;
        }
        .form-group {
          margin-bottom: 20px;
        }
        label {
          display: block;
          margin-bottom: 8px;
          color: #333;
          font-weight: 600;
        }
        input, textarea {
          width: 100%;
          padding: 12px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 16px;
          transition: border-color 0.3s;
        }
        input:focus, textarea:focus {
          outline: none;
          border-color: #667eea;
        }
        textarea {
          min-height: 120px;
          resize: vertical;
        }
        button {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 12px 30px;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s;
        }
        button:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }
        .articles {
          margin-top: 40px;
        }
        .article {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 12px;
          margin-bottom: 20px;
          border-left: 4px solid #667eea;
        }
        .article h3 {
          color: #333;
          margin-bottom: 10px;
        }
        .article p {
          color: #666;
          line-height: 1.6;
        }
        .article-date {
          font-size: 0.85em;
          color: #999;
          margin-top: 10px;
        }
        .badge {
          display: inline-block;
          background: #28a745;
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 0.85em;
          margin-bottom: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🐳 Blog Docker Compose</h1>
        <p class="subtitle">TP Démonstratif - Architecture Multi-Services</p>
        <span class="badge">✓ 4 conteneurs actifs</span>
        
        <form id="articleForm">
          <div class="form-group">
            <label for="title">Titre de l'article</label>
            <input type="text" id="title" required placeholder="Entrez le titre...">
          </div>
          <div class="form-group">
            <label for="content">Contenu</label>
            <textarea id="content" required placeholder="Écrivez votre contenu..."></textarea>
          </div>
          <button type="submit">Publier l'article</button>
        </form>

        <div class="articles">
          <h2>Articles publiés</h2>
          <div id="articlesList"></div>
        </div>
      </div>

      <script>
        const form = document.getElementById('articleForm');
        const articlesList = document.getElementById('articlesList');

        async function loadArticles() {
          try {
            const response = await fetch('/api/articles');
            const articles = await response.json();
            
            if (articles.length === 0) {
              articlesList.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">Aucun article pour le moment. Soyez le premier à publier !</p>';
              return;
            }
            
            articlesList.innerHTML = articles.map(article => 
              '<div class="article">' +
                '<h3>' + article.title + '</h3>' +
                '<p>' + article.content + '</p>' +
                '<div class="article-date">Publié le ' + new Date(article.created_at).toLocaleString('fr-FR') + '</div>' +
              '</div>'
            ).join('');
          } catch (error) {
            articlesList.innerHTML = '<p style="color: red;">Erreur de chargement des articles</p>';
          }
        }

        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const title = document.getElementById('title').value;
          const content = document.getElementById('content').value;

          try {
            await fetch('/api/articles', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title, content })
            });
            
            form.reset();
            loadArticles();
          } catch (error) {
            alert('Erreur lors de la publication');
          }
        });

        loadArticles();
        setInterval(loadArticles, 5000);
      </script>
    </body>
    </html>
  `);
});

app.get('/api/articles', async (req, res) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/articles`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/articles', async (req, res) => {
  try {
    const response = await axios.post(`${BACKEND_URL}/api/articles`, req.body);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Frontend en écoute sur le port 3000');
});