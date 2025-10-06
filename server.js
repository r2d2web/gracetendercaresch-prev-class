// server.js
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const app = express();
const PORT = 5000;

// User data
const users = {
  ...require('./users/1_little_daisy'),
  ...require('./users/2_rose'),
  ...require('./users/3_lily'),
  ...require('./users/4_tulip_kg1'),
  ...require('./users/5_sunflower_kg2'),
  ...require('./users/6_cactus_cl1'),
  ...require('./users/7_marigold_cl2'),
  ...require('./users/8_rosemary_cl3'),
  ...require('./users/9_daffodils_cl4'),
  ...require('./users/10_jasmine_cl5'),
  ...require('./users/11_carnaation_cl6'),
  ...require('./users/12_morning-glory_jhs1'),
  ...require('./users/13_camellia_jhs2'),
  ...require('./users/14_orchid_jhs3'),
};

// Create a map of passwords to usernames
const passwordToUsersMap = {};
Object.keys(users).forEach(username => {
  const password = users[username].password;
  if (!passwordToUsersMap[password]) {
    passwordToUsersMap[password] = [];
  }
  passwordToUsersMap[password].push(username);
});

// Helper function to get client IP
function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0] || 
         req.ip || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null);
}

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: 'secret-key', resave: false, saveUninitialized: true }));
app.use(express.static('public'));

// Login Handler
app.post('/login', (req, res) => {
  const username = String(req.body.username).trim();
  const password = req.body.password;
  const user = users[username];
  const ip = getClientIP(req);

  if (user && user.password === password) {
    req.session.user = username;

    // Log successful login to console with IP
    console.log(`[LOGIN] ${username} logged in successfully from IP: ${ip} at ${new Date().toLocaleString()}`);

    // Check if multiple users share this password
    const usersWithSamePassword = passwordToUsersMap[password];
    if (usersWithSamePassword.length > 1) {
      // Store the users with same password in session
      req.session.usersWithSamePassword = usersWithSamePassword;
      res.redirect('/multi');
    } else {
      res.redirect('/dashboard');
    }
  } else {
    res.redirect('login_error.html?error=1');
    console.log(`[LOGIN FAILED] ID: ${username} PASSWORD: ${password} from IP: ${ip} at ${new Date().toLocaleString()}`);
  }
});

// Multi user selection page
app.get('/multi', (req, res) => {
  const usersWithSamePassword = req.session.usersWithSamePassword;
  
  if (!usersWithSamePassword || usersWithSamePassword.length <= 1) {
    return res.redirect('/dashboard');
  }

  const userLinks = usersWithSamePassword.map(username => 
    `<div class="user-card">
      <a href="/select-user?username=${username}">${users[username].name}</a>
    </div>`
  ).join('');

  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <title>Select User</title>
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <link rel="stylesheet" href="style1.css">
  </head>
  <body class="multi">
    <div class="container">
      <h2>Choose who to view<br>Available wards:</h2>
      ${userLinks}
    </div>
  </body>
  </html>
  `);
});

// User selection handler
app.get('/select-user', (req, res) => {
  const selectedUsername = req.query.username;
  const usersWithSamePassword = req.session.usersWithSamePassword;
  const ip = getClientIP(req);
  
  if (usersWithSamePassword && usersWithSamePassword.includes(selectedUsername)) {
    req.session.user = selectedUsername;
    
    // Log the selected user login to console with IP
    console.log(`[LOGIN] ${selectedUsername} logged in successfully from IP: ${ip} at ${new Date().toLocaleString()}`);
    
    res.redirect('/dashboard');
  } else {
    res.redirect('/multi');
  }
});

// Dashboard
app.get('/dashboard', (req, res) => {
  const username = req.session.user;
  if (!username || !users[username]) {
    return res.redirect('/login.html');
  }

  const user = users[username];
  const term = req.query.term || 'term3'; // Current term
  const termGallery = user.gallery[term] || [];
  const customHTML = user.customHTML && user.customHTML[term] ? user.customHTML[term] : '';

  res.send(`
  <!DOCTYPE html>
  <html>
  <head>
    <title>Dashboard</title>
    <link rel="stylesheet" href="style.css">
    <link rel="icon" type="image/jpg" href="images/favicon.png">
    <script>
      document.addEventListener('DOMContentLoaded', function() {
      const printButton = document.getElementById('print');
    
        if (printButton) {
          printButton.addEventListener('click', function() {
            window.print();
          });
        }
      });
    </script>

    <style>
      .announcement {
        background-color: #eef;
        padding: 15px;
        margin-top: 20px;
        border-left: 5px solid #33a;
        border-radius: 8px;
      }
      .custom-html {
        margin-top: 20px;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <img src="${user.image}" alt="${user.name}" class="profile-img">
      <h1><b>${user.name}</b></h1>
      <p>${user.info}</p>

      <div class="buttons">
        <a href="/dashboard?term=term1" class="${term === 'term1' ? 'active' : ''}">Term1</a>
        <a href="/dashboard?term=term2" class="${term === 'term2' ? 'active' : ''}">Term2</a>
        <a href="/dashboard?term=term3" class="${term === 'term3' ? 'active' : ''}">Term3</a>
      </div>

      <div class="gallery">
        ${
          termGallery.length > 0
            ? termGallery.map(img => `<img src="${img}" alt="Bill/Report/Booklist">`).join('')
            : '<p style="font-size:30pt;">✔</p>'
        }
      </div>

      <div class="custom-html">
        ${customHTML}
      </div>

      ${user.showExtraDiv ? `
        <div class="extra-section">
          <h3>Objective Exam</h3>
          <div class="link-buttons">
            ${
              user.links && user.links.length
              ? user.links.map(link => `
              <a href="${link.url}" class="btn" target="_blank">${link.label}</a>
              `).join('')
              : '<p>No links provided.</p>'
            }
          </div>
        </div>
      ` : ''}
      <div style="height:20px;"></div>
      <button id="print">Print | Save</button>
    </div>
  </body>
  </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
