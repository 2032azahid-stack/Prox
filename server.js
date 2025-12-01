const express = require('express');
const { createBareServer } = require('@tomphttp/bare-server-node');
const path = require('path');
const http = require('http');

const app = express();
const bareServer = createBareServer('/bare/');

// Serve static files (for Ultraviolet client)
app.use(express.static(path.join(__dirname, 'public')));

// Main page
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sparx Proxy</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }
        .container {
            text-align: center;
            color: white;
        }
        h1 {
            font-size: 3em;
            margin-bottom: 20px;
        }
        .info {
            background: rgba(255, 255, 255, 0.1);
            padding: 30px;
            border-radius: 15px;
            backdrop-filter: blur(10px);
            max-width: 600px;
        }
        button {
            background: white;
            color: #667eea;
            border: none;
            padding: 15px 40px;
            font-size: 18px;
            border-radius: 25px;
            cursor: pointer;
            margin-top: 20px;
            font-weight: bold;
            transition: transform 0.2s;
        }
        button:hover {
            transform: scale(1.05);
        }
        #frame-container {
            display: none;
            width: 100%;
            height: 100vh;
        }
        iframe {
            width: 100%;
            height: 100%;
            border: none;
        }
    </style>
</head>
<body>
    <div class="container" id="landing">
        <h1>🚀 Sparx Proxy</h1>
        <div class="info">
            <p>This proxy automatically connects to:</p>
            <h2>sparx.3utilities.com:8080</h2>
            <p>Click below to start browsing through the proxy</p>
            <button onclick="loadProxy()">Launch Proxy</button>
        </div>
    </div>
    
    <div id="frame-container">
        <iframe id="proxy-frame"></iframe>
    </div>

    <script src="/uv/uv.bundle.js"></script>
    <script src="/uv/uv.config.js"></script>
    <script>
        async function loadProxy() {
            const frame = document.getElementById('proxy-frame');
            const landing = document.getElementById('landing');
            const container = document.getElementById('frame-container');
            
            const url = 'http://sparx.3utilities.com:8080';
            
            try {
                const encodedUrl = __uv$config.encodeUrl(url);
                frame.src = __uv$config.prefix + encodedUrl;
                
                landing.style.display = 'none';
                container.style.display = 'block';
            } catch (e) {
                alert('Error loading proxy: ' + e.message);
            }
        }
    </script>
</body>
</html>
    `);
});

// Create HTTP server
const server = http.createServer();

server.on('request', (req, res) => {
    if (bareServer.shouldRoute(req)) {
        bareServer.routeRequest(req, res);
    } else {
        app(req, res);
    }
});

server.on('upgrade', (req, socket, head) => {
    if (bareServer.shouldRoute(req)) {
        bareServer.routeUpgrade(req, socket, head);
    } else {
        socket.end();
    }
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`🚀 Ultraviolet Proxy running on http://localhost:${PORT}`);
    console.log(`📡 Proxying to: sparx.3utilities.com:8080`);
});
